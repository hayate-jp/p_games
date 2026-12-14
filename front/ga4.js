/**
 * GA4 後方互換エイリアスモジュール (ga4.js)
 *
 * 標準ローダーは ./ga-tracker.js (window.GaTracker) に統一済み。
 * キャッシュや旧参照から ./ga4.js が読み込まれた場合も二重初期化せず GaTracker と同一APIを提供する。
 */
(function (global) {
  'use strict';

  if (global.GaTracker && global.GaTracker.__isCanonical) {
    global.GA4 = global.GaTracker;
    return;
  }

  const SCRIPT_SRC =
    typeof document !== 'undefined' && document.currentScript
      ? document.currentScript.src
      : '';
  const queue = [];

  function resolveTrackerPath() {
    if (SCRIPT_SRC) {
      try {
        return new URL('./ga-tracker.js', SCRIPT_SRC).href;
      } catch (_err) {
        // Fallback below
      }
    }
    return './ga-tracker.js';
  }

  const stub = {
    init: function (options) {
      if (global.GaTracker && global.GaTracker.__isCanonical) {
        return global.GaTracker.init(options);
      }
      queue.push({ type: 'init', options: options });
      return Promise.resolve(null);
    },
    track: function (eventName, params) {
      if (global.GaTracker && global.GaTracker.__isCanonical) {
        global.GaTracker.track(eventName, params);
        return;
      }
      queue.push({ type: 'track', eventName: eventName, params: params });
    },
    trackEvent: function (eventName, params) {
      stub.track(eventName, params);
    },
    setDefaultParams: function (params) {
      if (global.GaTracker && global.GaTracker.__isCanonical) {
        global.GaTracker.setDefaultParams(params);
        return;
      }
      queue.push({ type: 'defaults', params: params });
    },
    getMeasurementId: function () {
      return global.GaTracker && global.GaTracker.__isCanonical
        ? global.GaTracker.getMeasurementId()
        : null;
    },
    isReady: function () {
      return Boolean(
        global.GaTracker &&
          global.GaTracker.__isCanonical &&
          global.GaTracker.isReady()
      );
    }
  };

  global.GaTracker = stub;
  global.GA4 = stub;

  if (typeof document !== 'undefined' && document.head) {
    const script = document.createElement('script');
    script.src = resolveTrackerPath();
    script.async = false;
    script.onload = function () {
      if (!global.GaTracker || !global.GaTracker.__isCanonical) return;
      while (queue.length > 0) {
        const item = queue.shift();
        if (item.type === 'defaults') global.GaTracker.setDefaultParams(item.params);
        else if (item.type === 'init') global.GaTracker.init(item.options);
        else if (item.type === 'track') global.GaTracker.track(item.eventName, item.params);
      }
    };
    script.onerror = function () {
      queue.length = 0;
    };
    document.head.appendChild(script);
  }
})(window);
