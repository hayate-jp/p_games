/**
 * Browser Game Collection — 共有ハイスコア＆ランキング＆ユーザー認証 API (Cloudflare Workers + D1)
 *
 * エンドポイント:
 *   - GET     /api/health
 *   - POST    /api/auth/register
 *   - POST    /api/auth/login
 *   - POST    /api/auth/logout
 *   - GET     /api/auth/me
 *   - GET     /api/me/scores?gameId=<optional>&limit=<1..100>
 *   - GET     /api/me/geo-memos?limit=<1..500>
 *   - POST    /api/me/geo-memos
 *   - DELETE  /api/me/geo-memos/:id
 *   - GET     /api/me/md-memo
 *   - PUT     /api/me/md-memo
 *   - GET     /api/scores?gameId=<id>&order=<desc|asc>&limit=<1..50>
 *   - POST    /api/scores
 *   - GET     /api/bbs?category=<all|impression|request|bug|other>&limit=<1..50>&offset=<0..>
 *   - POST    /api/bbs
 *   - POST    /api/bbs/:id/like
 *   - PUT     /api/bbs/:id/reply   (admin only)
 *   - DELETE  /api/bbs/:id         (admin only)
 *   - OPTIONS /api/*
 */

const GAME_RULES = Object.freeze({
  reversi: { defaultOrder: 'desc', min: 0, max: 64 },
  chess: { defaultOrder: 'asc', min: 2, max: 500 },
  mnkr: { defaultOrder: 'desc', min: 0, max: 72 },
  hnfd: { defaultOrder: 'desc', min: 0, max: 5000 },
  sltr: { defaultOrder: 'desc', min: 0, max: 100000 },
  uno: { defaultOrder: 'desc', min: 0, max: 10000 },
  mahjong: { defaultOrder: 'desc', min: 0, max: 300000 },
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
const MAX_GEO_MEMO_BODY_BYTES = 768 * 1024;
const MAX_MD_MEMO_BODY_BYTES = 512 * 1024;
const MAX_MD_MEMO_CONTENT_LEN = 200000;
const MAX_META_BYTES = 512;
const MAX_PLAYER_NAME_LEN = 16;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const DEFAULT_MY_SCORES_LIMIT = 30;
const MAX_MY_SCORES_LIMIT = 100;
const DEFAULT_GEO_MEMOS_LIMIT = 200;
const MAX_GEO_MEMOS_LIMIT = 500;
const MAX_GEO_MEMOS_PER_USER = 500;
const MAX_GEO_MEMO_TEXT_LEN = 500;
const MAX_GEO_MEMO_PLACE_LEN = 120;
const MAX_GEO_MEMO_ID_LEN = 64;
const MAX_GEO_MEMO_IMAGES = 3;
const MAX_GEO_MEMO_IMAGE_DATA_LEN = 260000;
const MAX_GEO_MEMO_IMAGES_TOTAL_LEN = 700000;
const DEFAULT_RATE_LIMIT_SECONDS = 5;
const BBS_CATEGORIES = new Set(['impression', 'request', 'bug', 'other']);
const BBS_EXTRA_TARGETS = new Set(['', 'portal', 'geo', 'memo']);
const MAX_BBS_AUTHOR_LEN = 20;
const MAX_BBS_BODY_LEN = 400;
const MAX_BBS_REPLY_LEN = 500;
const DEFAULT_BBS_LIMIT = 20;
const MAX_BBS_LIMIT = 50;
const DEFAULT_BBS_RATE_LIMIT_SECONDS = 30;

// ユーザー認証・パスワードハッシュ設定（Web Crypto API PBKDF2-SHA256）
const PBKDF2_ITERATIONS = 100000; // Cloudflare Workers Web Crypto API 上限
const SALT_BYTES = 16;
const HASH_BITS = 256;
const SESSION_TOKEN_BYTES = 32;
const SESSION_TTL_DAYS = 30;
const LOGIN_ID_MIN_LEN = 3;
const LOGIN_ID_MAX_LEN = 24;
const PASSWORD_MIN_LEN = 8;
const PASSWORD_MAX_LEN = 128;
const AUTH_WINDOW_MS = 60 * 1000;
const AUTH_MAX_ATTEMPTS = 12;

// Worker インスタンス内の簡易レート制限キャッシュ（D1チェックと併用）
const memoryThrottle = new Map();
const authThrottle = new Map();
const bbsPostThrottle = new Map();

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

function clampLimit(raw, defaultVal = DEFAULT_LIMIT, maxVal = MAX_LIMIT) {
  const num = Number.parseInt(String(raw ?? defaultVal), 10);
  if (!Number.isFinite(num)) return defaultVal;
  return Math.max(1, Math.min(maxVal, num));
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

function normalizeLoginId(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().toLowerCase();
  if (
    trimmed.length < LOGIN_ID_MIN_LEN ||
    trimmed.length > LOGIN_ID_MAX_LEN ||
    !/^[a-z0-9_-]+$/.test(trimmed)
  ) {
    return '';
  }
  return trimmed;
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

function bytesToHex(bytes) {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function hexToBytes(hex) {
  if (typeof hex !== 'string' || hex.length === 0 || hex.length % 2 !== 0) {
    return null;
  }
  const len = hex.length / 2;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    const byteVal = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    if (!Number.isFinite(byteVal)) return null;
    out[i] = byteVal;
  }
  return out;
}

function generateRandomHex(byteLength) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

function constantTimeEqual(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) {
    return false;
  }
  if (crypto.subtle && typeof crypto.subtle.timingSafeEqual === 'function') {
    return crypto.subtle.timingSafeEqual(a, b);
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function derivePasswordHashBytes(password, saltBytes, iterations) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: iterations,
      hash: 'SHA-256'
    },
    keyMaterial,
    HASH_BITS
  );
  return new Uint8Array(derivedBits);
}

async function hashPassword(password) {
  const saltBytes = new Uint8Array(SALT_BYTES);
  crypto.getRandomValues(saltBytes);
  const hashBytes = await derivePasswordHashBytes(password, saltBytes, PBKDF2_ITERATIONS);
  return {
    saltHex: bytesToHex(saltBytes),
    hashHex: bytesToHex(hashBytes),
    iterations: PBKDF2_ITERATIONS
  };
}

async function verifyPassword(password, storedHashHex, storedSaltHex, storedIterations) {
  const saltBytes = hexToBytes(storedSaltHex);
  const storedHashBytes = hexToBytes(storedHashHex);
  if (!saltBytes || !storedHashBytes) return false;
  const iterations = Math.max(
    10000,
    Math.min(PBKDF2_ITERATIONS, Number(storedIterations) || PBKDF2_ITERATIONS)
  );
  const derivedBytes = await derivePasswordHashBytes(password, saltBytes, iterations);
  return constantTimeEqual(derivedBytes, storedHashBytes);
}

function formatSqliteUtc(date) {
  return date.toISOString().replace('T', ' ').slice(0, 19);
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
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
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
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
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

async function readJsonBody(request, corsHeaders, maxBytes = MAX_BODY_BYTES) {
  const limitBytes = Number.isFinite(maxBytes) && maxBytes > 0 ? maxBytes : MAX_BODY_BYTES;
  const contentLength = Number.parseInt(request.headers.get('Content-Length') || '0', 10);
  if (Number.isFinite(contentLength) && contentLength > limitBytes) {
    return { errorResponse: jsonResponse({ ok: false, error: 'Payload too large.' }, 413, corsHeaders) };
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch (_err) {
    return { errorResponse: jsonResponse({ ok: false, error: 'Failed to read request body.' }, 400, corsHeaders) };
  }

  if (rawText.length > limitBytes) {
    return { errorResponse: jsonResponse({ ok: false, error: 'Payload too large.' }, 413, corsHeaders) };
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch (_err) {
    return { errorResponse: jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400, corsHeaders) };
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errorResponse: jsonResponse({ ok: false, error: 'JSON object body required.' }, 400, corsHeaders) };
  }

  return { body };
}

async function computeClientHash(request, env) {
  const ip =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For') ||
    'unknown';
  const ua = (request.headers.get('User-Agent') || '').slice(0, 80);
  const salt = String(env.HASH_SALT || 'p-games-default-salt');
  const fullHex = await sha256Hex(`${salt}:${ip}:${ua}`);
  return fullHex.slice(0, 32);
}

function parseSqliteUtcMs(sqliteDateStr) {
  if (!sqliteDateStr || typeof sqliteDateStr !== 'string') return 0;
  const iso = sqliteDateStr.includes('T')
    ? sqliteDateStr
    : sqliteDateStr.replace(' ', 'T') + 'Z';
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function checkAuthRateLimit(clientHash, action) {
  const nowMs = Date.now();
  const key = `${clientHash}:${action}`;
  const entry = authThrottle.get(key);

  if (!entry || nowMs - entry.windowStart >= AUTH_WINDOW_MS) {
    if (authThrottle.size > 1000) {
      authThrottle.clear();
    }
    authThrottle.set(key, { windowStart: nowMs, count: 1 });
    return { limited: false, retryAfter: 0 };
  }

  if (entry.count >= AUTH_MAX_ATTEMPTS) {
    const retryAfter = Math.max(1, Math.ceil((AUTH_WINDOW_MS - (nowMs - entry.windowStart)) / 1000));
    return { limited: true, retryAfter };
  }

  entry.count += 1;
  return { limited: false, retryAfter: 0 };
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

function extractBearerToken(request) {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader) return { present: false, token: '' };
  const match = authHeader.match(/^Bearer\s+([^\s]+)$/i);
  if (!match) return { present: true, token: '' };
  const token = match[1].trim();
  if (!token || token.length > 256) return { present: true, token: '' };
  return { present: true, token };
}

async function createSession(env, userId) {
  const token = generateRandomHex(SESSION_TOKEN_BYTES);
  const tokenHash = await sha256Hex(token);
  const expiresAt = formatSqliteUtc(new Date(Date.now() + SESSION_TTL_DAYS * 86400 * 1000));

  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)'
  )
    .bind(tokenHash, userId, expiresAt)
    .run();

  // 期限切れセッションを適宜掃除（失敗しても処理は継続）
  try {
    await env.DB.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now')").run();
  } catch (_err) {
    // Ignore cleanup errors
  }

  return { token, expiresAt };
}

async function resolveAuthSession(request, env) {
  const extracted = extractBearerToken(request);
  if (!extracted.present) {
    return { present: false, valid: false, tokenHash: null, user: null };
  }
  if (!extracted.token) {
    return { present: true, valid: false, tokenHash: null, user: null };
  }

  const tokenHash = await sha256Hex(extracted.token);
  const row = await env.DB.prepare(
    `SELECT s.token_hash, s.expires_at, u.id, u.login_id, u.display_name, u.created_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > datetime('now')
     LIMIT 1`
  )
    .bind(tokenHash)
    .first();

  if (!row) {
    return { present: true, valid: false, tokenHash: null, user: null };
  }

  return {
    present: true,
    valid: true,
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
    user: {
      id: row.id,
      loginId: row.login_id,
      displayName: row.display_name,
      createdAt: row.created_at
    }
  };
}

async function handleRegister(request, env, corsHeaders) {
  const clientHash = await computeClientHash(request, env);
  const throttle = checkAuthRateLimit(clientHash, 'register');
  if (throttle.limited) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please wait a moment.', retryAfter: throttle.retryAfter },
      429,
      corsHeaders,
      { 'Retry-After': String(throttle.retryAfter) }
    );
  }

  const parsed = await readJsonBody(request, corsHeaders);
  if (parsed.errorResponse) return parsed.errorResponse;
  const body = parsed.body;

  const loginId = normalizeLoginId(body.loginId || '');
  if (!loginId) {
    return jsonResponse(
      {
        ok: false,
        error: `Login ID must be ${LOGIN_ID_MIN_LEN}-${LOGIN_ID_MAX_LEN} characters (a-z, 0-9, _, -).`
      },
      400,
      corsHeaders
    );
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < PASSWORD_MIN_LEN || password.length > PASSWORD_MAX_LEN) {
    return jsonResponse(
      {
        ok: false,
        error: `Password must be ${PASSWORD_MIN_LEN}-${PASSWORD_MAX_LEN} characters.`
      },
      400,
      corsHeaders
    );
  }

  const rawDisplayName =
    typeof body.displayName === 'string' && body.displayName.trim()
      ? body.displayName
      : loginId;
  const displayName = sanitizePlayerName(rawDisplayName);

  const existing = await env.DB.prepare('SELECT id FROM users WHERE login_id = ? LIMIT 1')
    .bind(loginId)
    .first();
  if (existing) {
    return jsonResponse(
      { ok: false, code: 'LOGIN_ID_TAKEN', error: 'This login ID is already taken.' },
      409,
      corsHeaders
    );
  }

  const hashed = await hashPassword(password);

  let insertRes;
  try {
    insertRes = await env.DB.prepare(
      'INSERT INTO users (login_id, display_name, password_hash, password_salt, password_iterations) VALUES (?, ?, ?, ?, ?)'
    )
      .bind(loginId, displayName, hashed.hashHex, hashed.saltHex, hashed.iterations)
      .run();
  } catch (err) {
    if (String(err && err.message ? err.message : '').includes('UNIQUE')) {
      return jsonResponse(
        { ok: false, code: 'LOGIN_ID_TAKEN', error: 'This login ID is already taken.' },
        409,
        corsHeaders
      );
    }
    throw err;
  }

  const userId = insertRes && insertRes.meta ? insertRes.meta.last_row_id : null;
  if (!userId) {
    return jsonResponse({ ok: false, error: 'Failed to create user.' }, 500, corsHeaders);
  }

  const session = await createSession(env, userId);
  const createdRow = await env.DB.prepare(
    'SELECT id, login_id, display_name, created_at FROM users WHERE id = ? LIMIT 1'
  )
    .bind(userId)
    .first();

  return jsonResponse(
    {
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: {
        id: createdRow ? createdRow.id : userId,
        loginId: createdRow ? createdRow.login_id : loginId,
        displayName: createdRow ? createdRow.display_name : displayName,
        createdAt: createdRow ? createdRow.created_at : formatSqliteUtc(new Date())
      }
    },
    201,
    corsHeaders
  );
}

