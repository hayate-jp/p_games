/**
 * Browser Game Collection — 共有ハイスコア＆ランキング API (Cloudflare Workers + D1)
 *
 * エンドポイント:
 *   - GET     /api/health
 *   - GET     /api/scores?gameId=<id>&order=<desc|asc>&limit=<1..50>
 *   - POST    /api/scores
 *   - OPTIONS /api/*
 */

const GAME_RULES = Object.freeze({
  reversi: { defaultOrder: 'desc', min: 0, max: 64 },
  chess: { defaultOrder: 'asc', min: 2, max: 500 },
  mnkr: { defaultOrder: 'desc', min: 0, max: 72 },
  hnfd: { defaultOrder: 'desc', min: 0, max: 5000 },
  sltr: { defaultOrder: 'desc', min: 0, max: 100000 },
  sudoku: { defaultOrder: 'asc', min: 10, max: 86400 },
  mns: { defaultOrder: 'asc', min: 1, max: 86400 },
  ttls: { defaultOrder: 'desc', min: 0, max: 100000000 },
  planet_merge: { defaultOrder: 'desc', min: 0, max: 100000000 },
  nbk: { defaultOrder: 'desc', min: 0, max: 1000000000 },
  gdb: { defaultOrder: 'desc', min: 0, max: 1000000 },
  crs: { defaultOrder: 'desc', min: 0, max: 1000000 },
  stg: { defaultOrder: 'desc', min: 0, max: 1000000000 }
});

const GAME_ID_ALIAS = Object.freeze({
  'planet-merge': 'planet_merge',
  mancala: 'mnkr'
});

const MAX_BODY_BYTES = 4096;
const MAX_META_BYTES = 512;
const MAX_PLAYER_NAME_LEN = 16;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const DEFAULT_RATE_LIMIT_SECONDS = 5;

// Worker インスタンス内の簡易レート制限キャッシュ（D1チェックと併用）
const memoryThrottle = new Map();

function normalizeGameId(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().toLowerCase();
  if (!/^[a-z0-9_-]{1,32}$/.test(trimmed)) return '';
  const canonical = GAME_ID_ALIAS[trimmed] || trimmed;
  return Object.prototype.hasOwnProperty.call(GAME_RULES, canonical) ? canonical : '';
}

function normalizeOrder(raw, fallback) {
  if (raw === 'asc' || raw === 'desc') return raw;
  return fallback === 'asc' ? 'asc' : 'desc';
}

function clampLimit(raw) {
  const num = Number.parseInt(String(raw ?? DEFAULT_LIMIT), 10);
  if (!Number.isFinite(num)) return DEFAULT_LIMIT;
  return Math.max(1, Math.min(MAX_LIMIT, num));
}

function sanitizePlayerName(raw) {
  if (typeof raw !== 'string') return 'Player';
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_PLAYER_NAME_LEN);
  return cleaned || 'Player';
}

function sanitizeMeta(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return '{}';
  }
  const safeObj = {};
  const keys = Object.keys(raw).slice(0, 12);
  for (let i = 0; i < keys.length; i++) {
    const k = String(keys[i]).replace(/[^\w.-]/g, '').slice(0, 32);
    if (!k) continue;
    const v = raw[keys[i]];
    if (typeof v === 'string') {
      safeObj[k] = v.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 64);
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      safeObj[k] = v;
    } else if (typeof v === 'boolean') {
      safeObj[k] = v;
    }
  }
  const serialized = JSON.stringify(safeObj);
  if (serialized.length > MAX_META_BYTES) {
    return '{}';
  }
  return serialized;
}

function safeParseMeta(metaJson) {
  if (typeof metaJson !== 'string' || !metaJson) return {};
  try {
    const parsed = JSON.parse(metaJson);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_err) {
    return {};
  }
}

/**
 * CORS ヘッダー構築
 * - ALLOWED_ORIGINS 未設定または "*" の場合は全オリジンを許可（開発・検証向け）
 * - カンマ区切りで複数オリジンを指定した場合は一致したオリジンのみ許可（本番推奨）
 */
function resolveCors(request, env) {
  const origin = request.headers.get('Origin') || '';
  const rawAllowed = String(env.ALLOWED_ORIGINS || '*').trim();

  if (!rawAllowed || rawAllowed === '*') {
    return {
      allowed: true,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400'
      }
    };
  }

  const allowList = rawAllowed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const isAllowedOrigin = !origin || allowList.includes(origin);
  return {
    allowed: isAllowedOrigin,
    headers: {
      'Access-Control-Allow-Origin': isAllowedOrigin && origin ? origin : allowList[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin'
    }
  };
}

