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
    uno: { order: 'desc', unitJa: 'pt', unitEn: 'pts', labelJa: 'UNO', labelEn: 'UNO' },
    mahjong: { order: 'desc', unitJa: '点', unitEn: 'pts', labelJa: '麻雀', labelEn: 'Mahjong' },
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
  const authListeners = [];
  let cachedAuthToken = null;
  let cachedAuthUser = null;
  let authInitialized = false;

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

  function storageRemove(key) {
    if (store && typeof store.remove === 'function') {
      store.remove(key);
      return;
    }
    try {
      if (global.localStorage) {
        global.localStorage.removeItem('v1:score_api:' + key);
      }
    } catch (_err) {
      // Ignore
    }
  }

  function loadStoredAuth() {
    if (authInitialized) return;
    authInitialized = true;
    const saved = storageGet('auth_session', null);
    if (
      saved &&
      typeof saved === 'object' &&
      typeof saved.token === 'string' &&
      saved.token &&
      saved.user &&
      typeof saved.user === 'object' &&
      typeof saved.user.displayName === 'string'
    ) {
      cachedAuthToken = saved.token;
      cachedAuthUser = {
        id: saved.user.id,
        loginId: String(saved.user.loginId || ''),
        displayName: sanitizePlayerName(saved.user.displayName),
        createdAt: saved.user.createdAt || ''
      };
    } else {
      cachedAuthToken = null;
      cachedAuthUser = null;
    }
  }

  function notifyAuthChange() {
    const userCopy = cachedAuthUser ? Object.assign({}, cachedAuthUser) : null;
    for (let i = 0; i < authListeners.length; i++) {
      try {
        authListeners[i](userCopy);
      } catch (_err) {
        // Ignore listener errors
      }
    }
  }

  function setAuthSession(token, user) {
    authInitialized = true;
    if (token && user && typeof user.displayName === 'string') {
      cachedAuthToken = String(token);
      cachedAuthUser = {
        id: user.id,
        loginId: String(user.loginId || ''),
        displayName: sanitizePlayerName(user.displayName),
        createdAt: user.createdAt || ''
      };
      storageSet('auth_session', {
        token: cachedAuthToken,
        user: cachedAuthUser
      });
    } else {
      cachedAuthToken = null;
      cachedAuthUser = null;
      storageRemove('auth_session');
    }
    notifyAuthChange();
  }

  function getAuthToken() {
    loadStoredAuth();
    return cachedAuthToken;
  }

  function getAuthUser() {
    loadStoredAuth();
    return cachedAuthUser ? Object.assign({}, cachedAuthUser) : null;
  }

  function isLoggedIn() {
    loadStoredAuth();
    return Boolean(cachedAuthToken && cachedAuthUser);
  }

  function onAuthChange(listener, invokeImmediately) {
    if (typeof listener !== 'function') return function () {};
    authListeners.push(listener);
    if (invokeImmediately) {
      try {
        listener(getAuthUser());
      } catch (_err) {
        // Ignore
      }
    }
    return function () {
      const idx = authListeners.indexOf(listener);
      if (idx !== -1) authListeners.splice(idx, 1);
    };
  }

  function buildAuthHeaders(baseHeaders) {
    const headers = Object.assign({}, baseHeaders || {});
    const token = getAuthToken();
    if (token) {
      headers.Authorization = 'Bearer ' + token;
    }
    return headers;
  }

  function formatDateTime(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const iso = raw.includes('T') ? raw : raw.replace(' ', 'T') + 'Z';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return raw.slice(0, 16);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${yyyy}/${mm}/${dd} ${hh}:${mi}`;
  }

  function getPlayerName() {
    loadStoredAuth();
    if (cachedAuthUser && cachedAuthUser.displayName) {
      return sanitizePlayerName(cachedAuthUser.displayName);
    }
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

  async function fetchWithTimeout(url, options, timeoutMs) {
    const ms = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : REQUEST_TIMEOUT_MS;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(function () {
          controller.abort();
        }, ms)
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
   * ユーザー認証 API（登録・ログイン・ログアウト・セッション確認・マイスコア取得）
   */
  async function register(payload) {
    const p = payload || {};
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return {
        ok: false,
        error: t('APIサーバーが未設定またはオフラインのため登録できません。', 'API server is unavailable.')
      };
    }

    try {
      const res = await fetchWithTimeout(apiBase + '/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          loginId: String(p.loginId || '').trim(),
          password: String(p.password || ''),
          displayName: typeof p.displayName === 'string' ? p.displayName.trim() : ''
        })
      });
      const data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || !data.ok || !data.token || !data.user) {
        let msg = (data && data.error) || 'HTTP ' + res.status;
        if (data && data.code === 'LOGIN_ID_TAKEN') {
          msg = t('このIDはすでに使用されています。別のIDをお試しください。', 'This login ID is already taken.');
        } else if (res.status === 429) {
          msg = t('リクエストが多すぎます。少し待ってから再度お試しください。', 'Too many requests. Please wait a moment.');
        }
        return { ok: false, error: msg, code: data && data.code };
      }

      setAuthSession(data.token, data.user);
      trackScoreGa('auth_register', { method: 'password' });
      return { ok: true, user: getAuthUser() };
    } catch (err) {
      return {
        ok: false,
        error: t('通信エラーが発生しました。接続を確認してください。', 'Network error occurred.'),
        detail: err && err.message ? err.message : ''
      };
    }
  }

  async function login(payload) {
    const p = payload || {};
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return {
        ok: false,
        error: t('APIサーバーが未設定またはオフラインのためログインできません。', 'API server is unavailable.')
      };
    }

    try {
      const res = await fetchWithTimeout(apiBase + '/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          loginId: String(p.loginId || '').trim(),
          password: String(p.password || '')
        })
      });
      const data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || !data.ok || !data.token || !data.user) {
        let msg = (data && data.error) || 'HTTP ' + res.status;
        if (res.status === 401 || (data && data.code === 'INVALID_CREDENTIALS')) {
          msg = t('IDまたはパスワードが正しくありません。', 'Invalid login ID or password.');
        } else if (res.status === 429) {
          msg = t('ログイン試行が多すぎます。少し待ってから再度お試しください。', 'Too many login attempts. Please wait a moment.');
        }
        return { ok: false, error: msg, code: data && data.code };
      }

      setAuthSession(data.token, data.user);
      trackScoreGa('auth_login', { method: 'password' });
      return { ok: true, user: getAuthUser() };
    } catch (err) {
      return {
        ok: false,
        error: t('通信エラーが発生しました。接続を確認してください。', 'Network error occurred.'),
        detail: err && err.message ? err.message : ''
      };
    }
  }

  async function logout() {
    const token = getAuthToken();
    setAuthSession(null, null);
    if (!token) return { ok: true };

    try {
      const apiBase = await resolveApiBaseUrl();
      if (apiBase) {
        await fetchWithTimeout(apiBase + '/api/auth/logout', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: 'Bearer ' + token
          }
        });
      }
    } catch (_err) {
      // ローカルのセッション破棄は完了しているため無視
    }
    return { ok: true };
  }

  async function refreshAuth() {
    const token = getAuthToken();
    if (!token) return null;
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) return getAuthUser();

    try {
      const res = await fetchWithTimeout(apiBase + '/api/auth/me', {
        method: 'GET',
        headers: buildAuthHeaders({ Accept: 'application/json' }),
        cache: 'no-store'
      });
      if (res.status === 401) {
        setAuthSession(null, null);
        return null;
      }
      if (!res.ok) return getAuthUser();
      const data = await res.json().catch(function () {
        return null;
      });
      if (data && data.ok && data.user) {
        setAuthSession(token, data.user);
        return getAuthUser();
      }
    } catch (_err) {
      // オフライン時は既存キャッシュを維持
    }
    return getAuthUser();
  }

  async function fetchMyScores(options) {
    const opts = options || {};
    const token = getAuthToken();
    if (!token) {
      return { ok: false, code: 'UNAUTHORIZED', error: t('ログインが必要です。', 'Login required.') };
    }
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return { ok: false, error: t('APIサーバーに接続できません。', 'API server is unavailable.') };
    }

    const params = [];
    if (opts.gameId) {
      params.push('gameId=' + encodeURIComponent(normalizeGameId(opts.gameId)));
    }
    if (opts.limit) {
      params.push('limit=' + encodeURIComponent(String(opts.limit)));
    }
    const qs = params.length > 0 ? '?' + params.join('&') : '';

    try {
      const res = await fetchWithTimeout(apiBase + '/api/me/scores' + qs, {
        method: 'GET',
        headers: buildAuthHeaders({ Accept: 'application/json' }),
        cache: 'no-store'
      });
      if (res.status === 401) {
        setAuthSession(null, null);
        return {
          ok: false,
          code: 'UNAUTHORIZED',
          error: t('セッションの有効期限が切れました。再度ログインしてください。', 'Session expired. Please log in again.')
        };
      }
      const data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || !data.ok) {
        return { ok: false, error: (data && data.error) || 'HTTP ' + res.status };
      }
      return {
        ok: true,
        user: data.user,
        bestByGame: Array.isArray(data.bestByGame) ? data.bestByGame : [],
        recent: Array.isArray(data.recent) ? data.recent : []
      };
    } catch (err) {
      return {
        ok: false,
        error: t('マイスコアの取得に失敗しました。', 'Failed to fetch my scores.'),
        detail: err && err.message ? err.message : ''
      };
    }
  }

  async function fetchGeoMemos(options) {
    const opts = options || {};
    const token = getAuthToken();
    if (!token) {
      return { ok: false, code: 'UNAUTHORIZED', error: t('ログインが必要です。', 'Login required.') };
    }
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return { ok: false, error: t('APIサーバーに接続できません。', 'API server is unavailable.') };
    }

    const qs = opts.limit ? '?limit=' + encodeURIComponent(String(opts.limit)) : '';

    try {
      const res = await fetchWithTimeout(
        apiBase + '/api/me/geo-memos' + qs,
        {
          method: 'GET',
          headers: buildAuthHeaders({ Accept: 'application/json' }),
          cache: 'no-store'
        },
        15000
      );
      if (res.status === 401) {
        setAuthSession(null, null);
        return {
          ok: false,
          code: 'UNAUTHORIZED',
          error: t('セッションの有効期限が切れました。再度ログインしてください。', 'Session expired. Please log in again.')
        };
      }
      const data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || !data.ok) {
        return { ok: false, error: (data && data.error) || 'HTTP ' + res.status };
      }
      return {
        ok: true,
        user: data.user,
        memos: Array.isArray(data.memos) ? data.memos : []
      };
    } catch (err) {
      return {
        ok: false,
        error: t('現在地メモの取得に失敗しました。', 'Failed to fetch location memos.'),
        detail: err && err.message ? err.message : ''
      };
    }
  }

  async function createGeoMemo(memo) {
    const token = getAuthToken();
    if (!token) {
      return { ok: false, code: 'UNAUTHORIZED', error: t('ログインが必要です。', 'Login required.') };
    }
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return { ok: false, error: t('APIサーバーに接続できません。', 'API server is unavailable.') };
    }

    const payload = memo && typeof memo === 'object' ? memo : {};

    const images = Array.isArray(payload.images)
      ? payload.images.filter(function (item) {
          return typeof item === 'string' && item.trim().length > 0;
        })
      : [];

    try {
      const res = await fetchWithTimeout(
        apiBase + '/api/me/geo-memos',
        {
          method: 'POST',
          headers: buildAuthHeaders({
            'Content-Type': 'application/json',
            Accept: 'application/json'
          }),
          body: JSON.stringify({
            id: payload.id,
            lat: payload.lat,
            lng: payload.lng,
            accuracy: payload.accuracy,
            text: payload.text,
            placeName: typeof payload.placeName === 'string' ? payload.placeName : '',
            images: images,
            createdAtIso: payload.createdAtIso
          })
        },
        20000
      );
      if (res.status === 401) {
        setAuthSession(null, null);
        return {
          ok: false,
          code: 'UNAUTHORIZED',
          error: t('セッションの有効期限が切れました。再度ログインしてください。', 'Session expired. Please log in again.')
        };
      }
      const data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || !data.ok) {
        return {
          ok: false,
          code: data && data.code ? data.code : '',
          error: (data && data.error) || 'HTTP ' + res.status
        };
      }
      return {
        ok: true,
        memo: data.memo
      };
    } catch (err) {
      return {
        ok: false,
        error: t('現在地メモの保存に失敗しました。', 'Failed to save location memo.'),
        detail: err && err.message ? err.message : ''
      };
    }
  }

  async function deleteGeoMemo(memoId) {
    const token = getAuthToken();
    if (!token) {
      return { ok: false, code: 'UNAUTHORIZED', error: t('ログインが必要です。', 'Login required.') };
    }
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return { ok: false, error: t('APIサーバーに接続できません。', 'API server is unavailable.') };
    }

    const id = String(memoId || '').trim();
    if (!id) {
      return { ok: false, error: t('メモIDが不正です。', 'Invalid memo ID.') };
    }

    try {
      const res = await fetchWithTimeout(apiBase + '/api/me/geo-memos/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: buildAuthHeaders({ Accept: 'application/json' })
      });
      if (res.status === 401) {
        setAuthSession(null, null);
        return {
          ok: false,
          code: 'UNAUTHORIZED',
          error: t('セッションの有効期限が切れました。再度ログインしてください。', 'Session expired. Please log in again.')
        };
      }
      const data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || !data.ok) {
        return {
          ok: false,
          code: data && data.code ? data.code : '',
          error: (data && data.error) || 'HTTP ' + res.status
        };
      }
      return {
        ok: true,
        deleted: true,
        id: data.id || id
      };
    } catch (err) {
      return {
        ok: false,
        error: t('現在地メモの削除に失敗しました。', 'Failed to delete location memo.'),
        detail: err && err.message ? err.message : ''
      };
    }
  }

  async function fetchMdMemo() {
    const token = getAuthToken();
    if (!token) {
      return { ok: false, code: 'UNAUTHORIZED', error: t('ログインが必要です。', 'Login required.') };
    }
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return { ok: false, error: t('APIサーバーに接続できません。', 'API server is unavailable.') };
    }

    try {
      const res = await fetchWithTimeout(
        apiBase + '/api/me/md-memo',
        {
          method: 'GET',
          headers: buildAuthHeaders({ Accept: 'application/json' }),
          cache: 'no-store'
        },
        15000
      );
      if (res.status === 401) {
        setAuthSession(null, null);
        return {
          ok: false,
          code: 'UNAUTHORIZED',
          error: t('セッションの有効期限が切れました。再度ログインしてください。', 'Session expired. Please log in again.')
        };
      }
      const data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || !data.ok) {
        return { ok: false, error: (data && data.error) || 'HTTP ' + res.status };
      }
      return {
        ok: true,
        user: data.user,
        memo: data.memo || { exists: false, content: '', updatedAt: null }
      };
    } catch (err) {
      return {
        ok: false,
        error: t('Markdownメモの取得に失敗しました。', 'Failed to fetch Markdown memo.'),
        detail: err && err.message ? err.message : ''
      };
    }
  }

  async function saveMdMemo(content) {
    const token = getAuthToken();
    if (!token) {
      return { ok: false, code: 'UNAUTHORIZED', error: t('ログインが必要です。', 'Login required.') };
    }
    const apiBase = await resolveApiBaseUrl();
    if (!apiBase) {
      return { ok: false, error: t('APIサーバーに接続できません。', 'API server is unavailable.') };
    }

    try {
      const res = await fetchWithTimeout(
        apiBase + '/api/me/md-memo',
        {
          method: 'PUT',
          headers: buildAuthHeaders({
            'Content-Type': 'application/json',
            Accept: 'application/json'
          }),
          body: JSON.stringify({
            content: typeof content === 'string' ? content : ''
          })
        },
        15000
      );
      if (res.status === 401) {
        setAuthSession(null, null);
        return {
          ok: false,
          code: 'UNAUTHORIZED',
          error: t('セッションの有効期限が切れました。再度ログインしてください。', 'Session expired. Please log in again.')
        };
      }
      const data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || !data.ok) {
        return {
          ok: false,
          code: data && data.code ? data.code : '',
          error: (data && data.error) || 'HTTP ' + res.status
        };
      }
      return {
        ok: true,
        memo: data.memo || { exists: true, content: content, updatedAt: null }
      };
    } catch (err) {
      return {
        ok: false,
        error: t('Markdownメモの保存に失敗しました。', 'Failed to save Markdown memo.'),
        detail: err && err.message ? err.message : ''
      };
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
        headers: buildAuthHeaders({ Accept: 'application/json' }),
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
    const authUser = getAuthUser();
    const playerName = authUser
      ? sanitizePlayerName(authUser.displayName)
      : sanitizePlayerName(p.playerName || getPlayerName());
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
      const postBody = JSON.stringify({
        gameId: id,
        playerName: playerName,
        score: scoreNum,
        order: order,
        meta: meta
      });
      let res = await fetchWithTimeout(apiBase + '/api/scores', {
        method: 'POST',
        headers: buildAuthHeaders({
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }),
        body: postBody
      });

      let data = await res.json().catch(function () {
        return null;
      });

      // セッション期限切れの場合はローカルセッションをクリアしてゲスト投稿として再試行
      if (res.status === 401 && data && data.code === 'SESSION_EXPIRED') {
        setAuthSession(null, null);
        res = await fetchWithTimeout(apiBase + '/api/scores', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: postBody
        });
        data = await res.json().catch(function () {
          return null;
        });
      }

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
      '.sapi-row.is-me { border-color: rgba(56,189,248,0.75); box-shadow: inset 0 0 0 1px rgba(56,189,248,0.28); }',
      '.sapi-rank { font-weight: 800; color: #fde68a; text-align: center; }',
      '.sapi-name-wrap { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; }',
      '.sapi-name { font-weight: 700; color: #f8fafc; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
      '.sapi-badge {',
      '  display: inline-block; padding: 1px 5px; border-radius: 999px; font-size: 10px; font-weight: 800;',
      '  line-height: 1.3; white-space: nowrap;',
      '}',
      '.sapi-badge.verified { background: rgba(16,185,129,0.18); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.4); }',
      '.sapi-badge.me { background: rgba(56,189,248,0.2); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.5); }',
      '.sapi-meta { font-size: 11px; color: #94a3b8; display: block; margin-top: 2px; }',
      '.sapi-score { font-weight: 800; color: #38bdf8; font-variant-numeric: tabular-nums; white-space: nowrap; }',
      '.sapi-empty { text-align: center; padding: 20px 8px; color: #94a3b8; font-size: 13px; }',
      '.sapi-account-bar {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;',
      '  padding: 8px 10px; margin-bottom: 12px; border-radius: 10px;',
      '  background: rgba(30,41,59,0.85); border: 1px solid rgba(148,163,184,0.22); font-size: 12px;',
      '}',
      '.sapi-account-info { display: flex; align-items: center; gap: 6px; color: #e2e8f0; font-weight: 700; min-width: 0; }',
      '.sapi-account-id { color: #94a3b8; font-weight: 500; font-size: 11px; }',
      '.sapi-account-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }',
      '.sapi-mini-btn {',
      '  padding: 5px 10px; border-radius: 7px; border: 1px solid rgba(148,163,184,0.35);',
      '  background: rgba(15,23,42,0.85); color: #e2e8f0; font-size: 11px; font-weight: 700;',
      '  cursor: pointer; white-space: nowrap;',
      '}',
      '.sapi-mini-btn.primary { border-color: rgba(56,189,248,0.55); background: rgba(2,132,199,0.28); color: #bae6fd; }',
      '.sapi-mini-btn.danger { border-color: rgba(248,113,113,0.45); color: #fca5a5; }',
      '.sapi-locked-name {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
      '  padding: 8px 11px; margin-bottom: 14px; border-radius: 8px;',
      '  background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.32);',
      '  color: #a7f3d0; font-size: 12px; font-weight: 600;',
      '}',
      '.sapi-tabs { display: flex; gap: 6px; margin-bottom: 14px; }',
      '.sapi-tab {',
      '  flex: 1; padding: 8px 10px; border-radius: 9px; border: 1px solid rgba(148,163,184,0.28);',
      '  background: rgba(30,41,59,0.7); color: #cbd5e1; font-size: 13px; font-weight: 700; cursor: pointer;',
      '}',
      '.sapi-tab.active { background: rgba(2,132,199,0.3); border-color: rgba(56,189,248,0.65); color: #f0f9ff; }',
      '.sapi-form { display: flex; flex-direction: column; gap: 10px; }',
      '.sapi-field { display: flex; flex-direction: column; gap: 4px; }',
      '.sapi-label { font-size: 12px; font-weight: 700; color: #cbd5e1; }',
      '.sapi-hint { font-size: 11px; color: #94a3b8; line-height: 1.45; margin: 2px 0 0; }',
      '.sapi-error {',
      '  padding: 8px 10px; border-radius: 8px; background: rgba(239,68,68,0.14);',
      '  border: 1px solid rgba(248,113,113,0.45); color: #fecaca; font-size: 12px;',
      '}',
      '.sapi-submit-btn {',
      '  padding: 10px 14px; border-radius: 9px; border: none; background: #0284c7; color: #fff;',
      '  font-size: 13px; font-weight: 800; cursor: pointer; margin-top: 4px;',
      '}',
      '.sapi-submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }',
      '.sapi-my-row {',
      '  display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px;',
      '  padding: 9px 11px; border-radius: 10px; background: rgba(30,41,59,0.75);',
      '  border: 1px solid rgba(148,163,184,0.18); font-size: 13px;',
      '}',
      '.sapi-my-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }'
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
        (rank === 1 ? ' top1' : rank === 2 ? ' top2' : rank === 3 ? ' top3' : '') +
        (row.isMe ? ' is-me' : '');

      const rankEl = document.createElement('span');
      rankEl.className = 'sapi-rank';
      rankEl.textContent = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

      const infoEl = document.createElement('div');
      const nameWrap = document.createElement('div');
      nameWrap.className = 'sapi-name-wrap';

      const nameEl = document.createElement('span');
      nameEl.className = 'sapi-name';
      nameEl.textContent = sanitizePlayerName(row.playerName);
      nameWrap.appendChild(nameEl);

      if (row.isRegistered) {
        const verifiedBadge = document.createElement('span');
        verifiedBadge.className = 'sapi-badge verified';
        verifiedBadge.textContent = '✓';
        verifiedBadge.title = t('登録ユーザー', 'Registered user');
        nameWrap.appendChild(verifiedBadge);
      }

      if (row.isMe) {
        const meBadge = document.createElement('span');
        meBadge.className = 'sapi-badge me';
        meBadge.textContent = 'YOU';
        nameWrap.appendChild(meBadge);
      }

      infoEl.appendChild(nameWrap);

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

    const accountBar = document.createElement('div');
    accountBar.className = 'sapi-account-bar';
    const currentUser = getAuthUser();

    if (currentUser) {
      const accInfo = document.createElement('div');
      accInfo.className = 'sapi-account-info';
      const accName = document.createElement('span');
      accName.textContent = `👤 ${currentUser.displayName}`;
      const accId = document.createElement('span');
      accId.className = 'sapi-account-id';
      accId.textContent = `@${currentUser.loginId}`;
      accInfo.appendChild(accName);
      accInfo.appendChild(accId);

      const accActions = document.createElement('div');
      accActions.className = 'sapi-account-actions';

      const myBtn = document.createElement('button');
      myBtn.type = 'button';
      myBtn.className = 'sapi-mini-btn primary';
      myBtn.textContent = t('📊 マイスコア', '📊 My Scores');
      myBtn.addEventListener('click', function () {
        openMyScoresModal({
          onBackToRanking: function () {
            openRankingModal(id, opts);
          }
        });
      });

      const outBtn = document.createElement('button');
      outBtn.type = 'button';
      outBtn.className = 'sapi-mini-btn danger';
      outBtn.textContent = t('ログアウト', 'Logout');
      outBtn.addEventListener('click', async function () {
        await logout();
        openRankingModal(id, opts);
      });

      accActions.appendChild(myBtn);
      accActions.appendChild(outBtn);
      accountBar.appendChild(accInfo);
      accountBar.appendChild(accActions);
      modal.appendChild(accountBar);

      const lockedRow = document.createElement('div');
      lockedRow.className = 'sapi-locked-name';
      const lockedText = document.createElement('span');
      lockedText.textContent = t(
        `🔒 ランキング投稿名は「${currentUser.displayName}」で固定されています`,
        `🔒 Ranking name locked to "${currentUser.displayName}"`
      );
      lockedRow.appendChild(lockedText);
      modal.appendChild(lockedRow);
    } else {
      const accInfo = document.createElement('div');
      accInfo.className = 'sapi-account-info';
      accInfo.textContent = t('👤 ゲスト参加中', '👤 Playing as Guest');

      const accActions = document.createElement('div');
      accActions.className = 'sapi-account-actions';
      const loginBtn = document.createElement('button');
      loginBtn.type = 'button';
      loginBtn.className = 'sapi-mini-btn primary';
      loginBtn.textContent = t('🔑 ログイン / 登録', '🔑 Login / Sign Up');
      loginBtn.addEventListener('click', function () {
        openAuthModal('login', {
          onSuccess: function () {
            openRankingModal(id, opts);
          }
        });
      });
      accActions.appendChild(loginBtn);
      accountBar.appendChild(accInfo);
      accountBar.appendChild(accActions);
      modal.appendChild(accountBar);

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
    }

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

  /**
   * 認証モーダル（ログイン / 新規登録）
   */
  function openAuthModal(initialMode, options) {
    if (typeof document === 'undefined' || !document.body) return;
    injectStyles();
    closeRankingModal();

    const opts = options || {};
    let mode = initialMode === 'register' ? 'register' : 'login';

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
    h2.textContent = t('🔑 アカウント', '🔑 Account');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sapi-close-btn';
    closeBtn.textContent = t('閉じる', 'Close');
    closeBtn.addEventListener('click', closeRankingModal);

    head.appendChild(h2);
    head.appendChild(closeBtn);
    modal.appendChild(head);

    const tabs = document.createElement('div');
    tabs.className = 'sapi-tabs';
    const loginTab = document.createElement('button');
    loginTab.type = 'button';
    loginTab.className = 'sapi-tab';
    loginTab.textContent = t('ログイン', 'Login');

    const regTab = document.createElement('button');
    regTab.type = 'button';
    regTab.className = 'sapi-tab';
    regTab.textContent = t('新規登録', 'Sign Up');

    tabs.appendChild(loginTab);
    tabs.appendChild(regTab);
    modal.appendChild(tabs);

    const formHost = document.createElement('div');
    modal.appendChild(formHost);

    function renderForm() {
      formHost.textContent = '';
      loginTab.className = 'sapi-tab' + (mode === 'login' ? ' active' : '');
      regTab.className = 'sapi-tab' + (mode === 'register' ? ' active' : '');

      const form = document.createElement('form');
      form.className = 'sapi-form';

      const errBox = document.createElement('div');
      errBox.className = 'sapi-error';
      errBox.hidden = true;
      form.appendChild(errBox);

      // Login ID
      const idField = document.createElement('div');
      idField.className = 'sapi-field';
      const idLabel = document.createElement('label');
      idLabel.className = 'sapi-label';
      idLabel.textContent = t('ユーザーID（半角英数字・_・- / 3〜24文字）', 'User ID (a-z, 0-9, _, - / 3-24 chars)');
      const idInput = document.createElement('input');
      idInput.type = 'text';
      idInput.className = 'sapi-name-input';
      idInput.required = true;
      idInput.minLength = 3;
      idInput.maxLength = 24;
      idInput.autocomplete = 'username';
      idInput.placeholder = 'player_01';
      idField.appendChild(idLabel);
      idField.appendChild(idInput);
      form.appendChild(idField);

      // Display Name (register only)
      let displayInput = null;
      if (mode === 'register') {
        const dnField = document.createElement('div');
        dnField.className = 'sapi-field';
        const dnLabel = document.createElement('label');
        dnLabel.className = 'sapi-label';
        dnLabel.textContent = t('ランキング表示名（任意・最大16文字）', 'Display Name for Ranking (optional, max 16 chars)');
        displayInput = document.createElement('input');
        displayInput.type = 'text';
        displayInput.className = 'sapi-name-input';
        displayInput.maxLength = MAX_PLAYER_NAME_LEN;
        displayInput.placeholder = t('未入力の場合はユーザーIDを使用', 'Defaults to User ID if empty');
        dnField.appendChild(dnLabel);
        dnField.appendChild(displayInput);
        form.appendChild(dnField);
      }

      // Password
      const pwField = document.createElement('div');
      pwField.className = 'sapi-field';
      const pwLabel = document.createElement('label');
      pwLabel.className = 'sapi-label';
      pwLabel.textContent =
        mode === 'register'
          ? t('パスワード（8文字以上）', 'Password (8+ characters)')
          : t('パスワード', 'Password');
      const pwInput = document.createElement('input');
      pwInput.type = 'password';
      pwInput.className = 'sapi-name-input';
      pwInput.required = true;
      pwInput.minLength = mode === 'register' ? 8 : 1;
      pwInput.maxLength = 128;
      pwInput.autocomplete = mode === 'register' ? 'new-password' : 'current-password';
      pwField.appendChild(pwLabel);
      pwField.appendChild(pwInput);
      form.appendChild(pwField);

      // Password Confirm (register only)
      let pwConfirmInput = null;
      if (mode === 'register') {
        const pwcField = document.createElement('div');
        pwcField.className = 'sapi-field';
        const pwcLabel = document.createElement('label');
        pwcLabel.className = 'sapi-label';
        pwcLabel.textContent = t('パスワード（確認）', 'Confirm Password');
        pwConfirmInput = document.createElement('input');
        pwConfirmInput.type = 'password';
        pwConfirmInput.className = 'sapi-name-input';
        pwConfirmInput.required = true;
        pwConfirmInput.minLength = 8;
        pwConfirmInput.maxLength = 128;
        pwConfirmInput.autocomplete = 'new-password';
        pwcField.appendChild(pwcLabel);
        pwcField.appendChild(pwConfirmInput);
        form.appendChild(pwcField);

        const hint = document.createElement('p');
        hint.className = 'sapi-hint';
        hint.textContent = t(
          '※ パスワードはソルト付きハッシュとして安全に保存されます。メール登録不要の簡易アカウントのため、パスワードを忘れると復旧できません。',
          '* Passwords are stored securely as salted hashes. Since no email is collected, forgotten passwords cannot be recovered.'
        );
        form.appendChild(hint);
      }

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'sapi-submit-btn';
      submitBtn.textContent =
        mode === 'register' ? t('アカウントを作成してログイン', 'Create Account') : t('ログイン', 'Login');
      form.appendChild(submitBtn);

      form.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        errBox.hidden = true;
        errBox.textContent = '';

        const loginIdVal = idInput.value.trim().toLowerCase();
        const passwordVal = pwInput.value;

        if (!/^[a-z0-9_-]{3,24}$/.test(loginIdVal)) {
          errBox.textContent = t(
            'ユーザーIDは半角英数字・_・- の3〜24文字で入力してください。',
            'User ID must be 3-24 characters (a-z, 0-9, _, -).'
          );
          errBox.hidden = false;
          return;
        }

        if (mode === 'register') {
          if (passwordVal.length < 8) {
            errBox.textContent = t('パスワードは8文字以上で入力してください。', 'Password must be at least 8 characters.');
            errBox.hidden = false;
            return;
          }
          if (pwConfirmInput && passwordVal !== pwConfirmInput.value) {
            errBox.textContent = t('確認用パスワードが一致しません。', 'Passwords do not match.');
            errBox.hidden = false;
            return;
          }
        }

        submitBtn.disabled = true;
        const origLabel = submitBtn.textContent;
        submitBtn.textContent = t('処理中...', 'Please wait...');

        const result =
          mode === 'register'
            ? await register({
                loginId: loginIdVal,
                password: passwordVal,
                displayName: displayInput ? displayInput.value.trim() : ''
              })
            : await login({
                loginId: loginIdVal,
                password: passwordVal
              });

        submitBtn.disabled = false;
        submitBtn.textContent = origLabel;

        if (!result.ok) {
          errBox.textContent = result.error || t('エラーが発生しました。', 'An error occurred.');
          errBox.hidden = false;
          return;
        }

        closeRankingModal();
        if (typeof opts.onSuccess === 'function') {
          opts.onSuccess(result.user);
        }
      });

      formHost.appendChild(form);
    }

    loginTab.addEventListener('click', function () {
      mode = 'login';
      renderForm();
    });
    regTab.addEventListener('click', function () {
      mode = 'register';
      renderForm();
    });

    renderForm();
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    modalEl = backdrop;
  }

  /**
   * マイスコア一覧モーダル（ゲーム別ベスト＆最近の投稿履歴）
   */
  async function openMyScoresModal(options) {
    if (typeof document === 'undefined' || !document.body) return;
    const opts = options || {};

    if (!isLoggedIn()) {
      openAuthModal('login', {
        onSuccess: function () {
          openMyScoresModal(opts);
        }
      });
      return;
    }

    injectStyles();
    closeRankingModal();

    const user = getAuthUser();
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
    h2.textContent = t('📊 マイスコア一覧', '📊 My Scores');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sapi-close-btn';
    closeBtn.textContent = t('閉じる', 'Close');
    closeBtn.addEventListener('click', closeRankingModal);

    head.appendChild(h2);
    head.appendChild(closeBtn);
    modal.appendChild(head);

    const accBar = document.createElement('div');
    accBar.className = 'sapi-account-bar';

    const accInfo = document.createElement('div');
    accInfo.className = 'sapi-account-info';
    const nameSpan = document.createElement('span');
    nameSpan.textContent = `👤 ${user.displayName}`;
    const idSpan = document.createElement('span');
    idSpan.className = 'sapi-account-id';
    idSpan.textContent = `@${user.loginId}`;
    accInfo.appendChild(nameSpan);
    accInfo.appendChild(idSpan);

    const accActions = document.createElement('div');
    accActions.className = 'sapi-account-actions';

    if (typeof opts.onBackToRanking === 'function') {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'sapi-mini-btn';
      backBtn.textContent = t('← ランキング', '← Ranking');
      backBtn.addEventListener('click', function () {
        opts.onBackToRanking();
      });
      accActions.appendChild(backBtn);
    }

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'sapi-mini-btn danger';
    logoutBtn.textContent = t('ログアウト', 'Logout');
    logoutBtn.addEventListener('click', async function () {
      await logout();
      closeRankingModal();
    });
    accActions.appendChild(logoutBtn);

    accBar.appendChild(accInfo);
    accBar.appendChild(accActions);
    modal.appendChild(accBar);

    const tabs = document.createElement('div');
    tabs.className = 'sapi-tabs';
    const bestTab = document.createElement('button');
    bestTab.type = 'button';
    bestTab.className = 'sapi-tab active';
    bestTab.textContent = t('🏆 ゲーム別ベスト', '🏆 Best by Game');
    const recentTab = document.createElement('button');
    recentTab.type = 'button';
    recentTab.className = 'sapi-tab';
    recentTab.textContent = t('🕒 最近の記録', '🕒 Recent History');
    tabs.appendChild(bestTab);
    tabs.appendChild(recentTab);
    modal.appendChild(tabs);

    const contentHost = document.createElement('div');
    const loading = document.createElement('p');
    loading.className = 'sapi-empty';
    loading.textContent = t('マイスコアを取得中...', 'Loading your scores...');
    contentHost.appendChild(loading);
    modal.appendChild(contentHost);

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    modalEl = backdrop;

    const result = await fetchMyScores({ limit: 50 });
    if (!result.ok) {
      contentHost.textContent = '';
      const errP = document.createElement('p');
      errP.className = 'sapi-error';
      errP.textContent = result.error || t('取得に失敗しました。', 'Failed to load.');
      contentHost.appendChild(errP);
      return;
    }

    let activeTab = 'best';

    function renderTab() {
      contentHost.textContent = '';
      bestTab.className = 'sapi-tab' + (activeTab === 'best' ? ' active' : '');
      recentTab.className = 'sapi-tab' + (activeTab === 'recent' ? ' active' : '');

      if (activeTab === 'best') {
        if (!result.bestByGame.length) {
          const empty = document.createElement('p');
          empty.className = 'sapi-empty';
          empty.textContent = t(
            'まだログイン状態で登録されたスコアがありません。ゲームをプレイして記録を残しましょう！',
            'No linked scores yet. Play a game while logged in to record your scores!'
          );
          contentHost.appendChild(empty);
          return;
        }
        const ul = document.createElement('ul');
        ul.className = 'sapi-list';
        for (let i = 0; i < result.bestByGame.length; i++) {
          const item = result.bestByGame[i];
          const gInfo = getGameInfo(item.gameId);
          const li = document.createElement('li');
          li.className = 'sapi-my-row';

          const left = document.createElement('div');
          const title = document.createElement('div');
          title.className = 'sapi-name';
          title.textContent = isEn() ? gInfo.labelEn : gInfo.labelJa;
          const sub = document.createElement('span');
          sub.className = 'sapi-meta';
          sub.textContent = t(
            `${item.playCount}回記録 · 最終 ${formatDateTime(item.latestAt)}`,
            `${item.playCount} plays · Last ${formatDateTime(item.latestAt)}`
          );
          left.appendChild(title);
          left.appendChild(sub);

          const right = document.createElement('div');
          right.className = 'sapi-my-right';
          const scoreEl = document.createElement('span');
          scoreEl.className = 'sapi-score';
          scoreEl.textContent = formatScore(item.gameId, item.bestScore);
          const rankBtn = document.createElement('button');
          rankBtn.type = 'button';
          rankBtn.className = 'sapi-mini-btn';
          rankBtn.textContent = t('🏆 ランキング', '🏆 Ranking');
          rankBtn.addEventListener('click', function () {
            openRankingModal(item.gameId);
          });
          right.appendChild(scoreEl);
          right.appendChild(rankBtn);

          li.appendChild(left);
          li.appendChild(right);
          ul.appendChild(li);
        }
        contentHost.appendChild(ul);
      } else {
        if (!result.recent.length) {
          const empty = document.createElement('p');
          empty.className = 'sapi-empty';
          empty.textContent = t('最近の記録がありません。', 'No recent scores yet.');
          contentHost.appendChild(empty);
          return;
        }
        const ul = document.createElement('ul');
        ul.className = 'sapi-list';
        for (let i = 0; i < result.recent.length; i++) {
          const row = result.recent[i];
          const gInfo = getGameInfo(row.gameId);
          const li = document.createElement('li');
          li.className = 'sapi-my-row';

          const left = document.createElement('div');
          const title = document.createElement('div');
          title.className = 'sapi-name';
          title.textContent = isEn() ? gInfo.labelEn : gInfo.labelJa;
          const metaParts = [];
          const mSummary = formatMetaSummary(row.meta);
          if (mSummary) metaParts.push(mSummary);
          const dt = formatDateTime(row.createdAt);
          if (dt) metaParts.push(dt);
          if (metaParts.length > 0) {
            const sub = document.createElement('span');
            sub.className = 'sapi-meta';
            sub.textContent = metaParts.join(' · ');
            left.appendChild(title);
            left.appendChild(sub);
          } else {
            left.appendChild(title);
          }

          const right = document.createElement('div');
          right.className = 'sapi-my-right';
          const scoreEl = document.createElement('span');
          scoreEl.className = 'sapi-score';
          scoreEl.textContent = formatScore(row.gameId, row.score);
          right.appendChild(scoreEl);

          li.appendChild(left);
          li.appendChild(right);
          ul.appendChild(li);
        }
        contentHost.appendChild(ul);
      }
    }

    bestTab.addEventListener('click', function () {
      activeTab = 'best';
      renderTab();
    });
    recentTab.addEventListener('click', function () {
      activeTab = 'recent';
      renderTab();
    });

    renderTab();
  }

  autoMountOnGamePage();

  // 保存済みトークンがあればバックグラウンドでセッション有効性を確認
  if (getAuthToken()) {
    refreshAuth();
  }

  global.ScoreAPI = {
    __isCanonical: true,
    GAME_META: GAME_META,
    configure: configure,
    resolveApiBaseUrl: resolveApiBaseUrl,
    getPlayerName: getPlayerName,
    setPlayerName: setPlayerName,
    getAuthUser: getAuthUser,
    isLoggedIn: isLoggedIn,
    onAuthChange: onAuthChange,
    register: register,
    login: login,
    logout: logout,
    refreshAuth: refreshAuth,
    fetchMyScores: fetchMyScores,
    fetchGeoMemos: fetchGeoMemos,
    createGeoMemo: createGeoMemo,
    deleteGeoMemo: deleteGeoMemo,
    fetchMdMemo: fetchMdMemo,
    saveMdMemo: saveMdMemo,
    getLocalBest: getLocalBest,
    getLocalScores: getLocalScores,
    formatScore: formatScore,
    fetchRanking: fetchRanking,
    submitScore: submitScore,
    recordAndNotify: recordAndNotify,
    renderRankingList: renderRankingList,
    openRankingModal: openRankingModal,
    openAuthModal: openAuthModal,
    openMyScoresModal: openMyScoresModal,
    closeRankingModal: closeRankingModal,
    mountRankingButton: mountRankingButton
  };
})(window);