async function handleLogin(request, env, corsHeaders) {
  const clientHash = await computeClientHash(request, env);
  const throttle = checkAuthRateLimit(clientHash, 'login');
  if (throttle.limited) {
    return jsonResponse(
      { ok: false, error: 'Too many login attempts. Please wait a moment.', retryAfter: throttle.retryAfter },
      429,
      corsHeaders,
      { 'Retry-After': String(throttle.retryAfter) }
    );
  }

  const parsed = await readJsonBody(request, corsHeaders);
  if (parsed.errorResponse) return parsed.errorResponse;
  const body = parsed.body;

  const loginId = normalizeLoginId(body.loginId || '');
  const password = typeof body.password === 'string' ? body.password : '';

  if (!loginId || password.length < 1 || password.length > PASSWORD_MAX_LEN) {
    return jsonResponse(
      { ok: false, code: 'INVALID_CREDENTIALS', error: 'Invalid login ID or password.' },
      401,
      corsHeaders
    );
  }

  const userRow = await env.DB.prepare(
    'SELECT id, login_id, display_name, password_hash, password_salt, password_iterations, created_at FROM users WHERE login_id = ? LIMIT 1'
  )
    .bind(loginId)
    .first();

  if (!userRow) {
    return jsonResponse(
      { ok: false, code: 'INVALID_CREDENTIALS', error: 'Invalid login ID or password.' },
      401,
      corsHeaders
    );
  }

  const valid = await verifyPassword(
    password,
    userRow.password_hash,
    userRow.password_salt,
    userRow.password_iterations
  );

  if (!valid) {
    return jsonResponse(
      { ok: false, code: 'INVALID_CREDENTIALS', error: 'Invalid login ID or password.' },
      401,
      corsHeaders
    );
  }

  const session = await createSession(env, userRow.id);
  return jsonResponse(
    {
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: {
        id: userRow.id,
        loginId: userRow.login_id,
        displayName: userRow.display_name,
        createdAt: userRow.created_at
      }
    },
    200,
    corsHeaders
  );
}

