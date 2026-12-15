/**
 * Browser Game Collection — 共有ハイスコア＆ランキング共通クライアント (score-api.js)
 *
 * - front/config.ini ([ranking] score_api_url) または ScoreAPI.configure() から
 *   Cloudflare Workers + D1 API のベースURLを取得する。
 * - API未設定・オフライン・file:// 環境・通信エラー時でも例外を外へ漏らさず、
 *   PStorage / localStorage によるローカル自己ベスト・ローカルランキングへ自動フォールバックする。
 * - DOM描画はすべて textContent を使用し、playerName や meta 経由の XSS を防止する。
 * - window.GaTracker が存在する場合はスコア送信イベントを安全に連携する。
 */
(function (global) {
  'use strict';

  if (global.ScoreAPI && global.ScoreAPI.__isCanonical) {
    return;
  }

  const REQUEST_TIMEOUT_MS = 6000;
  const MAX_PLAYER_NAME_LEN = 16;
  const MAX_LOCAL_ENTRIES = 20;
  const SCRIPT_SRC =
    typeof document !== 'undefined' && document.currentScript
      ? document.currentScript.src
      : '';

  const GAME_META = Object.freeze({
    reversi: { order: 'desc', unitJa: '枚', unitEn: 'discs', labelJa: 'オセロ', labelEn: 'Othello' },
    chess: { order: 'asc', unitJa: '手', unitEn: 'moves', labelJa: 'チェス', labelEn: 'Chess' },
    mnkr: { order: 'desc', unitJa: '個', unitEn: 'stones', labelJa: 'マンカラ', labelEn: 'Mancala' },
    hnfd: { order: 'desc', unitJa: '文', unitEn: 'pts', labelJa: '花札', labelEn: 'Hanafuda' },
    sltr: { order: 'desc', unitJa: 'pt', unitEn: 'pts', labelJa: 'ソリティア', labelEn: 'Solitaire' },
    sudoku: { order: 'asc', unitJa: '秒', unitEn: 's', labelJa: '数独', labelEn: 'Sudoku', format: 'time' },
    mns: { order: 'asc', unitJa: '秒', unitEn: 's', labelJa: 'マインスイーパー', labelEn: 'Minesweeper', format: 'time' },
    ttls: { order: 'desc', unitJa: 'pt', unitEn: 'pts', labelJa: 'テトリス', labelEn: 'Tetris NEO' },
    planet_merge: { order: 'desc', unitJa: 'pt', unitEn: 'pts', labelJa: '惑星マージ', labelEn: 'Planet Merge' },
    nbk: { order: 'desc', unitJa: 'pt', unitEn: 'pts', labelJa: 'ネオン崩し', labelEn: 'Neon Breaker' },
    gdb: { order: 'desc', unitJa: 'm', unitEn: 'm', labelJa: 'ゴムdeびょーん', labelEn: 'Elastic Bounce' },
    crs: { order: 'desc', unitJa: 'm', unitEn: 'm', labelJa: 'チャリ走', labelEn: 'Chari-So DX' },
    stg: { order: 'desc', unitJa: 'pt', unitEn: 'pts', labelJa: '花月夜STG', labelEn: 'Danmaku STG' }
  });

  const GAME_ALIAS = Object.freeze({
    'planet-merge': 'planet_merge',
    mancala: 'mnkr'
  });

  const store =
    global.PStorage && typeof global.PStorage.namespace === 'function'
      ? global.PStorage.namespace('score_api')
      : null;

  let explicitBaseUrl =
    typeof global.PGAMES_SCORE_API_URL === 'string'
      ? global.PGAMES_SCORE_API_URL.trim()
      : '';
  let resolvedBaseUrl = null;
  let configLoadPromise = null;
  let stylesInjected = false;
  let modalEl = null;
  let toastEl = null;
  let toastTimer = null;

  function isEn() {
    try {
      if (global.I18N && typeof global.I18N.getLang === 'function') {
        return global.I18N.getLang() === 'en';
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        const lang =
          document.documentElement.getAttribute('data-lang') ||
          document.documentElement.lang ||
          '';
        return String(lang).toLowerCase().startsWith('en');
      }
    } catch (_err) {
      // Ignore
    }
    return false;
  }

  function t(ja, en) {
    return isEn() ? en : ja;
  }

  function normalizeGameId(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw.trim().toLowerCase();
    return GAME_ALIAS[cleaned] || cleaned;
  }

  function getGameInfo(gameId) {
    const id = normalizeGameId(gameId);
    return GAME_META[id] || { order: 'desc', unitJa: 'pt', unitEn: 'pts', labelJa: id, labelEn: id };
  }

  function normalizeOrder(order, gameId) {
    if (order === 'asc' || order === 'desc') return order;
    return getGameInfo(gameId).order || 'desc';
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

  function formatScore(gameId, score) {
    const num = Number(score);
    if (!Number.isFinite(num)) return '-';
    const info = getGameInfo(gameId);
    if (info.format === 'time') {
      const totalSec = Math.max(0, Math.round(num));
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    const unit = isEn() ? info.unitEn : info.unitJa;
    const formatted = Number.isInteger(num) ? num.toLocaleString() : num.toFixed(1);
    return unit ? `${formatted} ${unit}` : formatted;
  }

  function formatMetaSummary(meta) {
    if (!meta || typeof meta !== 'object') return '';
    const parts = [];
    if (meta.difficulty) parts.push(String(meta.difficulty));
    if (meta.mode) parts.push(String(meta.mode));
    if (meta.gameMode) parts.push(String(meta.gameMode));
    if (meta.character) parts.push(String(meta.character));
    if (meta.wave !== undefined) parts.push(`W${meta.wave}`);
    if (meta.stage !== undefined) parts.push(`ST${meta.stage}`);
    if (meta.level !== undefined) parts.push(`Lv.${meta.level}`);
    if (meta.result) parts.push(String(meta.result));
    return parts.slice(0, 3).join(' · ');
  }

  function storageGet(key, fallback) {
    if (store) {
      return store.getJSON(key, fallback);
    }
    try {
      const raw = global.localStorage && global.localStorage.getItem('v1:score_api:' + key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_err) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    if (store) {
      store.setJSON(key, value);
      return;
    }
    try {
      if (global.localStorage) {
        global.localStorage.setItem('v1:score_api:' + key, JSON.stringify(value));
      }
    } catch (_err) {
      // Ignore quota / privacy errors
    }
  }

  function getPlayerName() {
    if (store) {
      return sanitizePlayerName(store.getString('player_name', 'Player'));
    }
    try {
      const raw = global.localStorage && global.localStorage.getItem('v1:score_api:player_name');
      return sanitizePlayerName(raw || 'Player');
    } catch (_err) {
      return 'Player';
    }
  }

  function setPlayerName(name) {
    const clean = sanitizePlayerName(name);
    if (store) {
      store.setString('player_name', clean);
    } else {
      try {
        if (global.localStorage) {
          global.localStorage.setItem('v1:score_api:player_name', clean);
        }
      } catch (_err) {
        // Ignore
      }
    }
    return clean;
  }

  function sortEntries(entries, order) {
    return entries.slice().sort(function (a, b) {
      if (order === 'asc') {
        if (a.score !== b.score) return a.score - b.score;
      } else {
        if (a.score !== b.score) return b.score - a.score;
      }
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
    });
  }

  function getLocalScores(gameId, order, limit) {
    const id = normalizeGameId(gameId);
    const ord = normalizeOrder(order, id);
    const maxItems = Math.max(1, Math.min(50, Number(limit) || 10));
    const list = storageGet('local_scores_' + id, []);
    const valid = Array.isArray(list) ? list : [];
    const sorted = sortEntries(valid, ord).slice(0, maxItems);
    return sorted.map(function (item, idx) {
      return Object.assign({}, item, { rank: idx + 1 });
    });
  }

  function getLocalBest(gameId, order) {
    const id = normalizeGameId(gameId);
    const ord = normalizeOrder(order, id);
    const top = getLocalScores(id, ord, 1);
    return top.length > 0 ? top[0].score : null;
  }

  function recordLocalScore(gameId, playerName, score, order, meta) {
    const id = normalizeGameId(gameId);
    const ord = normalizeOrder(order, id);
    const prevBest = getLocalBest(id, ord);
    const isNewLocalBest =
      prevBest === null || (ord === 'asc' ? score < prevBest : score > prevBest);

    const entry = {
      id: 'local_' + Date.now(),
      gameId: id,
      playerName: sanitizePlayerName(playerName),
      score: score,
      order: ord,
      meta: meta && typeof meta === 'object' ? meta : {},
      createdAt: new Date().toISOString()
    };

    const existing = storageGet('local_scores_' + id, []);
    const merged = sortEntries(
      (Array.isArray(existing) ? existing : []).concat([entry]),
      ord
    ).slice(0, MAX_LOCAL_ENTRIES);

    storageSet('local_scores_' + id, merged);

    const rankIdx = merged.findIndex(function (item) {
      return item.id === entry.id;
    });
    const localBest = merged.length > 0 ? merged[0].score : score;
    const ranked = merged.map(function (item, idx) {
      return Object.assign({}, item, { rank: idx + 1 });
    });

    return {
      entry: Object.assign({}, entry, { rank: rankIdx >= 0 ? rankIdx + 1 : ranked.length }),
      rank: rankIdx >= 0 ? rankIdx + 1 : ranked.length,
      scores: ranked,
      localBest: localBest,
      isNewLocalBest: isNewLocalBest
    };
  }

  function parseIni(iniText) {
    if (global.GaTracker && typeof global.GaTracker.parseIni === 'function') {
      return global.GaTracker.parseIni(iniText);
    }
    const result = { _global: {} };
    let section = '_global';
    const lines = String(iniText || '').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].replace(/^\uFEFF/, '').trim();
      if (!line || line.startsWith(';') || line.startsWith('#')) continue;
      const m = line.match(/^\[([^\]]+)\]$/);
      if (m) {
        section = m[1].trim().toLowerCase();
        if (!result[section]) result[section] = {};
        continue;
      }
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim().toLowerCase();
      let val = line.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.indexOf('"', 1) !== -1) ||
        (val.startsWith("'") && val.indexOf("'", 1) !== -1)
      ) {
        val = val.slice(1, val.indexOf(val[0], 1)).trim();
      } else {
        val = val.split(/[;#]/)[0].trim();
      }
      result[section][key] = val;
    }
    return result;
  }

  function isValidApiUrl(raw) {
    if (!raw || typeof raw !== 'string') return false;
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (!trimmed) return false;
    if (/YOUR[-_]WORKER|example\.com/i.test(trimmed)) return false;
    return /^https?:\/\/[^/\s]+/i.test(trimmed);
  }

  function extractApiUrl(parsedIni) {
    const sections = ['ranking', 'score_api', 'api', 'backend', '_global'];
    const keys = ['score_api_url', 'ranking_api_url', 'api_base_url', 'worker_url'];
    for (let s = 0; s < sections.length; s++) {
      const entries = parsedIni[sections[s]];
      if (!entries) continue;
      for (let k = 0; k < keys.length; k++) {
        const val = entries[keys[k]];
        if (isValidApiUrl(val)) {
          return val.trim().replace(/\/+$/, '');
        }
      }
    }
    return '';
  }

  function resolveConfigPaths() {
    const candidates = [];
    if (SCRIPT_SRC) {
      try {
        candidates.push(new URL('./config.ini', SCRIPT_SRC).href);
      } catch (_err) {
        // Ignore
      }
    }
    candidates.push('../config.ini', './config.ini');
    return Array.from(new Set(candidates));
  }

  async function resolveApiBaseUrl() {
    if (isValidApiUrl(explicitBaseUrl)) {
      return explicitBaseUrl.replace(/\/+$/, '');
    }
    if (resolvedBaseUrl !== null) {
      return resolvedBaseUrl;
    }
    if (configLoadPromise) {
      return configLoadPromise;
    }

    configLoadPromise = (async function () {
      if (
        (global.location && global.location.protocol === 'file:') ||
        typeof global.fetch !== 'function'
      ) {
        resolvedBaseUrl = '';
        return '';
      }

      const paths = resolveConfigPaths();
      for (let i = 0; i < paths.length; i++) {
        try {
          const res = await global.fetch(paths[i], { cache: 'no-store' });
          if (!res || !res.ok) continue;
          const text = await res.text();
          const parsed = parseIni(text);
          const url = extractApiUrl(parsed);
          resolvedBaseUrl = url;
          return url;
        } catch (_err) {
          // Try next candidate
        }
      }

      resolvedBaseUrl = '';
      return '';
    })();

    return configLoadPromise;
  }

  function configure(options) {
    if (options && typeof options.apiBaseUrl === 'string') {
      explicitBaseUrl = options.apiBaseUrl.trim().replace(/\/+$/, '');
      resolvedBaseUrl = isValidApiUrl(explicitBaseUrl) ? explicitBaseUrl : '';
    }
  }

  async function fetchWithTimeout(url, options) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(function () {
          controller.abort();
        }, REQUEST_TIMEOUT_MS)
      : null;

    try {
      const fetchOpts = Object.assign({}, options || {});
      if (controller) fetchOpts.signal = controller.signal;
      return await global.fetch(url, fetchOpts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function trackScoreGa(eventName, params) {
    try {
      if (global.GaTracker && typeof global.GaTracker.track === 'function') {
        global.GaTracker.track(eventName, params);
      }
    } catch (_err) {
      // Ignore analytics errors
    }
  }

  /**
   * ランキングを取得する（API未設定・オフライン時はローカルランキングを返却）
   */
  async function fetchRanking(gameId, options) {
    const id = normalizeGameId(gameId);
    const opts = options || {};
    const order = normalizeOrder(opts.order, id);
    const limit = Math.max(1, Math.min(50, Number(opts.limit) || 10));

    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return {
        ok: true,
        source: 'local',
        gameId: id,
        order: order,
        scores: getLocalScores(id, order, limit)
      };
    }

    try {
      const query =
        'gameId=' +
        encodeURIComponent(id) +
        '&order=' +
        encodeURIComponent(order) +
        '&limit=' +
        encodeURIComponent(String(limit));
      const res = await fetchWithTimeout(apiBase + '/api/scores?' + query, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });

      if (!res.ok) {
        throw new Error('HTTP ' + res.status);
      }

      const data = await res.json();
      if (!data || !data.ok || !Array.isArray(data.scores)) {
        throw new Error('Invalid API response');
      }

      return {
        ok: true,
        source: 'remote',
        gameId: id,
        order: data.order || order,
        scores: data.scores
      };
    } catch (err) {
      return {
        ok: true,
        source: 'local',
        gameId: id,
        order: order,
        scores: getLocalScores(id, order, limit),
        warning: err && err.message ? err.message : 'offline'
      };
    }
  }

  /**
   * スコアを送信する（ローカル自己ベスト保存＋API送信＋GA連携）
   */
  async function submitScore(payload) {
    const p = payload || {};
    const id = normalizeGameId(p.gameId || '');
    const scoreNum = Number(p.score);
    if (!id || !Number.isFinite(scoreNum)) {
      return { ok: false, source: 'none', error: 'Invalid gameId or score' };
    }

    const order = normalizeOrder(p.order, id);
    const playerName = sanitizePlayerName(p.playerName || getPlayerName());
    const meta = p.meta && typeof p.meta === 'object' ? p.meta : {};

    const localResult = recordLocalScore(id, playerName, scoreNum, order, meta);

    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      trackScoreGa('score_submit', {
        game_name: id,
        score: scoreNum,
        order: order,
        source: 'local',
        rank: localResult.rank
      });
      return {
        ok: true,
        source: 'local',
        gameId: id,
        order: order,
        entry: localResult.entry,
        rank: localResult.rank,
        scores: localResult.scores,
        localBest: localResult.localBest,
        isNewLocalBest: localResult.isNewLocalBest
      };
    }

    try {
      const res = await fetchWithTimeout(apiBase + '/api/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          gameId: id,
          playerName: playerName,
          score: scoreNum,
          order: order,
          meta: meta
        })
      });

      const data = await res.json().catch(function () {
        return null;
      });

      if (!res.ok || !data || !data.ok) {
        const msg = (data && data.error) || 'HTTP ' + res.status;
        throw new Error(msg);
      }

      trackScoreGa('score_submit', {
        game_name: id,
        score: scoreNum,
        order: order,
        source: 'remote',
        rank: data.rank || 0
      });

      return {
        ok: true,
        source: 'remote',
        gameId: id,
        order: order,
        entry: data.entry,
        rank: data.rank,
        scores: Array.isArray(data.scores) ? data.scores : localResult.scores,
        localBest: localResult.localBest,
        isNewLocalBest: localResult.isNewLocalBest
      };
    } catch (err) {
      trackScoreGa('score_submit', {
        game_name: id,
        score: scoreNum,
        order: order,
        source: 'local_fallback',
        rank: localResult.rank
      });
      return {
        ok: true,
        source: 'local',
        gameId: id,
        order: order,
        entry: localResult.entry,
        rank: localResult.rank,
        scores: localResult.scores,
        localBest: localResult.localBest,
        isNewLocalBest: localResult.isNewLocalBest,
        warning: err && err.message ? err.message : 'offline'
      };
    }
  }

  /* =========================================================================
     XSS-Safe 共通ランキング UI（モーダル・トースト・フローティングボタン）
     すべての動的文字列は textContent のみで描画する
     ========================================================================= */

  function injectStyles() {
    if (stylesInjected || typeof document === 'undefined' || !document.head) return;
    stylesInjected = true;
    const style = document.createElement('style');
    style.id = 'score-api-styles';
    style.textContent = [
      '.sapi-fab {',
      '  position: fixed; right: 14px; bottom: 14px; z-index: 9990;',
      '  display: inline-flex; align-items: center; gap: 6px;',
      '  padding: 9px 14px; border-radius: 999px; border: 1px solid rgba(251,191,36,0.45);',
      '  background: rgba(15, 23, 42, 0.92); color: #fde68a; font-size: 13px; font-weight: 700;',
      '  font-family: system-ui, -apple-system, sans-serif; cursor: pointer;',
      '  box-shadow: 0 8px 24px rgba(0,0,0,0.4); backdrop-filter: blur(8px);',
      '  transition: transform 0.16s ease, border-color 0.16s ease;',
      '}',
      '.sapi-fab:hover { transform: translateY(-2px); border-color: rgba(251,191,36,0.85); }',
      '.sapi-toast {',
      '  position: fixed; left: 50%; bottom: 64px; transform: translateX(-50%); z-index: 9995;',
      '  display: flex; align-items: center; gap: 10px; max-width: 92vw;',
      '  padding: 10px 16px; border-radius: 12px; border: 1px solid rgba(56,189,248,0.4);',
      '  background: rgba(15, 23, 42, 0.95); color: #f8fafc; font-size: 13px;',
      '  font-family: system-ui, -apple-system, sans-serif;',
      '  box-shadow: 0 12px 30px rgba(0,0,0,0.45);',
      '}',
      '.sapi-toast-btn {',
      '  padding: 5px 10px; border-radius: 8px; border: 1px solid rgba(251,191,36,0.5);',
      '  background: rgba(251,191,36,0.16); color: #fde68a; font-size: 12px; font-weight: 700;',
      '  cursor: pointer; white-space: nowrap;',
      '}',
      '.sapi-backdrop {',
      '  position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center;',
      '  padding: 16px; background: rgba(2, 6, 23, 0.78); backdrop-filter: blur(6px);',
      '  font-family: system-ui, -apple-system, sans-serif;',
      '}',
      '.sapi-modal {',
      '  width: 100%; max-width: 480px; max-height: 86vh; overflow-y: auto;',
      '  background: #0f172a; color: #f1f5f9; border: 1px solid rgba(148,163,184,0.28);',
      '  border-radius: 16px; padding: 18px 20px; box-shadow: 0 24px 60px rgba(0,0,0,0.6);',
      '}',
      '.sapi-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }',
      '.sapi-modal-title { margin: 0; font-size: 17px; font-weight: 800; color: #f8fafc; }',
      '.sapi-close-btn {',
      '  border: 1px solid rgba(148,163,184,0.3); background: rgba(30,41,59,0.8); color: #cbd5e1;',
      '  border-radius: 8px; padding: 4px 10px; font-size: 13px; cursor: pointer;',
      '}',
      '.sapi-source-bar {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
      '  font-size: 12px; color: #94a3b8; margin-bottom: 12px; flex-wrap: wrap;',
      '}',
      '.sapi-pill {',
      '  display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700;',
      '  background: rgba(56,189,248,0.16); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.35);',
      '}',
      '.sapi-pill.local { background: rgba(148,163,184,0.16); color: #cbd5e1; border-color: rgba(148,163,184,0.35); }',
      '.sapi-name-row { display: flex; gap: 8px; margin-bottom: 14px; }',
      '.sapi-name-input {',
      '  flex: 1; padding: 8px 10px; border-radius: 8px; border: 1px solid rgba(148,163,184,0.35);',
      '  background: #1e293b; color: #f8fafc; font-size: 13px;',
      '}',
      '.sapi-save-btn {',
      '  padding: 8px 12px; border-radius: 8px; border: none; background: #0284c7; color: #fff;',
      '  font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap;',
      '}',
      '.sapi-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }',
      '.sapi-row {',
      '  display: grid; grid-template-columns: 36px 1fr auto; align-items: center; gap: 8px;',
      '  padding: 8px 10px; border-radius: 10px; background: rgba(30,41,59,0.75);',
      '  border: 1px solid rgba(148,163,184,0.16); font-size: 13px;',
      '}',
      '.sapi-row.top1 { border-color: rgba(251,191,36,0.55); background: rgba(251,191,36,0.09); }',
      '.sapi-row.top2 { border-color: rgba(203,213,225,0.45); }',
      '.sapi-row.top3 { border-color: rgba(251,146,60,0.45); }',
      '.sapi-rank { font-weight: 800; color: #fde68a; text-align: center; }',
      '.sapi-name { font-weight: 700; color: #f8fafc; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
      '.sapi-meta { font-size: 11px; color: #94a3b8; display: block; margin-top: 2px; }',
      '.sapi-score { font-weight: 800; color: #38bdf8; font-variant-numeric: tabular-nums; white-space: nowrap; }',
      '.sapi-empty { text-align: center; padding: 20px 8px; color: #94a3b8; font-size: 13px; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  /**
   * ランキング配列を XSS 安全にコンテナへ描画する（すべて textContent を使用）
   */
  function renderRankingList(container, gameId, scores) {
    if (!container) return;
    container.textContent = '';

    if (!Array.isArray(scores) || scores.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'sapi-empty';
      empty.textContent = t('まだ記録がありません。最初のハイスコアを登録しましょう！', 'No scores yet. Be the first to set a record!');
      container.appendChild(empty);
      return;
    }

    const ul = document.createElement('ul');
    ul.className = 'sapi-list';

    for (let i = 0; i < scores.length; i++) {
      const row = scores[i];
      const rank = row.rank || i + 1;
      const li = document.createElement('li');
      li.className =
        'sapi-row' +
        (rank === 1 ? ' top1' : rank === 2 ? ' top2' : rank === 3 ? ' top3' : '');

      const rankEl = document.createElement('span');
      rankEl.className = 'sapi-rank';
      rankEl.textContent = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

      const infoEl = document.createElement('div');
      const nameEl = document.createElement('span');
      nameEl.className = 'sapi-name';
      nameEl.textContent = sanitizePlayerName(row.playerName);
      infoEl.appendChild(nameEl);

      const metaText = formatMetaSummary(row.meta);
      if (metaText) {
        const metaEl = document.createElement('span');
        metaEl.className = 'sapi-meta';
        metaEl.textContent = metaText;
        infoEl.appendChild(metaEl);
      }

      const scoreEl = document.createElement('span');
      scoreEl.className = 'sapi-score';
      scoreEl.textContent = formatScore(gameId, row.score);

      li.appendChild(rankEl);
      li.appendChild(infoEl);
      li.appendChild(scoreEl);
      ul.appendChild(li);
    }

    container.appendChild(ul);
  }

  function closeRankingModal() {
    if (modalEl && modalEl.parentNode) {
      modalEl.parentNode.removeChild(modalEl);
    }
    modalEl = null;
  }

  async function openRankingModal(gameId, options) {
    if (typeof document === 'undefined' || !document.body) return;
    injectStyles();
    closeRankingModal();

    const id = normalizeGameId(gameId);
    const info = getGameInfo(id);
    const opts = options || {};
    const order = normalizeOrder(opts.order, id);
    const limit = Math.max(1, Math.min(50, Number(opts.limit) || 10));
    const titleLabel = opts.title || (isEn() ? info.labelEn : info.labelJa);

    const backdrop = document.createElement('div');
    backdrop.className = 'sapi-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) closeRankingModal();
    });

    const modal = document.createElement('div');
    modal.className = 'sapi-modal';

    const head = document.createElement('div');
    head.className = 'sapi-modal-head';

    const h2 = document.createElement('h2');
    h2.className = 'sapi-modal-title';
    h2.textContent = `🏆 ${titleLabel} ${t('ランキング', 'Ranking')}`;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sapi-close-btn';
    closeBtn.textContent = t('閉じる', 'Close');
    closeBtn.addEventListener('click', closeRankingModal);

    head.appendChild(h2);
    head.appendChild(closeBtn);
    modal.appendChild(head);

    const sourceBar = document.createElement('div');
    sourceBar.className = 'sapi-source-bar';
    const sourcePill = document.createElement('span');
    sourcePill.className = 'sapi-pill local';
    sourcePill.textContent = t('読み込み中...', 'Loading...');
    const bestLabel = document.createElement('span');
    const localBest = getLocalBest(id, order);
    bestLabel.textContent =
      localBest !== null
        ? `${t('自己ベスト', 'Personal Best')}: ${formatScore(id, localBest)}`
        : `${t('自己ベスト', 'Personal Best')}: -`;
    sourceBar.appendChild(sourcePill);
    sourceBar.appendChild(bestLabel);
    modal.appendChild(sourceBar);

    const nameRow = document.createElement('div');
    nameRow.className = 'sapi-name-row';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'sapi-name-input';
    nameInput.maxLength = MAX_PLAYER_NAME_LEN;
    nameInput.value = getPlayerName();
    nameInput.placeholder = t('プレイヤー名 (最大16文字)', 'Player name (max 16 chars)');
    nameInput.setAttribute('aria-label', t('プレイヤー名', 'Player name'));

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'sapi-save-btn';
    saveBtn.textContent = t('名前を保存', 'Save Name');
    saveBtn.addEventListener('click', function () {
      const saved = setPlayerName(nameInput.value);
      nameInput.value = saved;
      saveBtn.textContent = t('保存済み ✓', 'Saved ✓');
      setTimeout(function () {
        saveBtn.textContent = t('名前を保存', 'Save Name');
      }, 1500);
    });

    nameRow.appendChild(nameInput);
    nameRow.appendChild(saveBtn);
    modal.appendChild(nameRow);

    const listHost = document.createElement('div');
    const loading = document.createElement('p');
    loading.className = 'sapi-empty';
    loading.textContent = t('ランキングを取得中...', 'Fetching leaderboard...');
    listHost.appendChild(loading);
    modal.appendChild(listHost);

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    modalEl = backdrop;

    const result = await fetchRanking(id, { order: order, limit: limit });
    if (result.source === 'remote') {
      sourcePill.className = 'sapi-pill';
      sourcePill.textContent = t('🌐 共有ランキング (Cloudflare D1)', '🌐 Global Ranking (Cloudflare D1)');
    } else {
      sourcePill.className = 'sapi-pill local';
      sourcePill.textContent = t('💾 ローカルランキング（オフライン/未設定）', '💾 Local Ranking (Offline / Unconfigured)');
    }
    renderRankingList(listHost, id, result.scores);
  }

  function showScoreToast(gameId, submitResult, options) {
    if (typeof document === 'undefined' || !document.body || !submitResult || !submitResult.ok) {
      return;
    }
    injectStyles();
    if (toastEl && toastEl.parentNode) {
      toastEl.parentNode.removeChild(toastEl);
    }
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }

    const id = normalizeGameId(gameId);
    const bar = document.createElement('div');
    bar.className = 'sapi-toast';

    const msg = document.createElement('span');
    const modeTag = submitResult.source === 'remote' ? '🌐' : '💾';
    const rankStr = submitResult.rank ? `#${submitResult.rank}` : '';
    msg.textContent = t(
      `${modeTag} 記録登録完了 ${rankStr} (${formatScore(id, submitResult.entry.score)})`,
      `${modeTag} Score saved ${rankStr} (${formatScore(id, submitResult.entry.score)})`
    );

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sapi-toast-btn';
    btn.textContent = t('🏆 ランキング', '🏆 Ranking');
    btn.addEventListener('click', function () {
      if (bar.parentNode) bar.parentNode.removeChild(bar);
      openRankingModal(id, options);
    });

    bar.appendChild(msg);
    bar.appendChild(btn);
    document.body.appendChild(bar);
    toastEl = bar;

    toastTimer = setTimeout(function () {
      if (toastEl && toastEl.parentNode) {
        toastEl.parentNode.removeChild(toastEl);
      }
      toastEl = null;
    }, 5500);
  }

  /**
   * ゲーム画面右下に共通ランキングボタンを配置する
   */
  function mountRankingButton(gameId, options) {
    if (typeof document === 'undefined') return;
    const id = normalizeGameId(gameId);
    const mount = function () {
      if (!document.body || document.getElementById('sapi-ranking-fab')) return;
      injectStyles();
      const btn = document.createElement('button');
      btn.id = 'sapi-ranking-fab';
      btn.type = 'button';
      btn.className = 'sapi-fab';
      btn.textContent = t('🏆 ランキング', '🏆 Ranking');
      btn.addEventListener('click', function () {
        openRankingModal(id, options);
      });
      document.body.appendChild(btn);
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mount);
    } else {
      mount();
    }
  }

  /**
   * ゲーム終了時にスコア送信＋結果トースト表示を行う便利ヘルパー
   */
  async function recordAndNotify(payload) {
    const res = await submitScore(payload);
    if (res && res.ok) {
      showScoreToast(payload.gameId, res, { order: payload.order });
    }
    return res;
  }

  /**
   * サブディレクトリ配下のゲームページでは自動的にランキングボタンを配置する
   */
  function autoMountOnGamePage() {
    if (typeof global.location !== 'object' || !global.location.pathname) return;
    const segments = String(global.location.pathname)
      .split('/')
      .filter(Boolean);
    for (let i = segments.length - 1; i >= 0; i--) {
      const candidate = normalizeGameId(segments[i]);
      if (Object.prototype.hasOwnProperty.call(GAME_META, candidate)) {
        mountRankingButton(candidate);
        return;
      }
    }
  }

  autoMountOnGamePage();

  global.ScoreAPI = {
    __isCanonical: true,
    GAME_META: GAME_META,
    configure: configure,
    resolveApiBaseUrl: resolveApiBaseUrl,
    getPlayerName: getPlayerName,
    setPlayerName: setPlayerName,
    getLocalBest: getLocalBest,
    getLocalScores: getLocalScores,
    formatScore: formatScore,
    fetchRanking: fetchRanking,
    submitScore: submitScore,
    recordAndNotify: recordAndNotify,
    renderRankingList: renderRankingList,
    openRankingModal: openRankingModal,
    closeRankingModal: closeRankingModal,
    mountRankingButton: mountRankingButton
  };
})(window);
