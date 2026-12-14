/**
 * ブラウザゲームコレクション 共通ストレージ管理モジュール (common/storage.js)
 *
 * - キーを `v1:<namespace>:<key>` の名前空間付きフォーマットへ統一する。
 * - プライベートブラウズ・Safari ITP・file:// 制限・容量超過・不正JSONによる例外を完全にガードし、
 *   localStorage が利用不可の環境ではインメモリ Map へ自動フォールバックする。
 * - 旧キー (legacyKeys) からの透過的読み込み＆新キーへの自動マイグレーションに対応する。
 * - ハイスコア（最大値）および最短タイム（最小値）の安全な戦績更新ヘルパーを提供する。
 */
(function (global) {
  'use strict';

  if (global.PStorage) return;

  const SCHEMA_VERSION = 'v1';
  const memoryFallback = new Map();
  const sessionFallback = new Map();

  function sanitizeSegment(segment, fallback) {
    const cleaned = String(segment || fallback || 'common')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_');
    return cleaned || fallback || 'common';
  }

  function buildKey(namespace, key) {
    return (
      SCHEMA_VERSION +
      ':' +
      sanitizeSegment(namespace, 'common') +
      ':' +
      sanitizeSegment(key, 'item')
    );
  }

  function rawGet(storageKey) {
    try {
      if (global.localStorage) {
        const val = global.localStorage.getItem(storageKey);
        if (val !== null && val !== undefined) {
          memoryFallback.set(storageKey, val);
          return val;
        }
      }
    } catch (_err) {
      // Fall back to in-memory map
    }
    return memoryFallback.has(storageKey) ? memoryFallback.get(storageKey) : null;
  }

  function rawSet(storageKey, strValue) {
    const str = String(strValue);
    memoryFallback.set(storageKey, str);
    try {
      if (global.localStorage) {
        global.localStorage.setItem(storageKey, str);
        return true;
      }
    } catch (_err) {
      // QuotaExceededError or SecurityError — preserved in memoryFallback
    }
    return false;
  }

  function rawRemove(storageKey) {
    memoryFallback.delete(storageKey);
    try {
      if (global.localStorage) {
        global.localStorage.removeItem(storageKey);
      }
    } catch (_err) {
      // Safe no-op
    }
  }

  function readWithLegacy(primaryKey, opts) {
    const direct = rawGet(primaryKey);
    if (direct !== null) return direct;

    const legacyList =
      opts && Array.isArray(opts.legacyKeys)
        ? opts.legacyKeys
        : opts && typeof opts.legacyKey === 'string'
          ? [opts.legacyKey]
          : [];

    for (let i = 0; i < legacyList.length; i++) {
      const legacyKey = legacyList[i];
      if (!legacyKey) continue;
      const legacyVal = rawGet(legacyKey);
      if (legacyVal !== null) {
        rawSet(primaryKey, legacyVal);
        return legacyVal;
      }
    }

    return null;
  }

  function writeWithSync(primaryKey, strValue, opts) {
    rawSet(primaryKey, strValue);
    if (opts && Array.isArray(opts.syncLegacyKeys)) {
      for (let i = 0; i < opts.syncLegacyKeys.length; i++) {
        const lk = opts.syncLegacyKeys[i];
        if (lk) rawSet(lk, strValue);
      }
    }
  }

  /**
   * ゲーム別の名前空間付きストレージアクセサを生成する
   * @param {string} namespace ゲーム識別子 (例: 'reversi', 'crs', 'sudoku', 'common')
   */
  function createNamespace(namespace) {
    const ns = sanitizeSegment(namespace, 'common');

    function keyOf(key) {
      return buildKey(ns, key);
    }

    function getString(key, fallback, opts) {
      const val = readWithLegacy(keyOf(key), opts);
      return val !== null ? String(val) : fallback !== undefined ? fallback : '';
    }

    function setString(key, value, opts) {
      writeWithSync(keyOf(key), String(value), opts);
    }

    function getEnum(key, allowedValues, fallback, opts) {
      const val = readWithLegacy(keyOf(key), opts);
      if (val !== null && Array.isArray(allowedValues) && allowedValues.indexOf(val) !== -1) {
        return val;
      }
      return fallback;
    }

    function getNumber(key, fallback, opts) {
      const def = typeof fallback === 'number' && Number.isFinite(fallback) ? fallback : 0;
      const raw = readWithLegacy(keyOf(key), opts);
      if (raw === null || String(raw).trim() === '') return def;
      const num = Number(raw);
      return Number.isFinite(num) ? num : def;
    }

    function setNumber(key, value, opts) {
      const num = Number(value);
      if (!Number.isFinite(num)) return;
      writeWithSync(keyOf(key), String(num), opts);
    }

    function getBoolean(key, fallback, opts) {
      const def = Boolean(fallback);
      const raw = readWithLegacy(keyOf(key), opts);
      if (raw === null) return def;
      const normalized = String(raw).trim().toLowerCase();
      if (normalized === 'true' || normalized === '1' || normalized === 'on') return true;
      if (normalized === 'false' || normalized === '0' || normalized === 'off') return false;
      return def;
    }

    function setBoolean(key, value, opts) {
      writeWithSync(keyOf(key), value ? 'true' : 'false', opts);
    }

    function getJSON(key, fallback, opts) {
      const raw = readWithLegacy(keyOf(key), opts);
      if (raw === null || raw === '') {
        return typeof fallback === 'function' ? fallback() : fallback;
      }
      try {
        const parsed = JSON.parse(raw);
        if (parsed !== null && parsed !== undefined) {
          return parsed;
        }
      } catch (_err) {
        // Corrupted JSON — return safe fallback without throwing
      }
      return typeof fallback === 'function' ? fallback() : fallback;
    }

    function setJSON(key, value, opts) {
      try {
        const serialized = JSON.stringify(value);
        if (typeof serialized === 'string') {
          writeWithSync(keyOf(key), serialized, opts);
          return true;
        }
      } catch (_err) {
        // Ignore circular / serialization failures
      }
      return false;
    }

    function remove(key) {
      rawRemove(keyOf(key));
    }

    /**
     * 最大値型のハイスコアを更新する（新記録時のみ保存）
     */
    function updateBestHigh(key, score, opts) {
      const candidate = Number(score);
      const current = getNumber(key, 0, opts);
      if (!Number.isFinite(candidate)) {
        return { best: current, updated: false };
      }
      if (candidate > current) {
        setNumber(key, candidate, opts);
        return { best: candidate, updated: true };
      }
      return { best: current, updated: false };
    }

    /**
     * 最小値型のベストタイム等を更新する（未記録または短縮時のみ保存）
     */
    function updateBestLow(key, value, opts) {
      const candidate = Number(value);
      const current = getNumber(key, -1, opts);
      if (!Number.isFinite(candidate) || candidate < 0) {
        return { best: current >= 0 ? current : null, updated: false };
      }
      if (current < 0 || candidate < current) {
        setNumber(key, candidate, opts);
        return { best: candidate, updated: true };
      }
      return { best: current, updated: false };
    }

    return {
      key: keyOf,
      getString: getString,
      setString: setString,
      getEnum: getEnum,
      getNumber: getNumber,
      setNumber: setNumber,
      getBoolean: getBoolean,
      setBoolean: setBoolean,
      getJSON: getJSON,
      setJSON: setJSON,
      remove: remove,
      updateBestHigh: updateBestHigh,
      updateBestLow: updateBestLow
    };
  }

  function sessionGet(key, fallback) {
    const sk = buildKey('session', key);
    try {
      if (global.sessionStorage) {
        const v = global.sessionStorage.getItem(sk);
        if (v !== null) return v;
      }
    } catch (_err) {
      // Fallback
    }
    return sessionFallback.has(sk)
      ? sessionFallback.get(sk)
      : fallback !== undefined
        ? fallback
        : null;
  }

  function sessionSet(key, value) {
    const sk = buildKey('session', key);
    const str = String(value);
    sessionFallback.set(sk, str);
    try {
      if (global.sessionStorage) {
        global.sessionStorage.setItem(sk, str);
      }
    } catch (_err) {
      // Safe no-op
    }
  }

  global.PStorage = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    buildKey: buildKey,
    namespace: createNamespace,
    sessionGet: sessionGet,
    sessionSet: sessionSet
  };
})(window);