async function handleLogout(request, env, corsHeaders) {
  const extracted = extractBearerToken(request);
  if (extracted.present && extracted.token) {
    const tokenHash = await sha256Hex(extracted.token);
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
  }
  return jsonResponse({ ok: true }, 200, corsHeaders);
}

async function handleGetMe(request, env, corsHeaders) {
  const session = await resolveAuthSession(request, env);
  if (!session.valid || !session.user) {
    return jsonResponse(
      { ok: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
      401,
      corsHeaders
    );
  }
  return jsonResponse(
    {
      ok: true,
      user: session.user,
      expiresAt: session.expiresAt
    },
    200,
    corsHeaders
  );
}

async function handleGetMyScores(request, url, env, corsHeaders) {
  const session = await resolveAuthSession(request, env);
  if (!session.valid || !session.user) {
    return jsonResponse(
      { ok: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
      401,
      corsHeaders
    );
  }

  const rawGameId = url.searchParams.get('gameId') || '';
  const filterGameId = rawGameId ? normalizeGameId(rawGameId) : '';
  if (rawGameId && !filterGameId) {
    return jsonResponse({ ok: false, error: 'Invalid or unsupported gameId.' }, 400, corsHeaders);
  }

  const limit = clampLimit(
    url.searchParams.get('limit'),
    DEFAULT_MY_SCORES_LIMIT,
    MAX_MY_SCORES_LIMIT
  );

  const recentSql = filterGameId
    ? `SELECT id, game_id, player_name, score, sort_order, meta_json, created_at
       FROM scores
       WHERE user_id = ? AND game_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ?`
    : `SELECT id, game_id, player_name, score, sort_order, meta_json, created_at
       FROM scores
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ?`;

  const recentStmt = filterGameId
    ? env.DB.prepare(recentSql).bind(session.user.id, filterGameId, limit)
    : env.DB.prepare(recentSql).bind(session.user.id, limit);

  const summarySql = filterGameId
    ? `SELECT game_id, COUNT(*) AS play_count, MAX(score) AS max_score, MIN(score) AS min_score, MAX(created_at) AS latest_at
       FROM scores
       WHERE user_id = ? AND game_id = ?
       GROUP BY game_id
       ORDER BY latest_at DESC`
    : `SELECT game_id, COUNT(*) AS play_count, MAX(score) AS max_score, MIN(score) AS min_score, MAX(created_at) AS latest_at
       FROM scores
       WHERE user_id = ?
       GROUP BY game_id
       ORDER BY latest_at DESC`;

  const summaryStmt = filterGameId
    ? env.DB.prepare(summarySql).bind(session.user.id, filterGameId)
    : env.DB.prepare(summarySql).bind(session.user.id);

  const [recentRes, summaryRes] = await Promise.all([recentStmt.all(), summaryStmt.all()]);
  const recentRows = Array.isArray(recentRes.results) ? recentRes.results : [];
  const summaryRows = Array.isArray(summaryRes.results) ? summaryRes.results : [];

  const recent = recentRows.map((row) => ({
    id: row.id,
    gameId: row.game_id,
    playerName: row.player_name,
    score: row.score,
    order: row.sort_order,
    meta: safeParseMeta(row.meta_json),
    createdAt: row.created_at
  }));

  const bestByGame = summaryRows.map((row) => {
    const rule = GAME_RULES[row.game_id] || { defaultOrder: 'desc' };
    const order = rule.defaultOrder;
    return {
      gameId: row.game_id,
      order: order,
      bestScore: order === 'asc' ? row.min_score : row.max_score,
      playCount: Number(row.play_count) || 0,
      latestAt: row.latest_at
    };
  });

  return jsonResponse(
    {
      ok: true,
      user: session.user,
      bestByGame: bestByGame,
      recent: recent
    },
    200,
    corsHeaders
  );
}

function normalizeGeoMemoId(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (
    trimmed.length < 1 ||
    trimmed.length > MAX_GEO_MEMO_ID_LEN ||
    !/^[a-zA-Z0-9_-]+$/.test(trimmed)
  ) {
    return '';
  }
  return trimmed;
}

function sanitizeGeoMemoText(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, MAX_GEO_MEMO_TEXT_LEN);
}

function sanitizeGeoPlaceName(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_GEO_MEMO_PLACE_LEN);
}

