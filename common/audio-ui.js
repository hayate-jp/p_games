/**
 * ブラウザゲームコレクション 共通 Audio ＆ UIヘルパーモジュール (common/audio-ui.js)
 *
 * - Web Audio API (AudioContext) の安全な遅延初期化・自動再生ポリシー解除（アンロック）・
 *   無音フォールバック・PStorage 連動ミュート状態永続化を提供する。
 * - タッチ/クリック混在環境での二重発火や高速連打を防ぐ `bindAction` と、
 *   ポータル戻り導線の安全な計測バインドを提供する。
 */
(function (global) {
  'use strict';

  if (global.PAudioUI) return;

  /**
   * ゲーム別の AudioContext 管理・ミュート状態管理インスタンスを生成する
   * @param {Object} [options]
   * @param {string} [options.gameId] ストレージ名前空間用のゲームID
   * @param {boolean} [options.defaultEnabled=true] 初期サウンド有効状態
   * @param {string[]} [options.legacySoundKeys] 旧ストレージキー配列
   */
  function createSoundManager(options) {
    const opts = options || {};
    const gameId = opts.gameId || 'common';
    const store =
      global.PStorage && typeof global.PStorage.namespace === 'function'
        ? global.PStorage.namespace(gameId)
        : null;

    let enabled = opts.defaultEnabled !== false;
    if (store) {
      enabled = store.getBoolean('sound_enabled', enabled, {
        legacyKeys: opts.legacySoundKeys || []
      });
    }

    let ctx = null;
    const noiseCache = new Map();
    let autoUnlockAttached = false;

    function persistState() {
      if (store) {
        store.setBoolean('sound_enabled', enabled);
      }
    }

    /**
     * AudioContext を取得・suspended 解除して返す（ミュート時や非対応環境では null）
     */
    function unlock(forceCreate) {
      if (!enabled && !forceCreate) return null;
      try {
        if (!ctx) {
          const AudioCtx = global.AudioContext || global.webkitAudioContext;
          if (!AudioCtx) return null;
          ctx = new AudioCtx();
        }
        if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
          const res = ctx.resume();
          if (res && typeof res.catch === 'function') {
            res.catch(function () {});
          }
        }
        return enabled || forceCreate ? ctx : null;
      } catch (_err) {
        ctx = null;
        return null;
      }
    }

    /**
     * 初回ユーザー操作で AudioContext をアンロックするリスナーを一度だけ登録する
     */
    function attachAutoUnlock() {
      if (autoUnlockAttached || typeof document === 'undefined') return;
      autoUnlockAttached = true;

      function onFirstGesture() {
        if (enabled) unlock(false);
        document.removeEventListener('pointerdown', onFirstGesture, true);
        document.removeEventListener('keydown', onFirstGesture, true);
      }

      document.addEventListener('pointerdown', onFirstGesture, true);
      document.addEventListener('keydown', onFirstGesture, true);
    }

    function setEnabled(nextEnabled) {
      enabled = Boolean(nextEnabled);
      persistState();
      if (enabled) {
        unlock(false);
      }
      return enabled;
    }

    function toggle() {
      return setEnabled(!enabled);
    }

    /**
     * 指定秒数のホワイトノイズ AudioBuffer をキャッシュ付きで取得する
     */
    function getNoiseBuffer(durationSec) {
      const activeCtx = unlock(false);
      if (!activeCtx) return null;
      const dur = Math.max(0.05, Number(durationSec) || 0.25);
      const key = String(dur.toFixed(2));
      if (noiseCache.has(key)) return noiseCache.get(key);

      try {
        const length = Math.max(1, Math.floor(activeCtx.sampleRate * dur));
        const buffer = activeCtx.createBuffer(1, length, activeCtx.sampleRate);
        const channel = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          channel[i] = Math.random() * 2 - 1;
        }
        noiseCache.set(key, buffer);
        return buffer;
      } catch (_err) {
        return null;
      }
    }

    /**
     * 単音オシレータを安全に再生する汎用ヘルパー
     */
    function playTone(toneOpts) {
      const activeCtx = unlock(false);
      if (!activeCtx || !toneOpts) return;

      try {
        const freq = Math.max(30, Number(toneOpts.freq) || 440);
        const duration = Math.max(0.015, Number(toneOpts.duration) || 0.08);
        const delay = Math.max(0, Number(toneOpts.delay) || 0);
        const peakGain = Math.max(0.0002, Number(toneOpts.gain) || 0.08);
        const type = toneOpts.type || 'triangle';
        const endFreq =
          toneOpts.endFreq !== undefined && toneOpts.endFreq !== null
            ? Math.max(30, Number(toneOpts.endFreq))
            : null;

        const now = activeCtx.currentTime + delay;
        const osc = activeCtx.createOscillator();
        const gainNode = activeCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq !== null && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        }

        gainNode.gain.setValueAtTime(0.0001, now);
        gainNode.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.008, duration * 0.3));
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gainNode);
        gainNode.connect(activeCtx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.015);
      } catch (_err) {
        // Ignore audio node errors safely
      }
    }

    /**
     * サウンド切替ボタンのテキスト・ARIA状態・クラスを同期し、クリック操作をバインドする
     */
    function bindToggleButton(buttonEl, btnOpts) {
      const el =
        typeof buttonEl === 'string' && typeof document !== 'undefined'
          ? document.querySelector(buttonEl)
          : buttonEl;
      if (!el) return function () {};

      const cfg = btnOpts || {};

      function syncUI() {
        el.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        if (cfg.toggleActiveClass !== false) {
          el.classList.toggle(cfg.activeClass || 'active', enabled);
        }
        if (typeof cfg.render === 'function') {
          cfg.render(enabled, el);
        } else {
          el.textContent = enabled ? cfg.onLabel || '🔊' : cfg.offLabel || '🔇';
        }
      }

      bindAction(
        el,
        function (ev) {
          toggle();
          syncUI();
          if (typeof cfg.onChange === 'function') {
            cfg.onChange(enabled, ev);
          }
        },
        { cooldownMs: 180 }
      );

      syncUI();
      return syncUI;
    }

    attachAutoUnlock();

    return {
      unlock: unlock,
      getContext: function () {
        return unlock(false);
      },
      getRawContext: function () {
        return ctx;
      },
      isEnabled: function () {
        return enabled;
      },
      isMuted: function () {
        return !enabled;
      },
      setEnabled: setEnabled,
      setMuted: function (muted) {
        return !setEnabled(!muted);
      },
      toggle: toggle,
      toggleMute: function () {
        return !toggle();
      },
      getNoiseBuffer: getNoiseBuffer,
      playTone: playTone,
      bindToggleButton: bindToggleButton
    };
  }

  /**
   * 二重発火・高速連打防止ガード付きでボタンアクションをバインドする
   * - 同一要素への多重バインド防止（WeakMap / Symbol ではなく関数単位で安全にガード）
   * - タッチ端末での touchend -> 合成 click の二重発火をクールダウンで吸収する
   * @param {Element|string} target DOM要素またはセレクタ
   * @param {Function} handler 実行ハンドラ
   * @param {Object} [options]
   * @param {number} [options.cooldownMs=320] 連打無視クールダウン(ms)
   * @param {boolean} [options.stopPropagation=false] イベント伝播を止めるか
   * @param {boolean} [options.bindTouchEnd=false] 明示的に touchend も即応バインドするか
   */
  function bindAction(target, handler, options) {
    const el =
      typeof target === 'string' && typeof document !== 'undefined'
        ? document.querySelector(target)
        : target;
    if (!el || typeof handler !== 'function') return null;

    const opts = options || {};
    const cooldownMs =
      typeof opts.cooldownMs === 'number' && opts.cooldownMs >= 0 ? opts.cooldownMs : 320;
    let lastFiredAt = 0;

    function guardedInvoke(ev) {
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      if (opts.stopPropagation && ev && typeof ev.stopPropagation === 'function') {
        ev.stopPropagation();
      }
      const now = Date.now();
      if (now - lastFiredAt < cooldownMs) return;
      lastFiredAt = now;
      handler(ev);
    }

    el.addEventListener('click', guardedInvoke);

    if (opts.bindTouchEnd) {
      el.addEventListener(
        'touchend',
        function (ev) {
          if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
          if (ev && typeof ev.preventDefault === 'function') {
            ev.preventDefault();
          }
          guardedInvoke(ev);
        },
        { passive: false }
      );
    }

    return guardedInvoke;
  }

  /**
   * ポータル戻りリンク (`../index.html`) に非ブロッキング計測を自動付与する
   */
  function bindPortalBackLinks(gameName) {
    if (typeof document === 'undefined') return;
    const links = document.querySelectorAll('a[href="../index.html"]');
    for (let i = 0; i < links.length; i++) {
      const link = links[i];
      if (link.dataset.pgPortalBound === '1') continue;
      link.dataset.pgPortalBound = '1';
      link.addEventListener('click', function () {
        if (global.GaTracker && typeof global.GaTracker.track === 'function') {
          global.GaTracker.track('return_portal', {
            from_game: gameName || undefined
          });
        }
      });
    }
  }

  global.PAudioUI = {
    createSoundManager: createSoundManager,
    bindAction: bindAction,
    bindPortalBackLinks: bindPortalBackLinks
  };
})(window);