function jsonResponse(payload, status, corsHeaders, extraHeaders) {
  return new Response(JSON.stringify(payload), {
    status: status,
    headers: Object.assign(
      {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      },
      corsHeaders || {},
      extraHeaders || {}
    )
  });
}

async function computeClientHash(request, env) {
  const ip =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For') ||
    'unknown';
  const ua = (request.headers.get('User-Agent') || '').slice(0, 80);
  const salt = String(env.HASH_SALT || 'p-games-default-salt');
  const data = new TextEncoder().encode(`${salt}:${ip}:${ua}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 16; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function parseSqliteUtcMs(sqliteDateStr) {
  if (!sqliteDateStr || typeof sqliteDateStr !== 'string') return 0;
  const iso = sqliteDateStr.includes('T')
    ? sqliteDateStr
    : sqliteDateStr.replace(' ', 'T') + 'Z';
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

async function checkRateLimit(env, clientHash, gameId) {
  const limitSecRaw = Number.parseInt(
    String(env.RATE_LIMIT_SECONDS || DEFAULT_RATE_LIMIT_SECONDS),
    10
  );
  const limitSec = Number.isFinite(limitSecRaw) && limitSecRaw >= 0
    ? Math.min(limitSecRaw, 300)
    : DEFAULT_RATE_LIMIT_SECONDS;

  if (limitSec === 0) return { limited: false, retryAfter: 0 };

  const nowMs = Date.now();
  const limitMs = limitSec * 1000;
  const memKey = `${clientHash}:${gameId}`;
  const lastMemMs = memoryThrottle.get(memKey) || 0;

  if (nowMs - lastMemMs < limitMs) {
    return {
      limited: true,
      retryAfter: Math.max(1, Math.ceil((limitMs - (nowMs - lastMemMs)) / 1000))
    };
  }

  const row = await env.DB.prepare(
    'SELECT created_at FROM scores WHERE client_hash = ? AND game_id = ? ORDER BY created_at DESC LIMIT 1'
  )
    .bind(clientHash, gameId)
    .first();

  if (row && row.created_at) {
    const lastDbMs = parseSqliteUtcMs(row.created_at);
    if (lastDbMs > 0 && nowMs - lastDbMs < limitMs) {
      memoryThrottle.set(memKey, lastDbMs);
      return {
        limited: true,
        retryAfter: Math.max(1, Math.ceil((limitMs - (nowMs - lastDbMs)) / 1000))
      };
    }
  }

  if (memoryThrottle.size > 1000) {
    memoryThrottle.clear();
  }
  memoryThrottle.set(memKey, nowMs);
  return { limited: false, retryAfter: 0 };
}

async function fetchTopScores(env, gameId, order, limit) {
  const sql =
    order === 'asc'
      ? 'SELECT id, game_id, player_name, score, sort_order, meta_json, created_at FROM scores WHERE game_id = ? ORDER BY score ASC, created_at ASC LIMIT ?'
      : 'SELECT id, game_id, player_name, score, sort_order, meta_json, created_at FROM scores WHERE game_id = ? ORDER BY score DESC, created_at ASC LIMIT ?';

  const result = await env.DB.prepare(sql).bind(gameId, limit).all();
  const rows = Array.isArray(result.results) ? result.results : [];

  return rows.map((row, idx) => ({
    rank: idx + 1,
    id: row.id,
    gameId: row.game_id,
    playerName: row.player_name,
    score: row.score,
    order: row.sort_order,
    meta: safeParseMeta(row.meta_json),
    createdAt: row.created_at
  }));
}

async function computeScoreRank(env, gameId, score, order) {
  const sql =
    order === 'asc'
      ? 'SELECT COUNT(*) AS better_count FROM scores WHERE game_id = ? AND score < ?'
      : 'SELECT COUNT(*) AS better_count FROM scores WHERE game_id = ? AND score > ?';
  const row = await env.DB.prepare(sql).bind(gameId, score).first();
  const betterCount = row && Number.isFinite(Number(row.better_count))
    ? Number(row.better_count)
    : 0;
  return betterCount + 1;
}

async function handleGetScores(url, env, corsHeaders) {
  const gameId = normalizeGameId(url.searchParams.get('gameId') || '');
  if (!gameId) {
    return jsonResponse(
      { ok: false, error: 'Invalid or unsupported gameId.' },
      400,
      corsHeaders
    );
  }

  const rule = GAME_RULES[gameId];
  const order = normalizeOrder(url.searchParams.get('order'), rule.defaultOrder);
  const limit = clampLimit(url.searchParams.get('limit'));

  const scores = await fetchTopScores(env, gameId, order, limit);
  return jsonResponse(
    {
      ok: true,
      gameId: gameId,
      order: order,
      limit: limit,
      scores: scores
    },
    200,
    corsHeaders
  );
}

async function handlePostScore(request, env, corsHeaders) {
  const contentLength = Number.parseInt(request.headers.get('Content-Length') || '0', 10);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Payload too large.' }, 413, corsHeaders);
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch (_err) {
    return jsonResponse({ ok: false, error: 'Failed to read request body.' }, 400, corsHeaders);
  }

  if (rawText.length > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Payload too large.' }, 413, corsHeaders);
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch (_err) {
    return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400, corsHeaders);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ ok: false, error: 'JSON object body required.' }, 400, corsHeaders);
  }

  const gameId = normalizeGameId(body.gameId || '');
  if (!gameId) {
    return jsonResponse({ ok: false, error: 'Invalid or unsupported gameId.' }, 400, corsHeaders);
  }

  const rule = GAME_RULES[gameId];
  const scoreNum = Number(body.score);
  if (
    body.score === null ||
    body.score === '' ||
    !Number.isFinite(scoreNum) ||
    scoreNum < rule.min ||
    scoreNum > rule.max
  ) {
    return jsonResponse(
      {
        ok: false,
        error: `Score out of allowed range (${rule.min}..${rule.max}) for ${gameId}.`
      },
      400,
      corsHeaders
    );
  }

  const order = normalizeOrder(body.order, rule.defaultOrder);
  const playerName = sanitizePlayerName(body.playerName);
  const metaJson = sanitizeMeta(body.meta);
  const clientHash = await computeClientHash(request, env);

  const throttle = await checkRateLimit(env, clientHash, gameId);
  if (throttle.limited) {
    return jsonResponse(
      {
        ok: false,
        error: 'Too many score submissions. Please wait a few seconds.',
        retryAfter: throttle.retryAfter
      },
      429,
      corsHeaders,
      { 'Retry-After': String(throttle.retryAfter) }
    );
  }

  const insertRes = await env.DB.prepare(
    'INSERT INTO scores (game_id, player_name, score, sort_order, meta_json, client_hash) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(gameId, playerName, scoreNum, order, metaJson, clientHash)
    .run();

  const insertedId =
    insertRes && insertRes.meta && insertRes.meta.last_row_id
      ? insertRes.meta.last_row_id
      : null;

  const [rank, scores] = await Promise.all([
    computeScoreRank(env, gameId, scoreNum, order),
    fetchTopScores(env, gameId, order, DEFAULT_LIMIT)
  ]);

  return jsonResponse(
    {
      ok: true,
      entry: {
        id: insertedId,
        gameId: gameId,
        playerName: playerName,
        score: scoreNum,
        order: order,
        meta: safeParseMeta(metaJson),
        rank: rank
      },
      rank: rank,
      scores: scores
    },
    201,
    corsHeaders
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = resolveCors(request, env);

    if (request.method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, { status: 204, headers: cors.headers });
    }

    if (!cors.allowed) {
      return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403, cors.headers);
    }

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse(
        {
          ok: true,
          service: 'p-games-score-api',
          games: Object.keys(GAME_RULES)
        },
        200,
        cors.headers
      );
    }

    if (url.pathname === '/api/scores') {
      if (!env.DB) {
        return jsonResponse(
          { ok: false, error: 'D1 database binding (DB) is not configured.' },
          500,
          cors.headers
        );
      }

      try {
        if (request.method === 'GET') {
          return await handleGetScores(url, env, cors.headers);
        }
        if (request.method === 'POST') {
          return await handlePostScore(request, env, cors.headers);
        }
        return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
      } catch (err) {
        console.error('[p-games-score-api]', err);
        return jsonResponse({ ok: false, error: 'Internal server error.' }, 500, cors.headers);
      }
    }

    return jsonResponse({ ok: false, error: 'Not found.' }, 404, cors.headers);
  }
};