function normalizeRecordedAtIso(raw) {
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = new Date(raw.trim());
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return new Date().toISOString();
}

const IMAGE_DATA_URL_RE = /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;

function sanitizeGeoMemoImages(raw) {
  if (raw === undefined || raw === null) {
    return { ok: true, images: [], imagesJson: '[]' };
  }
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'images must be an array of image data URLs.' };
  }
  if (raw.length > MAX_GEO_MEMO_IMAGES) {
    return { ok: false, error: `Maximum of ${MAX_GEO_MEMO_IMAGES} images per memo allowed.` };
  }

  const sanitized = [];
  let totalLen = 0;
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (typeof item !== 'string') {
      return { ok: false, error: 'Each image must be a base64 data URL string.' };
    }
    const trimmed = item.trim();
    if (trimmed.length === 0) continue;
    if (trimmed.length > MAX_GEO_MEMO_IMAGE_DATA_LEN) {
      return { ok: false, error: 'Image size exceeds the allowed limit per image.' };
    }
    if (!IMAGE_DATA_URL_RE.test(trimmed)) {
      return { ok: false, error: 'Unsupported image format. Only JPEG, PNG, WebP, and GIF are allowed.' };
    }
    totalLen += trimmed.length;
    if (totalLen > MAX_GEO_MEMO_IMAGES_TOTAL_LEN) {
      return { ok: false, error: 'Total attached image size exceeds the allowed limit.' };
    }
    sanitized.push(trimmed);
  }

  return {
    ok: true,
    images: sanitized,
    imagesJson: JSON.stringify(sanitized)
  };
}

function safeParseGeoMemoImages(imagesJson) {
  if (typeof imagesJson !== 'string' || !imagesJson) return [];
  try {
    const parsed = JSON.parse(imagesJson);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => typeof item === 'string' && IMAGE_DATA_URL_RE.test(item))
      .slice(0, MAX_GEO_MEMO_IMAGES);
  } catch (_err) {
    return [];
  }
}

function serializeGeoMemoRow(row) {
  return {
    id: row.id,
    lat: Number(row.lat),
    lng: Number(row.lng),
    accuracy: Number.isFinite(Number(row.accuracy)) ? Math.max(0, Math.round(Number(row.accuracy))) : 0,
    text: String(row.memo_text || ''),
    placeName: String(row.place_name || ''),
    images: safeParseGeoMemoImages(row.images_json),
    createdAtIso: row.recorded_at,
    createdAt: row.created_at
  };
}

