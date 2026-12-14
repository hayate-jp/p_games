/**
 * Google Analytics 4 (GA4) 共通ローダー ＆ イベント計測モジュール (ga-tracker.js)
 *
 * - front/config.ini から測定IDを非同期読込し、gtag.js を一度だけ動的注入する。
 * - file:// 直開き・config.ini 未配置・通信エラー・広告ブロッカー環境でも例外を外へ漏らさず
 *   Dry-Run ログへフォールバックしてゲーム進行を一切妨げない。
 * - 初期化完了前のイベントキューイングと、game_name / language パラメータの一貫した正規化を提供する。
 */
(function (global) {
  'use strict';

  if (global.GaTracker && global.GaTracker.__isCanonical) {
    global.GA4 = global.GaTracker;
    return;
  }

  const PLACEHOLDER_ID = 'G-XXXXXXXXXX';
  const MAX_QUEUE_SIZE = 100;
  const SCRIPT_SRC =
    typeof document !== 'undefined' && document.currentScript
      ? document.currentScript.src
      : '';

  global.dataLayer = global.dataLayer || [];
  if (typeof global.gtag !== 'function') {
    global.gtag = function gtag() {
      global.dataLayer.push(arguments);
    };
  }

  let initPromise = null;
  let isInitialized = false;
  let isConfigured = false;
  let currentMeasurementId = null;
  let defaultEventParams = {};
  const eventQueue = [];

  /**
   * 現在の言語コードを動的に取得する
   */
  function detectCurrentLanguage() {
    try {
      if (global.I18N && typeof global.I18N.getLang === 'function') {
        const i18nLang = global.I18N.getLang();
        if (i18nLang) return i18nLang;
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        const htmlLang =
          document.documentElement.getAttribute('data-lang') ||
          document.documentElement.lang;
        if (htmlLang) return String(htmlLang).trim().toLowerCase();
      }
    } catch (_err) {
      // Ignore DOM access errors
    }
    return 'ja';
  }

  /**
   * イベントパラメータのスキーマ表記揺れ（game_title -> game_name 等）を正規化する
   */
  function normalizeParams(rawParams) {
    const src = Object.assign({}, defaultEventParams, rawParams || {});
    const normalized = {};

    if (src.game_name) {
      normalized.game_name = String(src.game_name);
    } else if (src.game_title) {
      normalized.game_name = String(src.game_title);
    }

    const keys = Object.keys(src);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k === 'game_title') continue;
      if (src[k] !== undefined) {
        normalized[k] = src[k];
      }
    }

    if (!normalized.language) {
      normalized.language = detectCurrentLanguage();
    }

    return normalized;
  }

  /**
   * 読み込む config.ini の候補パス一覧を構築する
   */
  function resolveConfigPaths(opts) {
    const candidates = [];
    const custom = (opts && (opts.configPaths || opts.configPath)) || null;

    if (Array.isArray(custom)) {
      for (let i = 0; i < custom.length; i++) {
        if (typeof custom[i] === 'string' && custom[i].trim()) {
          candidates.push(custom[i].trim());
        }
      }
    } else if (typeof custom === 'string' && custom.trim()) {
      candidates.push(custom.trim());
    }

    if (SCRIPT_SRC) {
      try {
        candidates.push(new URL('./config.ini', SCRIPT_SRC).href);
      } catch (_err) {
        // Ignore URL resolution failure
      }
    }

    candidates.push('../config.ini', './config.ini');
    return Array.from(new Set(candidates));
  }

  /**
   * INI 形式テキストをパースしてセクション別オブジェクトに変換する
   */
  function parseIni(iniText) {
    const result = { _global: {} };
    let currentSection = '_global';
    const lines = String(iniText || '').split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].replace(/^\uFEFF/, '').trim();
      if (!line || line.startsWith(';') || line.startsWith('#')) {
        continue;
      }

      const sectionMatch = line.match(/^\[([^\]]+)\]$/);
      if (sectionMatch) {
        currentSection = sectionMatch[1].trim().toLowerCase();
        if (!result[currentSection]) {
          result[currentSection] = {};
        }
        continue;
      }

      const eqIndex = line.indexOf('=');
      if (eqIndex === -1) continue;

      const key = line.slice(0, eqIndex).trim().toLowerCase();
      let val = line.slice(eqIndex + 1).trim();

      if (
        (val.startsWith('"') && val.indexOf('"', 1) !== -1) ||
        (val.startsWith("'") && val.indexOf("'", 1) !== -1)
      ) {
        const quote = val[0];
        val = val.slice(1, val.indexOf(quote, 1)).trim();
      } else {
        val = val.split(/[;#]/)[0].trim();
      }

      result[currentSection][key] = val;
    }

    return result;
  }

  /**
   * パース済み INI オブジェクトから GA4 測定IDを抽出する
   */
  function extractMeasurementId(parsedIni) {
    const candidateSections = ['analytics', 'ga4', 'google_analytics', '_global'];
    const candidateKeys = [
      'ga4_measurement_id',
      'measurement_id',
      'ga4_id',
      'ga_id',
      'tracking_id',
      'id'
    ];

    for (let s = 0; s < candidateSections.length; s++) {
      const entries = parsedIni[candidateSections[s]];
      if (!entries) continue;
      for (let k = 0; k < candidateKeys.length; k++) {
        const val = entries[candidateKeys[k]];
        if (val) return val;
      }
    }

    return '';
  }

  /**
   * 有効な GA4 測定IDかを判定する
   */
  function isValidMeasurementId(id) {
    if (!id) return false;
    const normalized = String(id).trim();
    if (normalized.toUpperCase() === PLACEHOLDER_ID) return false;
    return /^G-[A-Z0-9]{4,}$/i.test(normalized);
  }

  /**
   * 候補パスから config.ini を取得して測定IDを返す
   */
  async function fetchMeasurementId(paths) {
    if (global.location && global.location.protocol === 'file:') {
      return null;
    }
    if (typeof global.fetch !== 'function') {
      return null;
    }

    for (let i = 0; i < paths.length; i++) {
      try {
        const res = await global.fetch(paths[i], { cache: 'no-store' });
        if (!res || !res.ok) continue;
        const text = await res.text();
        const parsed = parseIni(text);
        const extracted = extractMeasurementId(parsed);
        if (isValidMeasurementId(extracted)) {
          return extracted.trim();
        }
        return null;
      } catch (_err) {
        // 未配置パス・オフライン・ブロッカー時は次の候補または null フォールバック
      }
    }
    return null;
  }

  /**
   * gtag.js を一度だけ head に注入する
   */
  function injectGtagScript(measurementId) {
    if (typeof document === 'undefined' || !document.head) return;
    const src =
      'https://www.googletagmanager.com/gtag/js?id=' +
      encodeURIComponent(measurementId);
    if (document.querySelector('script[src="' + src + '"]')) return;

    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    script.onerror = function () {
      // 広告ブロッカー・オフライン時のロード失敗を安全に無視
    };
    document.head.appendChild(script);
  }

  /**
   * イベントを実際に送信（未設定時は Dry-Run デバッグ出力）
   */
  function dispatchEvent(eventName, params) {
    try {
      if (isConfigured && typeof global.gtag === 'function') {
        global.gtag('event', eventName, params);
      } else if (typeof console !== 'undefined' && typeof console.debug === 'function') {
        console.debug('[GaTracker Dry-Run]', eventName, params);
      }
    } catch (err) {
      if (typeof console !== 'undefined' && typeof console.debug === 'function') {
        console.debug('[GaTracker skipped]', eventName, err);
      }
    }
  }

  /**
   * 初期化完了前に溜まったイベントキューを送信する
   */
  function flushEventQueue() {
    while (eventQueue.length > 0) {
      const item = eventQueue.shift();
      dispatchEvent(item.eventName, normalizeParams(item.params));
    }
  }

  /**
   * 共通デフォルトパラメータを追加・更新する
   */
  function setDefaultParams(params) {
    if (!params || typeof params !== 'object') return;
    const next = Object.assign({}, defaultEventParams, params);
    if (next.game_title && !next.game_name) {
      next.game_name = next.game_title;
    }
    delete next.game_title;
    defaultEventParams = next;
  }

  /**
   * GA4 を初期化する（複数回呼ばれてもパラメータ統合の上、ネットワーク初期化は1回のみ実行）
   * @param {Object} [options]
   * @param {string} [options.gameName] 正規化ゲーム識別子
   * @param {string|string[]} [options.configPath] config.ini のパス
   * @param {string[]} [options.configPaths] config.ini の候補パス配列
   * @param {Object} [options.config] gtag('config', id, ...) に渡す追加パラメータ
   * @param {Object} [options.defaultParams] 全イベントに自動付与する共通パラメータ
   * @returns {Promise<string|null>}
   */
  function init(options) {
    const opts = options || {};
    if (opts.gameName) {
      setDefaultParams({ game_name: opts.gameName });
    }
    if (opts.defaultParams) {
      setDefaultParams(opts.defaultParams);
    }

    if (initPromise) {
      return initPromise;
    }

    const configParams = Object.assign({ anonymize_ip: true }, opts.config || {});
    const paths = resolveConfigPaths(opts);

    initPromise = (async function () {
      try {
        const id = await fetchMeasurementId(paths);
        if (id) {
          currentMeasurementId = id;
          isConfigured = true;
          injectGtagScript(id);
          global.gtag('js', new Date());
          global.gtag('config', id, configParams);
        }
      } catch (_err) {
        currentMeasurementId = null;
        isConfigured = false;
      } finally {
        isInitialized = true;
        flushEventQueue();
      }
      return currentMeasurementId;
    })();

    return initPromise;
  }

  /**
   * GA4 カスタムイベントを安全に送信する
   * @param {string} eventName イベント名
   * @param {Object} [params] イベントパラメータ
   */
  function track(eventName, params) {
    if (!eventName || typeof eventName !== 'string') return;
    try {
      const cleanName = eventName.trim();
      if (!cleanName) return;

      if (!isInitialized) {
        if (eventQueue.length < MAX_QUEUE_SIZE) {
          eventQueue.push({
            eventName: cleanName,
            params: Object.assign({}, params || {})
          });
        }
        return;
      }
      dispatchEvent(cleanName, normalizeParams(params));
    } catch (err) {
      if (typeof console !== 'undefined' && typeof console.debug === 'function') {
        console.debug('[GaTracker skipped]', eventName, err);
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      if (!initPromise) {
        init();
      }
    });
  }

  const trackerApi = {
    __isCanonical: true,
    init: init,
    track: track,
    trackEvent: track,
    setDefaultParams: setDefaultParams,
    parseIni: parseIni,
    getMeasurementId: function () {
      return currentMeasurementId;
    },
    isReady: function () {
      return isInitialized && isConfigured;
    }
  };

  global.GaTracker = trackerApi;
  global.GA4 = trackerApi;
})(window);
