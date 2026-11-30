/**
 * Browser Game Collection — 共通グローバル対応（日英自動判定 ＆ 任意切替）モジュール
 *
 * 判定優先順位:
 *   1. URLクエリ (?lang=ja / ?lang=en)
 *   2. ユーザーの手動選択 (localStorage: pgames_lang_v1)
 *   3. 初回即時判定: タイムゾーン (Asia/Tokyo) または ブラウザ言語 (ja) → 日本語、それ以外 → 英語
 *   4. 初回非同期補正: 公開GeoIP (get.geojs.io) でアクセス元の国コードを確認（JP → ja / 非JP → en）
 *      ※ ユーザーが手動選択済みの場合は自動補正で上書きしない。オフライン・失敗時は3の結果を維持。
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'pgames_lang_v1';
  const STORAGE_SOURCE_KEY = 'pgames_lang_source_v1';
  const SESSION_GEO_KEY = 'pgames_geo_country_v1';
  const GEO_ENDPOINT = 'https://get.geojs.io/v1/ip/country.json';

  const listeners = new Set();
  const mountedToggles = [];
  let currentLang = 'ja';
  let currentSource = 'tz_locale';
  let initialized = false;
  let geoCheckStarted = false;
  let stylesInjected = false;

  function normalizeLang(val) {
    if (!val) return null;
    const s = String(val).trim().toLowerCase();
    if (s === 'ja' || s === 'jp' || s.startsWith('ja-')) return 'ja';
    if (s === 'en' || s.startsWith('en-')) return 'en';
    return null;
  }

  function readQueryLang() {
    try {
      const search = (global.location && global.location.search) || '';
      if (!search) return null;
      if (typeof URLSearchParams === 'function') {
        const params = new URLSearchParams(search);
        return normalizeLang(params.get('lang'));
      }
      const m = search.match(/[?&]lang=([^&]+)/i);
      return m ? normalizeLang(decodeURIComponent(m[1])) : null;
    } catch (_) {
      return null;
    }
  }

  function readStoredLang() {
    try {
      const saved = normalizeLang(localStorage.getItem(STORAGE_KEY));
      const src = localStorage.getItem(STORAGE_SOURCE_KEY) || 'manual';
      if (saved) return { lang: saved, source: src };
    } catch (_) {}
    return null;
  }

  function saveStoredLang(lang, source) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      localStorage.setItem(STORAGE_SOURCE_KEY, source);
    } catch (_) {}
  }

  function detectImmediateJapan() {
    // 1) タイムゾーンが日本 (Asia/Tokyo / Japan) なら日本扱い
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz === 'Asia/Tokyo' || tz === 'Japan') {
        return true;
      }
    } catch (_) {}

    // 2) ブラウザ優先言語が日本語なら日本扱い
    try {
      const langs = Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || navigator.userLanguage || ''];
      if (langs.some(l => String(l).toLowerCase().startsWith('ja'))) {
        return true;
      }
    } catch (_) {}

    return false;
  }

  function applyHtmlLang(lang) {
    try {
      document.documentElement.lang = lang;
      document.documentElement.setAttribute('data-lang', lang);
    } catch (_) {}
  }

  function refreshAllToggles() {
    for (const el of mountedToggles) {
      const btns = el.querySelectorAll('[data-lang-btn]');
      btns.forEach(btn => {
        const isActive = btn.getAttribute('data-lang-btn') === currentLang;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }
  }

  function notifyListeners() {
    applyHtmlLang(currentLang);
    refreshAllToggles();
    listeners.forEach(fn => {
      try {
        fn(currentLang, currentSource);
      } catch (err) {
        console.error('[I18N listener error]', err);
      }
    });
  }

  function setLang(lang, opts = {}) {
    const normalized = normalizeLang(lang);
    if (!normalized) return currentLang;

    const isManual = opts.manual !== false;
    const source = opts.source || (isManual ? 'manual' : 'auto');
    const prevLang = currentLang;
    const changed = prevLang !== normalized;

    currentLang = normalized;
    currentSource = source;

    if (isManual) {
      saveStoredLang(currentLang, source);
    }

    if (changed || opts.force) {
      notifyListeners();
    } else {
      refreshAllToggles();
    }

    if (isManual && changed && global.GA4 && typeof global.GA4.trackEvent === 'function') {
      global.GA4.trackEvent('language_change', {
        language: currentLang,
        previous_language: prevLang,
        source: source
      });
    }

    return currentLang;
  }

  async function detectCountryByGeoIP() {
    if (geoCheckStarted) return;
    geoCheckStarted = true;

    // すでに手動選択されている場合は上書きしない
    const stored = readStoredLang();
    if (stored && stored.source === 'manual') return;

    // セッション内キャッシュがあれば再利用
    try {
      const cached = sessionStorage.getItem(SESSION_GEO_KEY);
      if (cached) {
        const target = cached.toUpperCase() === 'JP' ? 'ja' : 'en';
        if (target !== currentLang) {
          setLang(target, { manual: false, source: 'geoip_cache' });
        }
        return;
      }
    } catch (_) {}

    // file:// 直開きやオフライン環境では外部リクエストをスキップ
    if (global.location && global.location.protocol === 'file:') return;
    if (typeof fetch !== 'function') return;

    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 2400) : null;
      const res = await fetch(GEO_ENDPOINT, {
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) return;

      const data = await res.json();
      const country = String((data && data.country) || '').trim().toUpperCase();
      if (!country) return;

      try { sessionStorage.setItem(SESSION_GEO_KEY, country); } catch (_) {}

      // 通信中にユーザーが手動切替していないか再確認
      const latestStored = readStoredLang();
      if (latestStored && latestStored.source === 'manual') return;

      const target = country === 'JP' ? 'ja' : 'en';
      if (target !== currentLang) {
        setLang(target, { manual: false, source: 'geoip' });
      }
    } catch (_) {
      // ネットワーク制限・ブロッカー時は即時判定結果をそのまま維持
    }
  }

  function init() {
    if (initialized) return currentLang;
    initialized = true;

    const queryLang = readQueryLang();
    if (queryLang) {
      currentLang = queryLang;
      currentSource = 'url';
      saveStoredLang(queryLang, 'manual');
    } else {
      const stored = readStoredLang();
      if (stored) {
        currentLang = stored.lang;
        currentSource = stored.source;
      } else {
        currentLang = detectImmediateJapan() ? 'ja' : 'en';
        currentSource = 'tz_locale';
      }
    }

    applyHtmlLang(currentLang);

    // 未手動設定のユーザーのみ、アクセス元国コードを非同期確認
    if (currentSource === 'tz_locale') {
      detectCountryByGeoIP();
    }

    return currentLang;
  }

  function injectToggleStyles() {
    if (stylesInjected) return;
    stylesInjected = true;
    const style = document.createElement('style');
    style.id = 'pgames-i18n-style';
    style.textContent = `
      .pg-lang-toggle {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 2px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.88);
        border: 1px solid rgba(148, 163, 184, 0.34);
        box-shadow: 0 2px 8px rgba(2, 6, 23, 0.35);
        font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans JP", sans-serif;
        flex-shrink: 0;
        pointer-events: auto;
      }
      .pg-lang-toggle.floating {
        position: fixed;
        top: max(10px, env(safe-area-inset-top, 0px));
        right: max(10px, env(safe-area-inset-right, 0px));
        z-index: 90;
        backdrop-filter: blur(8px);
      }
      .pg-lang-toggle.compact .pg-lang-btn {
        padding: 3px 6px;
        font-size: 0.68rem;
      }
      .pg-lang-btn {
        border: none;
        background: transparent;
        color: #94a3b8;
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 0.03em;
        padding: 4px 8px;
        border-radius: 7px;
        cursor: pointer;
        line-height: 1.1;
        transition: background 0.15s ease, color 0.15s ease;
        white-space: nowrap;
      }
      .pg-lang-btn:hover {
        color: #f8fafc;
      }
      .pg-lang-btn.is-active {
        background: linear-gradient(135deg, #0ea5e9, #2563eb);
        color: #ffffff;
        box-shadow: 0 2px 6px rgba(14, 165, 233, 0.38);
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * 言語切替トグル UI（JP / EN）を指定コンテナ（省略時は画面右上フローティング）に配置する
   */
  function mountToggle(target, opts = {}) {
    init();
    injectToggleStyles();

    const wrap = document.createElement('div');
    wrap.className = 'pg-lang-toggle';
    if (!target || opts.floating) wrap.classList.add('floating');
    if (opts.compact) wrap.classList.add('compact');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Language switcher');

    const btnJa = document.createElement('button');
    btnJa.type = 'button';
    btnJa.className = 'pg-lang-btn';
    btnJa.setAttribute('data-lang-btn', 'ja');
    btnJa.textContent = '日本語';
    btnJa.addEventListener('click', () => setLang('ja', { manual: true }));

    const btnEn = document.createElement('button');
    btnEn.type = 'button';
    btnEn.className = 'pg-lang-btn';
    btnEn.setAttribute('data-lang-btn', 'en');
    btnEn.textContent = 'EN';
    btnEn.addEventListener('click', () => setLang('en', { manual: true }));

    wrap.appendChild(btnJa);
    wrap.appendChild(btnEn);

    const host = typeof target === 'string' ? document.querySelector(target) : target;
    if (host) {
      if (opts.prepend) host.prepend(wrap);
      else host.appendChild(wrap);
    } else if (document.body) {
      document.body.appendChild(wrap);
    }

    mountedToggles.push(wrap);
    refreshAllToggles();
    return wrap;
  }

  /**
   * data-i18n 属性を持つDOM要素へ辞書を一括適用する
   */
  function applyDom(dict, root) {
    const langDict = dict && dict[currentLang];
    if (!langDict) return;
    const scope = root || document;

    scope.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (Object.prototype.hasOwnProperty.call(langDict, key)) {
        el.textContent = langDict[key];
      }
    });

    scope.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (Object.prototype.hasOwnProperty.call(langDict, key)) {
        el.innerHTML = langDict[key];
      }
    });

    scope.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (Object.prototype.hasOwnProperty.call(langDict, key)) {
        el.setAttribute('title', langDict[key]);
      }
    });

    scope.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria');
      if (Object.prototype.hasOwnProperty.call(langDict, key)) {
        el.setAttribute('aria-label', langDict[key]);
      }
    });

    if (langDict._pageTitle) {
      document.title = langDict._pageTitle;
    }
    if (langDict._metaDesc) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', langDict._metaDesc);
    }
  }

  /**
   * 文字列ペア (ja, en) を現在言語で返す簡易ヘルパー
   */
  function tr(ja, en) {
    return currentLang === 'en' ? en : ja;
  }

  /**
   * 辞書＋変数置換ヘルパー
   */
  function t(dict, key, vars) {
    const langDict = (dict && dict[currentLang]) || (dict && dict.ja) || {};
    let str = Object.prototype.hasOwnProperty.call(langDict, key) ? langDict[key] : key;
    if (vars) {
      for (const k of Object.keys(vars)) {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      }
    }
    return str;
  }

  function onChange(cb, invokeNow = false) {
    if (typeof cb !== 'function') return () => {};
    listeners.add(cb);
    if (invokeNow) {
      try { cb(currentLang, currentSource); } catch (_) {}
    }
    return () => listeners.delete(cb);
  }

  // スクリプト読込時点で即座に初期言語を確定（レンダリングチラつき防止）
  init();

  global.I18N = {
    init: init,
    getLang: () => currentLang,
    getSource: () => currentSource,
    isEn: () => currentLang === 'en',
    isJa: () => currentLang === 'ja',
    setLang: setLang,
    onChange: onChange,
    mountToggle: mountToggle,
    applyDom: applyDom,
    tr: tr,
    t: t
  };
})(window);