async function handleGetMyGeoMemos(request, url, env, corsHeaders) {
  const session = await resolveAuthSession(request, env);
  if (!session.valid || !session.user) {
    return jsonResponse(
      { ok: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
      401,
      corsHeaders
    );
  }

  const limit = clampLimit(
    url.searchParams.get('limit'),
    DEFAULT_GEO_MEMOS_LIMIT,
    MAX_GEO_MEMOS_LIMIT
  );

  const result = await env.DB.prepare(
    `SELECT id, lat, lng, accuracy, memo_text, place_name, images_json, recorded_at, created_at
     FROM geo_memos
     WHERE user_id = ?
     ORDER BY recorded_at DESC, created_at DESC
     LIMIT ?`
  )
    .bind(session.user.id, limit)
    .all();

  const rows = Array.isArray(result.results) ? result.results : [];
  const memos = rows.map(serializeGeoMemoRow);

  return jsonResponse(
    {
      ok: true,
      user: session.user,
      memos: memos
    },
    200,
    corsHeaders
  );
}

async function handlePostMyGeoMemo(request, env, corsHeaders) {
  const session = await resolveAuthSession(request, env);
  if (!session.valid || !session.user) {
    return jsonResponse(
      { ok: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
      401,
      corsHeaders
    );
  }

  const parsed = await readJsonBody(request, corsHeaders, MAX_GEO_MEMO_BODY_BYTES);
  if (parsed.errorResponse) return parsed.errorResponse;
  const body = parsed.body;

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  if (
    body.lat === null ||
    body.lat === '' ||
    body.lng === null ||
    body.lng === '' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return jsonResponse(
      { ok: false, error: 'Valid latitude (-90..90) and longitude (-180..180) are required.' },
      400,
      corsHeaders
    );
  }

  const rawAcc = body.accuracy === undefined || body.accuracy === null || body.accuracy === ''
    ? 0
    : Number(body.accuracy);
  const accuracy = Number.isFinite(rawAcc)
    ? Math.max(0, Math.min(1000000, Math.round(rawAcc)))
    : 0;

  const memoText = sanitizeGeoMemoText(typeof body.text === 'string' ? body.text : '');
  const placeName = sanitizeGeoPlaceName(typeof body.placeName === 'string' ? body.placeName : '');
  const imagesResult = sanitizeGeoMemoImages(body.images);
  if (!imagesResult.ok) {
    return jsonResponse({ ok: false, error: imagesResult.error }, 400, corsHeaders);
  }
  const recordedAt = normalizeRecordedAtIso(body.createdAtIso || body.recordedAt);

  let memoId = '';
  if (body.id !== undefined && body.id !== null && String(body.id).trim() !== '') {
    memoId = normalizeGeoMemoId(String(body.id));
    if (!memoId) {
      return jsonResponse(
        { ok: false, error: 'Invalid memo id format.' },
        400,
        corsHeaders
      );
    }
  } else {
    memoId = `memo_${Date.now()}_${generateRandomHex(4)}`;
  }

  const existingRow = await env.DB.prepare(
    'SELECT id FROM geo_memos WHERE user_id = ? AND id = ? LIMIT 1'
  )
    .bind(session.user.id, memoId)
    .first();

  if (!existingRow) {
    const countRow = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM geo_memos WHERE user_id = ?'
    )
      .bind(session.user.id)
      .first();
    const currentCount = countRow && Number.isFinite(Number(countRow.cnt)) ? Number(countRow.cnt) : 0;
    if (currentCount >= MAX_GEO_MEMOS_PER_USER) {
      return jsonResponse(
        {
          ok: false,
          code: 'GEO_MEMO_LIMIT_REACHED',
          error: `Maximum of ${MAX_GEO_MEMOS_PER_USER} memos per user reached.`
        },
        400,
        corsHeaders
      );
    }
  }

  await env.DB.prepare(
    `INSERT INTO geo_memos (user_id, id, lat, lng, accuracy, memo_text, place_name, images_json, recorded_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, id) DO UPDATE SET
       lat = excluded.lat,
       lng = excluded.lng,
       accuracy = excluded.accuracy,
       memo_text = excluded.memo_text,
       place_name = excluded.place_name,
       images_json = excluded.images_json,
       recorded_at = excluded.recorded_at`
  )
    .bind(session.user.id, memoId, lat, lng, accuracy, memoText, placeName, imagesResult.imagesJson, recordedAt)
    .run();

  const savedRow = await env.DB.prepare(
    `SELECT id, lat, lng, accuracy, memo_text, place_name, images_json, recorded_at, created_at
     FROM geo_memos
     WHERE user_id = ? AND id = ?
     LIMIT 1`
  )
    .bind(session.user.id, memoId)
    .first();

  return jsonResponse(
    {
      ok: true,
      memo: savedRow
        ? serializeGeoMemoRow(savedRow)
        : {
            id: memoId,
            lat,
            lng,
            accuracy,
            text: memoText,
            placeName,
            images: imagesResult.images,
            createdAtIso: recordedAt,
            createdAt: formatSqliteUtc(new Date())
          }
    },
    201,
    corsHeaders
  );
}

async function handleDeleteMyGeoMemo(request, rawMemoId, env, corsHeaders) {
  const session = await resolveAuthSession(request, env);
  if (!session.valid || !session.user) {
    return jsonResponse(
      { ok: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
      401,
      corsHeaders
    );
  }

  let decodedId = '';
  try {
    decodedId = decodeURIComponent(rawMemoId || '');
  } catch (_err) {
    return jsonResponse({ ok: false, error: 'Invalid memo id.' }, 400, corsHeaders);
  }

  const memoId = normalizeGeoMemoId(decodedId);
  if (!memoId) {
    return jsonResponse({ ok: false, error: 'Invalid memo id.' }, 400, corsHeaders);
  }

  const deleteRes = await env.DB.prepare(
    'DELETE FROM geo_memos WHERE user_id = ? AND id = ?'
  )
    .bind(session.user.id, memoId)
    .run();

  const changes =
    deleteRes && deleteRes.meta && Number.isFinite(Number(deleteRes.meta.changes))
      ? Number(deleteRes.meta.changes)
      : 0;

  if (changes === 0) {
    return jsonResponse(
      { ok: false, code: 'NOT_FOUND', error: 'Memo not found.' },
      404,
      corsHeaders
    );
  }

  return jsonResponse(
    {
      ok: true,
      deleted: true,
      id: memoId
    },
    200,
    corsHeaders
  );
}

async function handleGetMyMdMemo(request, env, corsHeaders) {
  const session = await resolveAuthSession(request, env);
  if (!session.valid || !session.user) {
    return jsonResponse(
      { ok: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
      401,
      corsHeaders
    );
  }

  const row = await env.DB.prepare(
    `SELECT content, updated_at, created_at
     FROM md_memos
     WHERE user_id = ?
     LIMIT 1`
  )
    .bind(session.user.id)
    .first();

  if (!row) {
    return jsonResponse(
      {
        ok: true,
        user: session.user,
        memo: {
          exists: false,
          content: '',
          updatedAt: null,
          createdAt: null
        }
      },
      200,
      corsHeaders
    );
  }

  return jsonResponse(
    {
      ok: true,
      user: session.user,
      memo: {
        exists: true,
        content: typeof row.content === 'string' ? row.content : '',
        updatedAt: row.updated_at || null,
        createdAt: row.created_at || null
      }
    },
    200,
    corsHeaders
  );
}

async function handlePutMyMdMemo(request, env, corsHeaders) {
  const session = await resolveAuthSession(request, env);
  if (!session.valid || !session.user) {
    return jsonResponse(
      { ok: false, code: 'UNAUTHORIZED', error: 'Authentication required.' },
      401,
      corsHeaders
    );
  }

  const parsed = await readJsonBody(request, corsHeaders, MAX_MD_MEMO_BODY_BYTES);
  if (parsed.errorResponse) return parsed.errorResponse;
  const body = parsed.body;

  if (typeof body.content !== 'string') {
    return jsonResponse(
      { ok: false, error: 'content must be a string.' },
      400,
      corsHeaders
    );
  }

  if (body.content.length > MAX_MD_MEMO_CONTENT_LEN) {
    return jsonResponse(
      {
        ok: false,
        code: 'CONTENT_TOO_LARGE',
        error: `Memo content exceeds maximum length of ${MAX_MD_MEMO_CONTENT_LEN} characters.`
      },
      400,
      corsHeaders
    );
  }

  const content = body.content.replace(/\u0000/g, '');
  const nowSqlite = formatSqliteUtc(new Date());

  await env.DB.prepare(
    `INSERT INTO md_memos (user_id, content, updated_at, created_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       content = excluded.content,
       updated_at = excluded.updated_at`
  )
    .bind(session.user.id, content, nowSqlite, nowSqlite)
    .run();

  return jsonResponse(
    {
      ok: true,
      memo: {
        exists: true,
        content: content,
        updatedAt: nowSqlite
      }
    },
    200,
    corsHeaders
  );
}

async function fetchTopScores(env, gameId, order, limit, currentUserId) {
  const sql =
    order === 'asc'
      ? 'SELECT id, game_id, user_id, player_name, score, sort_order, meta_json, created_at FROM scores WHERE game_id = ? ORDER BY score ASC, created_at ASC LIMIT ?'
      : 'SELECT id, game_id, user_id, player_name, score, sort_order, meta_json, created_at FROM scores WHERE game_id = ? ORDER BY score DESC, created_at ASC LIMIT ?';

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
    isRegistered: row.user_id !== null && row.user_id !== undefined,
    isMe: Boolean(currentUserId && row.user_id === currentUserId),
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

async function handleGetScores(request, url, env, corsHeaders) {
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

  const session = await resolveAuthSession(request, env);
  const currentUserId = session.valid && session.user ? session.user.id : null;

  const scores = await fetchTopScores(env, gameId, order, limit, currentUserId);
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
  const parsed = await readJsonBody(request, corsHeaders);
  if (parsed.errorResponse) return parsed.errorResponse;
  const body = parsed.body;

  const session = await resolveAuthSession(request, env);
  if (session.present && !session.valid) {
    return jsonResponse(
      { ok: false, code: 'SESSION_EXPIRED', error: 'Session expired. Please log in again.' },
      401,
      corsHeaders
    );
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
  // ログイン済みユーザーはサーバー側で登録表示名＆user_idを強制固定する
  const userId = session.valid && session.user ? session.user.id : null;
  const playerName =
    session.valid && session.user
      ? sanitizePlayerName(session.user.displayName)
      : sanitizePlayerName(body.playerName);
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
    'INSERT INTO scores (game_id, user_id, player_name, score, sort_order, meta_json, client_hash) VALUES (?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(gameId, userId, playerName, scoreNum, order, metaJson, clientHash)
    .run();

  const insertedId =
    insertRes && insertRes.meta && insertRes.meta.last_row_id
      ? insertRes.meta.last_row_id
      : null;

  const [rank, scores] = await Promise.all([
    computeScoreRank(env, gameId, scoreNum, order),
    fetchTopScores(env, gameId, order, DEFAULT_LIMIT, userId)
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
        isRegistered: userId !== null,
        isMe: userId !== null,
        rank: rank
      },
      rank: rank,
      scores: scores
    },
    201,
    corsHeaders
  );
}

// ============================================================
// ひとこと掲示板（BBS）API
// ============================================================

function isAdminUser(user, env) {
  if (!user || !user.loginId) return false;
  const raw = String((env && env.ADMIN_LOGIN_IDS) || '').trim();
  if (!raw) return false;
  const target = String(user.loginId).trim().toLowerCase();
  const allowed = raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(target);
}

function normalizeBbsCategory(raw, allowAll = false) {
  if (typeof raw !== 'string') return allowAll ? 'all' : 'impression';
  const trimmed = raw.trim().toLowerCase();
  if (allowAll && (trimmed === '' || trimmed === 'all')) return 'all';
  return BBS_CATEGORIES.has(trimmed) ? trimmed : allowAll ? 'all' : 'impression';
}

function normalizeBbsGameId(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'portal') return '';
  if (BBS_EXTRA_TARGETS.has(trimmed)) return trimmed;
  const canonical = normalizeGameId(trimmed);
  return canonical || '';
}

function sanitizeBbsAuthor(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_BBS_AUTHOR_LEN);
}

function sanitizeBbsText(raw, maxLen) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLen);
}

function parseBbsPostId(raw) {
  if (typeof raw !== 'string' || !/^\d{1,12}$/.test(raw)) return 0;
  const n = Number.parseInt(raw, 10);
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
}

async function checkBbsPostRateLimit(env, clientHash) {
  const limitSecRaw = Number.parseInt(
    String(env.BBS_RATE_LIMIT_SECONDS ?? DEFAULT_BBS_RATE_LIMIT_SECONDS),
    10
  );
  const limitSec =
    Number.isFinite(limitSecRaw) && limitSecRaw >= 0
      ? Math.min(limitSecRaw, 600)
      : DEFAULT_BBS_RATE_LIMIT_SECONDS;

  if (limitSec === 0) return { limited: false, retryAfter: 0 };

  const nowMs = Date.now();
  const limitMs = limitSec * 1000;
  const lastMemMs = bbsPostThrottle.get(clientHash) || 0;

  if (nowMs - lastMemMs < limitMs) {
    return {
      limited: true,
      retryAfter: Math.max(1, Math.ceil((limitMs - (nowMs - lastMemMs)) / 1000))
    };
  }

  const row = await env.DB.prepare(
    'SELECT created_at FROM bbs_posts WHERE client_hash = ? ORDER BY created_at DESC LIMIT 1'
  )
    .bind(clientHash)
    .first();

  if (row && row.created_at) {
    const lastDbMs = parseSqliteUtcMs(row.created_at);
    if (lastDbMs > 0 && nowMs - lastDbMs < limitMs) {
      bbsPostThrottle.set(clientHash, lastDbMs);
      return {
        limited: true,
        retryAfter: Math.max(1, Math.ceil((limitMs - (nowMs - lastDbMs)) / 1000))
      };
    }
  }

  if (bbsPostThrottle.size > 1000) {
    bbsPostThrottle.clear();
  }
  bbsPostThrottle.set(clientHash, nowMs);
  return { limited: false, retryAfter: 0 };
}

function formatBbsRow(row, likedSet) {
  const id = Number(row.id);
  return {
    id: id,
    authorName: String(row.author_name || ''),
    isRegistered: row.user_id !== null && row.user_id !== undefined,
    category: String(row.category || 'impression'),
    gameId: String(row.game_id || ''),
    body: String(row.body || ''),
    likesCount: Math.max(0, Number(row.likes_count) || 0),
    likedByMe: likedSet ? likedSet.has(id) : false,
    adminReply: String(row.admin_reply || ''),
    adminReplyBy: String(row.admin_reply_by || ''),
    adminRepliedAt: row.admin_replied_at || null,
    createdAt: row.created_at || ''
  };
}

async function handleGetBbs(request, url, env, corsHeaders) {
  const category = normalizeBbsCategory(url.searchParams.get('category') || 'all', true);
  const limit = clampLimit(url.searchParams.get('limit'), DEFAULT_BBS_LIMIT, MAX_BBS_LIMIT);
  const rawOffset = Number.parseInt(String(url.searchParams.get('offset') || '0'), 10);
  const offset = Number.isFinite(rawOffset) ? Math.max(0, Math.min(10000, rawOffset)) : 0;

  const [auth, clientHash] = await Promise.all([
    resolveAuthSession(request, env),
    computeClientHash(request, env)
  ]);
  const isAdmin = auth.valid && isAdminUser(auth.user, env);

  let countRow;
  let listRes;
  if (category === 'all') {
    [countRow, listRes] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS cnt FROM bbs_posts').first(),
      env.DB.prepare(
        `SELECT id, user_id, author_name, category, game_id, body, likes_count,
                admin_reply, admin_reply_by, admin_replied_at, created_at
         FROM bbs_posts
         ORDER BY id DESC
         LIMIT ? OFFSET ?`
      )
        .bind(limit, offset)
        .all()
    ]);
  } else {
    [countRow, listRes] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS cnt FROM bbs_posts WHERE category = ?')
        .bind(category)
        .first(),
      env.DB.prepare(
        `SELECT id, user_id, author_name, category, game_id, body, likes_count,
                admin_reply, admin_reply_by, admin_replied_at, created_at
         FROM bbs_posts
         WHERE category = ?
         ORDER BY id DESC
         LIMIT ? OFFSET ?`
      )
        .bind(category, limit, offset)
        .all()
    ]);
  }

  const rows = (listRes && listRes.results) || [];
  const total = Number(countRow && countRow.cnt) || 0;

  const likedSet = new Set();
  if (rows.length > 0 && clientHash) {
    const ids = rows.map((r) => Number(r.id));
    const placeholders = ids.map(() => '?').join(', ');
    const likeRes = await env.DB.prepare(
      `SELECT post_id FROM bbs_likes WHERE client_hash = ? AND post_id IN (${placeholders})`
    )
      .bind(clientHash, ...ids)
      .all();
    const likeRows = (likeRes && likeRes.results) || [];
    for (let i = 0; i < likeRows.length; i++) {
      likedSet.add(Number(likeRows[i].post_id));
    }
  }

  const posts = rows.map((row) => formatBbsRow(row, likedSet));
  return jsonResponse(
    {
      ok: true,
      category: category,
      total: total,
      limit: limit,
      offset: offset,
      hasMore: offset + posts.length < total,
      isAdmin: isAdmin,
      posts: posts
    },
    200,
    corsHeaders
  );
}

async function handlePostBbs(request, env, corsHeaders) {
  const parsed = await readJsonBody(request, corsHeaders);
  if (parsed.errorResponse) return parsed.errorResponse;
  const body = parsed.body;

  const auth = await resolveAuthSession(request, env);
  if (auth.present && !auth.valid) {
    return jsonResponse(
      { ok: false, error: 'Session expired or invalid. Please log in again.' },
      401,
      corsHeaders
    );
  }
  const userId = auth.valid && auth.user ? auth.user.id : null;
  const isAdmin = auth.valid && isAdminUser(auth.user, env);

  const category = normalizeBbsCategory(body.category || 'impression', false);
  const gameId = normalizeBbsGameId(body.gameId || '');
  const rawAuthor = sanitizeBbsAuthor(body.authorName || '');
  const authorName = rawAuthor || (auth.valid && auth.user ? sanitizeBbsAuthor(auth.user.displayName) : '');
  const content = sanitizeBbsText(body.body || '', MAX_BBS_BODY_LEN);

  if (!content) {
    return jsonResponse(
      { ok: false, error: 'Message body is required.' },
      400,
      corsHeaders
    );
  }

  const clientHash = await computeClientHash(request, env);
  if (!isAdmin) {
    const rate = await checkBbsPostRateLimit(env, clientHash);
    if (rate.limited) {
      return jsonResponse(
        {
          ok: false,
          error: 'Too many posts. Please wait a moment before posting again.',
          retryAfter: rate.retryAfter
        },
        429,
        corsHeaders,
        { 'Retry-After': String(rate.retryAfter) }
      );
    }
  }

  const insertRes = await env.DB.prepare(
    `INSERT INTO bbs_posts (user_id, author_name, category, game_id, body, client_hash)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(userId, authorName, category, gameId, content, clientHash)
    .run();

  const insertedId =
    insertRes && insertRes.meta && insertRes.meta.last_row_id
      ? Number(insertRes.meta.last_row_id)
      : null;

  const createdRow = insertedId
    ? await env.DB.prepare(
        `SELECT id, user_id, author_name, category, game_id, body, likes_count,
                admin_reply, admin_reply_by, admin_replied_at, created_at
         FROM bbs_posts WHERE id = ? LIMIT 1`
      )
        .bind(insertedId)
        .first()
    : null;

  return jsonResponse(
    {
      ok: true,
      post: createdRow
        ? formatBbsRow(createdRow, null)
        : {
            id: insertedId,
            authorName: authorName,
            isRegistered: userId !== null,
            category: category,
            gameId: gameId,
            body: content,
            likesCount: 0,
            likedByMe: false,
            adminReply: '',
            adminReplyBy: '',
            adminRepliedAt: null,
            createdAt: formatSqliteUtc(new Date())
          }
    },
    201,
    corsHeaders
  );
}

async function handleToggleBbsLike(request, rawPostId, env, corsHeaders) {
  const postId = parseBbsPostId(rawPostId);
  if (!postId) {
    return jsonResponse({ ok: false, error: 'Invalid post ID.' }, 400, corsHeaders);
  }

  const existingPost = await env.DB.prepare(
    'SELECT id, likes_count FROM bbs_posts WHERE id = ? LIMIT 1'
  )
    .bind(postId)
    .first();
  if (!existingPost) {
    return jsonResponse({ ok: false, error: 'Post not found.' }, 404, corsHeaders);
  }

  const clientHash = await computeClientHash(request, env);
  const existingLike = await env.DB.prepare(
    'SELECT post_id FROM bbs_likes WHERE post_id = ? AND client_hash = ? LIMIT 1'
  )
    .bind(postId, clientHash)
    .first();

  let liked = false;
  if (existingLike) {
    await env.DB.prepare('DELETE FROM bbs_likes WHERE post_id = ? AND client_hash = ?')
      .bind(postId, clientHash)
      .run();
    await env.DB.prepare(
      'UPDATE bbs_posts SET likes_count = CASE WHEN likes_count > 0 THEN likes_count - 1 ELSE 0 END WHERE id = ?'
    )
      .bind(postId)
      .run();
    liked = false;
  } else {
    await env.DB.prepare(
      'INSERT OR IGNORE INTO bbs_likes (post_id, client_hash) VALUES (?, ?)'
    )
      .bind(postId, clientHash)
      .run();
    await env.DB.prepare(
      'UPDATE bbs_posts SET likes_count = likes_count + 1 WHERE id = ?'
    )
      .bind(postId)
      .run();
    liked = true;
  }

  const updated = await env.DB.prepare('SELECT likes_count FROM bbs_posts WHERE id = ? LIMIT 1')
    .bind(postId)
    .first();

  return jsonResponse(
    {
      ok: true,
      postId: postId,
      liked: liked,
      likesCount: Math.max(0, Number(updated && updated.likes_count) || 0)
    },
    200,
    corsHeaders
  );
}

async function handlePutBbsReply(request, rawPostId, env, corsHeaders) {
  const auth = await resolveAuthSession(request, env);
  if (!auth.valid || !auth.user) {
    return jsonResponse({ ok: false, error: 'Authentication required.' }, 401, corsHeaders);
  }
  if (!isAdminUser(auth.user, env)) {
    return jsonResponse({ ok: false, error: 'Admin permission required.' }, 403, corsHeaders);
  }

  const postId = parseBbsPostId(rawPostId);
  if (!postId) {
    return jsonResponse({ ok: false, error: 'Invalid post ID.' }, 400, corsHeaders);
  }

  const parsed = await readJsonBody(request, corsHeaders);
  if (parsed.errorResponse) return parsed.errorResponse;
  const replyText = sanitizeBbsText(parsed.body.reply || '', MAX_BBS_REPLY_LEN);

  const existing = await env.DB.prepare('SELECT id FROM bbs_posts WHERE id = ? LIMIT 1')
    .bind(postId)
    .first();
  if (!existing) {
    return jsonResponse({ ok: false, error: 'Post not found.' }, 404, corsHeaders);
  }

  if (!replyText) {
    await env.DB.prepare(
      `UPDATE bbs_posts
       SET admin_reply = '', admin_reply_by = '', admin_replied_at = NULL
       WHERE id = ?`
    )
      .bind(postId)
      .run();
  } else {
    const replyBy = sanitizeBbsAuthor(auth.user.displayName) || auth.user.loginId;
    await env.DB.prepare(
      `UPDATE bbs_posts
       SET admin_reply = ?, admin_reply_by = ?, admin_replied_at = datetime('now')
       WHERE id = ?`
    )
      .bind(replyText, replyBy, postId)
      .run();
  }

  const updated = await env.DB.prepare(
    `SELECT id, user_id, author_name, category, game_id, body, likes_count,
            admin_reply, admin_reply_by, admin_replied_at, created_at
     FROM bbs_posts WHERE id = ? LIMIT 1`
  )
    .bind(postId)
    .first();

  return jsonResponse(
    {
      ok: true,
      post: updated ? formatBbsRow(updated, null) : null
    },
    200,
    corsHeaders
  );
}

async function handleDeleteBbsPost(request, rawPostId, env, corsHeaders) {
  const auth = await resolveAuthSession(request, env);
  if (!auth.valid || !auth.user) {
    return jsonResponse({ ok: false, error: 'Authentication required.' }, 401, corsHeaders);
  }
  if (!isAdminUser(auth.user, env)) {
    return jsonResponse({ ok: false, error: 'Admin permission required.' }, 403, corsHeaders);
  }

  const postId = parseBbsPostId(rawPostId);
  if (!postId) {
    return jsonResponse({ ok: false, error: 'Invalid post ID.' }, 400, corsHeaders);
  }

  await env.DB.prepare('DELETE FROM bbs_likes WHERE post_id = ?').bind(postId).run();
  const res = await env.DB.prepare('DELETE FROM bbs_posts WHERE id = ?').bind(postId).run();
  const changes = res && res.meta ? Number(res.meta.changes) || 0 : 0;
  if (changes === 0) {
    return jsonResponse({ ok: false, error: 'Post not found.' }, 404, corsHeaders);
  }

  return jsonResponse({ ok: true, deletedId: postId }, 200, corsHeaders);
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
          features: ['scores', 'auth', 'my_scores', 'geo_memos', 'md_memo', 'bbs'],
          games: Object.keys(GAME_RULES)
        },
        200,
        cors.headers
      );
    }

    if (url.pathname.startsWith('/api/')) {
      if (!env.DB) {
        return jsonResponse(
          { ok: false, error: 'D1 database binding (DB) is not configured.' },
          500,
          cors.headers
        );
      }

      try {
        if (url.pathname === '/api/auth/register') {
          if (request.method !== 'POST') {
            return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
          }
          return await handleRegister(request, env, cors.headers);
        }

        if (url.pathname === '/api/auth/login') {
          if (request.method !== 'POST') {
            return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
          }
          return await handleLogin(request, env, cors.headers);
        }

        if (url.pathname === '/api/auth/logout') {
          if (request.method !== 'POST') {
            return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
          }
          return await handleLogout(request, env, cors.headers);
        }

        if (url.pathname === '/api/auth/me') {
          if (request.method !== 'GET') {
            return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
          }
          return await handleGetMe(request, env, cors.headers);
        }

        if (url.pathname === '/api/me/scores') {
          if (request.method !== 'GET') {
            return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
          }
          return await handleGetMyScores(request, url, env, cors.headers);
        }

        if (url.pathname === '/api/me/geo-memos') {
          if (request.method === 'GET') {
            return await handleGetMyGeoMemos(request, url, env, cors.headers);
          }
          if (request.method === 'POST') {
            return await handlePostMyGeoMemo(request, env, cors.headers);
          }
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
        }

        if (url.pathname.startsWith('/api/me/geo-memos/')) {
          if (request.method !== 'DELETE') {
            return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
          }
          const rawMemoId = url.pathname.slice('/api/me/geo-memos/'.length);
          return await handleDeleteMyGeoMemo(request, rawMemoId, env, cors.headers);
        }

        if (url.pathname === '/api/me/md-memo') {
          if (request.method === 'GET') {
            return await handleGetMyMdMemo(request, env, cors.headers);
          }
          if (request.method === 'PUT' || request.method === 'POST') {
            return await handlePutMyMdMemo(request, env, cors.headers);
          }
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
        }

        if (url.pathname === '/api/scores') {
          if (request.method === 'GET') {
            return await handleGetScores(request, url, env, cors.headers);
          }
          if (request.method === 'POST') {
            return await handlePostScore(request, env, cors.headers);
          }
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
        }

        if (url.pathname === '/api/bbs') {
          if (request.method === 'GET') {
            return await handleGetBbs(request, url, env, cors.headers);
          }
          if (request.method === 'POST') {
            return await handlePostBbs(request, env, cors.headers);
          }
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
        }

        if (url.pathname.startsWith('/api/bbs/')) {
          const rest = url.pathname.slice('/api/bbs/'.length);
          const likeMatch = rest.match(/^(\d+)\/like$/);
          if (likeMatch) {
            if (request.method !== 'POST') {
              return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
            }
            return await handleToggleBbsLike(request, likeMatch[1], env, cors.headers);
          }
          const replyMatch = rest.match(/^(\d+)\/reply$/);
          if (replyMatch) {
            if (request.method !== 'PUT' && request.method !== 'POST') {
              return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
            }
            return await handlePutBbsReply(request, replyMatch[1], env, cors.headers);
          }
          if (/^\d+$/.test(rest)) {
            if (request.method !== 'DELETE') {
              return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, cors.headers);
            }
            return await handleDeleteBbsPost(request, rest, env, cors.headers);
          }
        }
      } catch (err) {
        console.error('[p-games-score-api]', err);
        return jsonResponse({ ok: false, error: 'Internal server error.' }, 500, cors.headers);
      }
    }

    return jsonResponse({ ok: false, error: 'Not found.' }, 404, cors.headers);
  }
};
