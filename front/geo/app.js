'use strict';

(() => {
  /* ========================================================================
     1. Constants, Map Tiles & Bilingual Dictionary (JA / EN)
     ======================================================================== */

  const LEGACY_STORAGE_KEY = 'geo_location_memos_v1';
  const geoStore = window.PStorage ? window.PStorage.namespace('geo') : null;
  const DEFAULT_CENTER = [35.681236, 139.767125]; // Tokyo Station
  const DEFAULT_ZOOM = 13;
  const MAX_IMAGES_PER_MEMO = 3;
  const MAX_IMAGE_EDGE_PX = 960;
  const TARGET_IMAGE_DATA_URL_MAX_LEN = 180000;
  const HARD_IMAGE_DATA_URL_MAX_LEN = 250000;
  const MAX_PLACE_NAME_LEN = 120;
  const REVERSE_GEOCODE_TIMEOUT_MS = 5000;
  const IMAGE_DATA_URL_RE = /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
  const placeNameCache = new Map();

  const TILE_LAYERS = {
    osm: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
      maxZoom: 19
    },
    gsi_std: {
      url: 'https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png',
      attribution: '&copy; <a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院 (GSI Japan)</a>',
      maxZoom: 18
    },
    gsi_pale: {
      url: 'https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png',
      attribution: '&copy; <a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院 (GSI Japan)</a>',
      maxZoom: 18
    }
  };

  const I18N_DICT = {
    ja: {
      page_title: '現在地メモ記録マップ | Location Memo Map',
      back_home: '一覧',
      app_title: '現在地メモマップ',
      tile_label: '地図タイル',
      tile_osm: 'OpenStreetMap',
      tile_gsi_std: '国土地理院 (標準)',
      tile_gsi_pale: '国土地理院 (淡色)',
      locate_btn: '現在地を取得',
      watch_btn: '追従 OFF',
      watch_btn_on: '追従 ON',
      record_btn: '現在地にメモを追加',
      status_init: '「現在地を取得」を押すと地図上に現在地を表示します。現在地マーカーをタップしても記録できます。',
      status_locating: '現在地を取得しています…',
      status_located: '現在地を取得しました（精度 約{acc}m）。青いマーカーをタップするか「現在地にメモを追加」で記録できます。',
      status_watch_on: '現在地の継続追従をONにしました。移動に合わせて位置を更新します。',
      status_watch_off: '現在地の継続追従をOFFにしました。',
      status_saved: '現在地のメモを保存しました（全{count}件）。',
      status_updated: 'メモを更新しました。',
      status_deleted: 'メモを削除しました。',
      status_exported: '{count}件のメモをJSONファイルで書き出しました。',
      status_export_empty: 'エクスポートできる記録メモがありません。',
      status_leaflet_missing: '地図ライブラリ（Leaflet）を読み込めませんでした。ネットワーク接続を確認してください。',
      err_geo_unsupported: 'お使いのブラウザは位置情報（Geolocation API）に対応していません。',
      err_insecure_context: '現在地の取得には HTTPS 環境（または localhost）が必要です。file:// や非HTTPS環境ではブラウザの制限により取得できません。',
      err_permission_denied: '位置情報の利用が拒否されました。ブラウザの設定で位置情報の許可を有効にして再試行してください。',
      err_position_unavailable: '現在地を特定できませんでした。端末の位置情報サービス（GPS/Wi-Fi）がONか確認してください。',
      err_timeout: '現在地の取得がタイムアウトしました。電波状況の良い場所で再度お試しください。',
      err_unknown: '現在地の取得中にエラーが発生しました。時間をおいて再試行してください。',
      memo_list_title: '記録メモ',
      export_json: 'JSON',
      drawer_shrink: '小さく',
      drawer_restore: '標準',
      drawer_expand: '拡大',
      drawer_collapse: '縮小',
      chrome_hide: '上部を隠す',
      chrome_show: '上部を表示',
      memo_empty: 'まだ記録されたメモがありません。\n「現在地を取得」後に青いマーカーをタップして最初の記録を残しましょう。',
      memo_search_empty: '「{query}」に一致する記録メモがありません。',
      search_placeholder: '住所・メモで検索…',
      place_input_label: '住所',
      place_placeholder: '座標から住所を自動取得（手動入力も可）',
      place_fetching: '座標から住所を取得しています…',
      place_refresh_btn: '再取得',
      item_jump: '地図で見る',
      item_edit: '編集',
      item_delete: '削除',
      modal_title: '現在地にメモを記録',
      modal_edit_title: '記録メモを編集',
      memo_input_label: 'メモ内容',
      memo_placeholder: 'この場所での出来事や気づきを記録…（空欄でも日時・場所のみで保存可）',
      cancel_btn: 'キャンセル',
      save_btn: '保存する',
      update_btn: '更新する',
      modal_datetime_label: '記録日時',
      modal_coords_label: '座標',
      modal_acc_label: '精度',
      default_memo_text: '（メモなし・現在地チェックイン）',
      default_photo_memo_text: '📷 写真メモ',
      image_input_label: '写真・画像添付',
      add_image_btn: '画像を追加',
      image_dropzone_hint: '最大3枚・自動で圧縮されます',
      image_processing: '画像を圧縮しています…',
      image_limit_exceeded: '画像は1つの投稿につき最大{max}枚まで添付できます。',
      image_invalid_type: '画像ファイル（JPEG / PNG / WebP / GIF等）を選択してください。',
      image_load_error: '画像の読み込みまたは圧縮に失敗しました。別の画像でお試しください。',
      image_too_large: '画像サイズが大きすぎるため添付できませんでした。',
      image_remove_label: '画像を削除',
      image_alt: '添付画像 {index}',
      status_storage_quota_error: 'ローカル保存容量の上限に達したため保存できませんでした。不要なメモを削除するか、ログインしてクラウド保存をご利用ください。',
      gps_tooltip: 'タップしてここにメモを記録',
      lang_btn: 'EN',
      account_login: '🔑 ログイン',
      account_logout: 'ログアウト',
      storage_local: '💾 ローカル',
      storage_cloud: '☁️ クラウド',
      storage_syncing: '☁️ 同期中…',
      status_cloud_loading: 'クラウドからあなたの記録メモを読み込んでいます…',
      status_cloud_loaded: 'クラウドからあなたの記録メモを読み込みました（全{count}件）。',
      status_cloud_error: 'クラウドのメモ読み込みに失敗しました（{reason}）。',
      status_cloud_saving: 'クラウドにメモを保存しています…',
      status_cloud_saved: '現在地のメモをクラウドに保存しました（全{count}件）。',
      status_cloud_updated: 'クラウドのメモを更新しました。',
      status_cloud_save_error: 'クラウドへの保存に失敗しました（{reason}）。時間をおいて再試行してください。',
      status_cloud_deleted: 'クラウドからメモを削除しました。',
      status_cloud_delete_error: 'クラウドからの削除に失敗しました（{reason}）。',
      status_logged_out: 'ログアウトしました。現在はローカル保存モードです。'
    },
    en: {
      page_title: 'Location Memo Map | Record Current Position Notes',
      back_home: 'Games',
      app_title: 'Location Memo Map',
      tile_label: 'Map Tiles',
      tile_osm: 'OpenStreetMap',
      tile_gsi_std: 'GSI Japan (Standard)',
      tile_gsi_pale: 'GSI Japan (Pale)',
      locate_btn: 'Locate Me',
      watch_btn: 'Follow OFF',
      watch_btn_on: 'Follow ON',
      record_btn: 'Add Memo Here',
      status_init: 'Press "Locate Me" to show your position on the map. Tap the blue marker anytime to record a memo.',
      status_locating: 'Acquiring your current location…',
      status_located: 'Location acquired (accuracy ~{acc}m). Tap the blue marker or press "Add Memo Here" to record.',
      status_watch_on: 'Continuous GPS tracking enabled. Your marker will update as you move.',
      status_watch_off: 'Continuous GPS tracking disabled.',
      status_saved: 'Location memo saved ({count} total).',
      status_updated: 'Memo updated.',
      status_deleted: 'Memo deleted.',
      status_exported: 'Exported {count} memo(s) as JSON.',
      status_export_empty: 'There are no saved memos to export.',
      status_leaflet_missing: 'Could not load Leaflet map library. Please check your internet connection.',
      err_geo_unsupported: 'Your browser does not support the Geolocation API.',
      err_insecure_context: 'Geolocation requires HTTPS (or localhost). Browsers block GPS access on plain HTTP or file:// URLs.',
      err_permission_denied: 'Location permission was denied. Please enable location access in your browser settings and retry.',
      err_position_unavailable: 'Unable to determine your position. Check that device GPS / location services are enabled.',
      err_timeout: 'Location request timed out. Please try again in an area with better signal.',
      err_unknown: 'An unexpected error occurred while fetching your location.',
      memo_list_title: 'Saved Memos',
      export_json: 'JSON',
      drawer_shrink: 'Shrink',
      drawer_restore: 'Normal',
      drawer_expand: 'Expand',
      drawer_collapse: 'Collapse',
      chrome_hide: 'Hide Top',
      chrome_show: 'Show Top',
      memo_empty: 'No location memos recorded yet.\nPress "Locate Me" and tap your blue marker to save your first note.',
      memo_search_empty: 'No memos match "{query}".',
      search_placeholder: 'Search by address or memo…',
      place_input_label: 'Address',
      place_placeholder: 'Auto-detected address from coordinates (editable)',
      place_fetching: 'Looking up address…',
      place_refresh_btn: 'Refresh',
      item_jump: 'Locate',
      item_edit: 'Edit',
      item_delete: 'Delete',
      modal_title: 'Record Memo at Current Location',
      modal_edit_title: 'Edit Location Memo',
      memo_input_label: 'Memo',
      memo_placeholder: 'Write a quick note about this place… (leave blank for timestamp check-in)',
      cancel_btn: 'Cancel',
      save_btn: 'Save Memo',
      update_btn: 'Update',
      modal_datetime_label: 'Timestamp',
      modal_coords_label: 'Coords',
      modal_acc_label: 'Accuracy',
      default_memo_text: '(Check-in without text)',
      default_photo_memo_text: '📷 Photo memo',
      image_input_label: 'Attach Photos',
      add_image_btn: 'Add Images',
      image_dropzone_hint: 'Up to 3 images, auto-compressed',
      image_processing: 'Compressing images…',
      image_limit_exceeded: 'You can attach up to {max} images per memo.',
      image_invalid_type: 'Please select valid image files (JPEG, PNG, WebP, GIF, etc.).',
      image_load_error: 'Failed to load or compress the image. Please try another file.',
      image_too_large: 'The image is too large to attach.',
      image_remove_label: 'Remove image',
      image_alt: 'Attached image {index}',
      status_storage_quota_error: 'Local storage quota exceeded. Delete older memos or log in to use cloud storage.',
      gps_tooltip: 'Tap to record a memo here',
      lang_btn: '日本語',
      account_login: '🔑 Login',
      account_logout: 'Logout',
      storage_local: '💾 Local',
      storage_cloud: '☁️ Cloud',
      storage_syncing: '☁️ Syncing…',
      status_cloud_loading: 'Loading your location memos from the cloud…',
      status_cloud_loaded: 'Loaded your location memos from the cloud ({count} total).',
      status_cloud_error: 'Failed to load cloud memos ({reason}).',
      status_cloud_saving: 'Saving memo to the cloud…',
      status_cloud_saved: 'Location memo saved to the cloud ({count} total).',
      status_cloud_updated: 'Memo updated in the cloud.',
      status_cloud_save_error: 'Failed to save memo to the cloud ({reason}). Please retry.',
      status_cloud_deleted: 'Memo deleted from the cloud.',
      status_cloud_delete_error: 'Failed to delete memo from the cloud ({reason}).',
      status_logged_out: 'Logged out. Switched to local storage mode.'
    }
  };

  /* ========================================================================
     2. Unified GA4 Common Module Bridge (GaTracker)
     ======================================================================== */

  function initAnalytics(lang) {
    if (window.GaTracker && typeof window.GaTracker.init === 'function') {
      window.GaTracker.init({
        gameName: 'location_memo_map',
        configPaths: ['../config.ini'],
        config: {
          send_page_view: true,
          page_title: 'Location Memo Map',
          page_path: '/front/geo/index.html'
        },
        defaultParams: {
          game_name: 'location_memo_map',
          language: lang
        }
      });
    }
  }

  function trackAnalytics(eventName, params) {
    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track(
        eventName,
        Object.assign({ game_name: 'location_memo_map' }, params || {})
      );
    }
  }

  /* ========================================================================
     3. Soft Web Audio API Sound Synthesizer (Common PAudioUI Backend)
     ======================================================================== */

  class SoftAudio {
    constructor() {
      this.controller =
        window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
          ? window.PAudioUI.createSoundManager({ gameId: 'geo' })
          : null;
      this._fallbackCtx = null;
      this._fallbackEnabled = true;
    }

    get enabled() {
      return this.controller ? this.controller.isEnabled() : this._fallbackEnabled;
    }

    set enabled(val) {
      const next = Boolean(val);
      if (this.controller) {
        this.controller.setEnabled(next);
      } else {
        this._fallbackEnabled = next;
      }
    }

    unlock() {
      if (this.controller) {
        return this.controller.unlock();
      }
      if (!this._fallbackEnabled) return null;
      try {
        if (!this._fallbackCtx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          this._fallbackCtx = new AudioCtx();
        }
        if (this._fallbackCtx.state === 'suspended') {
          this._fallbackCtx.resume().catch(() => {});
        }
        return this._fallbackCtx;
      } catch (_err) {
        return null;
      }
    }

    playTone(freq, startOffset, duration, peakGain, type = 'sine') {
      const ctx = this.unlock();
      if (!ctx) return;
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playLocateSuccess() {
      this.playTone(587.33, 0, 0.14, 0.06, 'sine');
      this.playTone(880.0, 0.06, 0.2, 0.055, 'triangle');
    }

    playMemoSaved() {
      this.playTone(523.25, 0, 0.14, 0.06, 'triangle');
      this.playTone(659.25, 0.065, 0.16, 0.065, 'triangle');
      this.playTone(783.99, 0.13, 0.24, 0.055, 'sine');
    }

    playSoftClick() {
      this.playTone(420, 0, 0.06, 0.04, 'sine');
    }
  }

  /* ========================================================================
     4. Utility Helpers
     ======================================================================== */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateLocal(isoString, lang) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    try {
      return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).format(date);
    } catch (err) {
      return date.toLocaleString();
    }
  }

  function formatCoords(lat, lng) {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }

  function sanitizePlaceName(raw) {
    if (typeof raw !== 'string') return '';
    return raw
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_PLACE_NAME_LEN);
  }

  const JP_PREFECTURE_MAP = {
    'JP-01': { ja: '北海道', en: 'Hokkaido' },
    'JP-02': { ja: '青森県', en: 'Aomori' },
    'JP-03': { ja: '岩手県', en: 'Iwate' },
    'JP-04': { ja: '宮城県', en: 'Miyagi' },
    'JP-05': { ja: '秋田県', en: 'Akita' },
    'JP-06': { ja: '山形県', en: 'Yamagata' },
    'JP-07': { ja: '福島県', en: 'Fukushima' },
    'JP-08': { ja: '茨城県', en: 'Ibaraki' },
    'JP-09': { ja: '栃木県', en: 'Tochigi' },
    'JP-10': { ja: '群馬県', en: 'Gunma' },
    'JP-11': { ja: '埼玉県', en: 'Saitama' },
    'JP-12': { ja: '千葉県', en: 'Chiba' },
    'JP-13': { ja: '東京都', en: 'Tokyo' },
    'JP-14': { ja: '神奈川県', en: 'Kanagawa' },
    'JP-15': { ja: '新潟県', en: 'Niigata' },
    'JP-16': { ja: '富山県', en: 'Toyama' },
    'JP-17': { ja: '石川県', en: 'Ishikawa' },
    'JP-18': { ja: '福井県', en: 'Fukui' },
    'JP-19': { ja: '山梨県', en: 'Yamanashi' },
    'JP-20': { ja: '長野県', en: 'Nagano' },
    'JP-21': { ja: '岐阜県', en: 'Gifu' },
    'JP-22': { ja: '静岡県', en: 'Shizuoka' },
    'JP-23': { ja: '愛知県', en: 'Aichi' },
    'JP-24': { ja: '三重県', en: 'Mie' },
    'JP-25': { ja: '滋賀県', en: 'Shiga' },
    'JP-26': { ja: '京都府', en: 'Kyoto' },
    'JP-27': { ja: '大阪府', en: 'Osaka' },
    'JP-28': { ja: '兵庫県', en: 'Hyogo' },
    'JP-29': { ja: '奈良県', en: 'Nara' },
    'JP-30': { ja: '和歌山県', en: 'Wakayama' },
    'JP-31': { ja: '鳥取県', en: 'Tottori' },
    'JP-32': { ja: '島根県', en: 'Shimane' },
    'JP-33': { ja: '岡山県', en: 'Okayama' },
    'JP-34': { ja: '広島県', en: 'Hiroshima' },
    'JP-35': { ja: '山口県', en: 'Yamaguchi' },
    'JP-36': { ja: '徳島県', en: 'Tokushima' },
    'JP-37': { ja: '香川県', en: 'Kagawa' },
    'JP-38': { ja: '愛媛県', en: 'Ehime' },
    'JP-39': { ja: '高知県', en: 'Kochi' },
    'JP-40': { ja: '福岡県', en: 'Fukuoka' },
    'JP-41': { ja: '佐賀県', en: 'Saga' },
    'JP-42': { ja: '長崎県', en: 'Nagasaki' },
    'JP-43': { ja: '熊本県', en: 'Kumamoto' },
    'JP-44': { ja: '大分県', en: 'Oita' },
    'JP-45': { ja: '宮崎県', en: 'Miyazaki' },
    'JP-46': { ja: '鹿児島県', en: 'Kagoshima' },
    'JP-47': { ja: '沖縄県', en: 'Okinawa' }
  };

  function formatReverseGeocodePlace(data, lang) {
    if (!data || typeof data !== 'object') return '';
    const addr = data.address && typeof data.address === 'object' ? data.address : {};
    const spotName = typeof data.name === 'string' ? data.name.trim() : '';
    const isoLvl4 =
      typeof addr['ISO3166-2-lvl4'] === 'string' ? addr['ISO3166-2-lvl4'].trim().toUpperCase() : '';
    const jpPref = JP_PREFECTURE_MAP[isoLvl4] || null;
    const isJapan =
      (typeof addr.country_code === 'string' && addr.country_code.toLowerCase() === 'jp') ||
      Boolean(jpPref);

    const combineSpotAndAddress = (addressStr) => {
      if (
        spotName &&
        addressStr &&
        !addressStr.includes(spotName) &&
        !spotName.includes(addressStr)
      ) {
        return sanitizePlaceName(`${spotName}|${addressStr}`);
      }
      if (addressStr) return sanitizePlaceName(addressStr);
      if (spotName) return sanitizePlaceName(spotName);
      return sanitizePlaceName(data.display_name || '');
    };

    const pushAddressPart = (
      list,
      val,
      { dedupeSubstring = false, replaceMoreSpecific = false } = {}
    ) => {
      const s = typeof val === 'string' ? val.trim() : '';
      if (!s) return;
      if (list.some((existing) => existing === s || (dedupeSubstring && existing.includes(s)))) {
        return;
      }
      if (replaceMoreSpecific) {
        const idx = list.findIndex((existing) => s.includes(existing));
        if (idx !== -1) {
          list[idx] = s;
          return;
        }
      }
      list.push(s);
    };

    if (lang === 'ja') {
      const parts = [];
      if (!isJapan) {
        pushAddressPart(parts, addr.country);
      }
      const prefecture = addr.province || addr.state || (jpPref ? jpPref.ja : '');
      pushAddressPart(parts, prefecture);
      pushAddressPart(parts, addr.county);
      pushAddressPart(parts, addr.city || addr.town || addr.village || addr.municipality);
      pushAddressPart(parts, addr.city_district);

      const localityParts = [];
      const locOpts = { dedupeSubstring: true, replaceMoreSpecific: true };
      pushAddressPart(localityParts, addr.suburb, locOpts);
      pushAddressPart(localityParts, addr.quarter, locOpts);
      pushAddressPart(localityParts, addr.neighbourhood, locOpts);
      pushAddressPart(localityParts, addr.hamlet, locOpts);
      if (localityParts.length === 0) {
        pushAddressPart(localityParts, addr.road);
      }
      for (const loc of localityParts) {
        pushAddressPart(parts, loc);
      }
      pushAddressPart(parts, addr.house_number);

      const addressStr = parts.length > 0 ? (isJapan ? parts.join('') : parts.join(' ')) : '';
      return combineSpotAndAddress(addressStr);
    }

    const enParts = [];
    const streetLine = [addr.house_number, addr.road]
      .filter((v) => typeof v === 'string' && v.trim())
      .map((v) => v.trim())
      .join(' ');
    pushAddressPart(enParts, streetLine);

    const enLocalities = [];
    const enLocOpts = { dedupeSubstring: true, replaceMoreSpecific: true };
    pushAddressPart(enLocalities, addr.neighbourhood, enLocOpts);
    pushAddressPart(enLocalities, addr.quarter, enLocOpts);
    pushAddressPart(enLocalities, addr.suburb, enLocOpts);
    pushAddressPart(enLocalities, addr.hamlet, enLocOpts);
    for (const loc of enLocalities) {
      pushAddressPart(enParts, loc);
    }

    pushAddressPart(enParts, addr.city_district);
    pushAddressPart(enParts, addr.city || addr.town || addr.village || addr.municipality);
    pushAddressPart(enParts, addr.county);
    const enState = addr.state || addr.province || (jpPref ? jpPref.en : '');
    pushAddressPart(enParts, enState);
    if (!isJapan) {
      pushAddressPart(enParts, addr.country);
    }

    const addressStr = enParts.length > 0 ? enParts.join(', ') : '';
    return combineSpotAndAddress(addressStr);
  }

  async function reverseGeocodeCoords(lat, lng, lang, { force = false } = {}) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || typeof fetch !== 'function') {
      return '';
    }
    const langKey = lang === 'en' ? 'en' : 'ja';
    const cacheKey = `${langKey}:${lat.toFixed(4)},${lng.toFixed(4)}`;
    if (!force && placeNameCache.has(cacheKey)) {
      return placeNameCache.get(cacheKey);
    }

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(() => controller.abort(), REVERSE_GEOCODE_TIMEOUT_MS)
      : null;

    try {
      const url =
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2` +
        `&lat=${encodeURIComponent(lat.toFixed(6))}` +
        `&lon=${encodeURIComponent(lng.toFixed(6))}` +
        `&zoom=18&addressdetails=1` +
        `&accept-language=${encodeURIComponent(langKey)}`;
      const res = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) return '';
      const data = await res.json().catch(() => null);
      const formatted = formatReverseGeocodePlace(data, langKey);
      if (formatted) {
        if (placeNameCache.size > 200) placeNameCache.clear();
        placeNameCache.set(cacheKey, formatted);
      }
      return formatted;
    } catch (_err) {
      return '';
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function sanitizeImageList(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((item) => typeof item === 'string' && IMAGE_DATA_URL_RE.test(item.trim()))
      .map((item) => item.trim())
      .slice(0, MAX_IMAGES_PER_MEMO);
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('IMAGE_LOAD_ERROR'));
      };
      img.src = objectUrl;
    });
  }

  async function compressImageFile(file) {
    if (!file || (file.type && !file.type.startsWith('image/'))) {
      throw new Error('IMAGE_INVALID_TYPE');
    }

    const img = await loadImageFromFile(file);
    const srcW = img.naturalWidth || img.width || 0;
    const srcH = img.naturalHeight || img.height || 0;
    if (srcW <= 0 || srcH <= 0) {
      throw new Error('IMAGE_LOAD_ERROR');
    }

    const encodeAtScale = (maxEdge, qualities) => {
      const ratio = Math.min(1, maxEdge / Math.max(srcW, srcH));
      const dstW = Math.max(1, Math.round(srcW * ratio));
      const dstH = Math.max(1, Math.round(srcH * ratio));

      const canvas = document.createElement('canvas');
      canvas.width = dstW;
      canvas.height = dstH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('IMAGE_LOAD_ERROR');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, dstW, dstH);
      ctx.drawImage(img, 0, 0, dstW, dstH);

      let best = '';
      for (const q of qualities) {
        const dataUrl = canvas.toDataURL('image/jpeg', q);
        best = dataUrl;
        if (dataUrl.length <= TARGET_IMAGE_DATA_URL_MAX_LEN) {
          return dataUrl;
        }
      }
      return best;
    };

    let result = encodeAtScale(MAX_IMAGE_EDGE_PX, [0.78, 0.65, 0.52, 0.4]);
    if (result.length > HARD_IMAGE_DATA_URL_MAX_LEN) {
      result = encodeAtScale(Math.round(MAX_IMAGE_EDGE_PX * 0.65), [0.6, 0.45, 0.35]);
    }
    if (result.length > HARD_IMAGE_DATA_URL_MAX_LEN || !IMAGE_DATA_URL_RE.test(result)) {
      throw new Error('IMAGE_TOO_LARGE');
    }
    return result;
  }

  /* ========================================================================
     5. Location Memo Map Application
     ======================================================================== */

  class LocationMemoApp {
    constructor() {
      this.audio = new SoftAudio();

      // Contract DOM references
      this.mapEl = document.getElementById('map');
      this.locateBtn = document.getElementById('locate-btn');
      this.watchBtn = document.getElementById('watch-btn');
      this.recordCurrentBtn = document.getElementById('record-current-btn');
      this.statusBar = document.getElementById('status-bar');
      this.memoCountEl = document.getElementById('memo-count');
      this.memoListEl = document.getElementById('memo-list');
      this.memoModal = document.getElementById('memo-modal');
      this.modalHeadingEl = document.getElementById('modal-heading');
      this.modalInfoEl = document.getElementById('modal-info');
      this.memoPlaceInputEl = document.getElementById('memo-place-input');
      this.refreshPlaceBtn = document.getElementById('refresh-place-btn');
      this.memoInputEl = document.getElementById('memo-input');
      this.memoImageInputEl = document.getElementById('memo-image-input');
      this.addImageBtn = document.getElementById('add-image-btn');
      this.imageDropzoneEl = document.getElementById('image-dropzone');
      this.modalImageCountEl = document.getElementById('modal-image-count');
      this.modalImageErrorEl = document.getElementById('modal-image-error');
      this.modalImagePreviewEl = document.getElementById('modal-image-preview');
      this.saveMemoBtn = document.getElementById('save-memo-btn');
      this.cancelModalBtn = document.getElementById('cancel-modal-btn');

      // Lightbox references
      this.lightboxEl = document.getElementById('image-lightbox');
      this.lightboxImgEl = document.getElementById('lightbox-img');
      this.lightboxCloseBtn = document.getElementById('lightbox-close-btn');
      this.lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
      this.lightboxNextBtn = document.getElementById('lightbox-next-btn');
      this.lightboxCounterEl = document.getElementById('lightbox-counter');

      // Auxiliary controls
      this.appShell = document.querySelector('.app-shell');
      this.tileSelect = document.getElementById('tile-select');
      this.accountBtn = document.getElementById('account-btn');
      this.logoutBtn = document.getElementById('logout-btn');
      this.storageModeBadge = document.getElementById('storage-mode-badge');
      this.langToggleBtn = document.getElementById('lang-toggle-btn');
      this.soundToggleBtn = document.getElementById('sound-toggle-btn');
      this.toggleChromeBtn = document.getElementById('toggle-chrome-btn');
      this.exportJsonBtn = document.getElementById('export-json-btn');
      this.memoSearchInputEl = document.getElementById('memo-search-input');
      this.memoSearchClearBtn = document.getElementById('memo-search-clear-btn');
      this.drawerShrinkBtn = document.getElementById('drawer-shrink-btn');
      this.drawerToggleBtn = document.getElementById('drawer-toggle-btn');
      this.drawerHandleBtn = document.getElementById('drawer-handle-btn');
      this.memoSidebar = document.querySelector('.memo-sidebar');

      // Application State
      this.lang = this.detectInitialLanguage();
      this.authUser =
        window.ScoreAPI && typeof window.ScoreAPI.getAuthUser === 'function'
          ? window.ScoreAPI.getAuthUser()
          : null;
      this.syncInFlight = false;
      this.syncSeq = 0;
      this.memos = this.isCloudMode() ? [] : this.loadMemos();
      this.currentPosition = null; // { lat, lng, accuracy }
      this.pendingDraft = null; // { createdAtIso, lat, lng, accuracy }
      this.editingMemoId = null; // non-null string when editing an existing memo
      this.placeFetchSeq = 0;
      this.placeEditedManually = false;
      this.searchQuery = '';
      this.pendingImages = []; // Array<string> of compressed data URLs
      this.imageProcessing = false;
      this.lightboxImages = [];
      this.lightboxIndex = 0;
      this.watchId = null;
      this.chromeHidden = false;
      this.drawerState = 'normal'; // 'collapsed' | 'normal' | 'expanded'
      this.lastStatusState = { key: 'status_init', vars: null, tone: 'normal' };

      // Leaflet instances
      this.map = null;
      this.tileLayer = null;
      this.currentMarker = null;
      this.accuracyCircle = null;
      this.savedMarkers = new Map();

      if (geoStore) {
        const savedTile = geoStore.getEnum('tile', ['osm', 'gsi_std', 'gsi_pale'], 'osm');
        this.tileSelect.value = savedTile;
      }
      if (this.soundToggleBtn) {
        this.soundToggleBtn.textContent = this.audio.enabled ? '🔊' : '🔇';
        this.soundToggleBtn.setAttribute('aria-pressed', this.audio.enabled ? 'true' : 'false');
      }

      this.applyLanguage(this.lang, false);
      this.initMap();
      this.bindEvents();
      this.renderAccountControls();
      if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
        window.PAudioUI.bindPortalBackLinks('location_memo_map');
      }
      if (window.I18N && typeof window.I18N.onChange === 'function') {
        window.I18N.onChange((newLang) => {
          if (newLang && newLang !== this.lang) {
            this.applyLanguage(newLang, false);
          }
        }, false);
      }
      if (window.ScoreAPI && typeof window.ScoreAPI.onAuthChange === 'function') {
        window.ScoreAPI.onAuthChange((user) => {
          this.handleAuthChange(user);
        }, false);
      }
      this.renderMemoList();
      this.renderSavedPins();
      this.setChromeHidden(false, false);
      this.setDrawerState('normal', false);

      if (this.isCloudMode()) {
        this.syncCloudMemos();
      }

      // GPS追従をデフォルトONで開始
      this.startWatchPosition({ silent: true });

      initAnalytics(this.lang);
      trackAnalytics('app_loaded', {
        saved_memo_count: this.memos.length,
        language: this.lang,
        storage_mode: this.isCloudMode() ? 'cloud' : 'local'
      });
    }

    /* ----------------------------------------------------------------------
       Account & Cloudflare D1 Cloud Sync
       ---------------------------------------------------------------------- */

    isCloudMode() {
      return Boolean(
        this.authUser &&
          window.ScoreAPI &&
          typeof window.ScoreAPI.isLoggedIn === 'function' &&
          window.ScoreAPI.isLoggedIn()
      );
    }

    renderAccountControls() {
      const loggedIn = this.isCloudMode();
      if (this.accountBtn) {
        if (loggedIn && this.authUser) {
          this.accountBtn.textContent = `👤 ${this.authUser.displayName}`;
          this.accountBtn.classList.add('is-logged-in');
          this.accountBtn.title = this.authUser.loginId ? `@${this.authUser.loginId}` : '';
        } else {
          this.accountBtn.textContent = this.t('account_login');
          this.accountBtn.classList.remove('is-logged-in');
          this.accountBtn.title = '';
        }
      }
      if (this.logoutBtn) {
        this.logoutBtn.hidden = !loggedIn;
        this.logoutBtn.textContent = this.t('account_logout');
      }
      if (this.storageModeBadge) {
        this.storageModeBadge.classList.toggle('is-cloud', loggedIn);
        if (loggedIn) {
          this.storageModeBadge.textContent = this.syncInFlight
            ? this.t('storage_syncing')
            : this.t('storage_cloud');
        } else {
          this.storageModeBadge.textContent = this.t('storage_local');
        }
      }
    }

    handleAuthChange(nextUser) {
      const prevId = this.authUser ? this.authUser.id : null;
      const nextId = nextUser ? nextUser.id : null;
      this.authUser = nextUser || null;
      this.renderAccountControls();

      if (this.isCloudMode()) {
        if (prevId !== nextId) {
          this.memos = [];
          this.renderMemoList();
          this.renderSavedPins();
        }
        this.syncCloudMemos();
      } else {
        this.syncSeq += 1;
        this.syncInFlight = false;
        this.memos = this.loadMemos();
        this.renderMemoList();
        this.renderSavedPins();
        this.renderAccountControls();
        if (prevId !== null) {
          this.setStatus('status_logged_out', null, 'normal');
        }
      }
    }

    async syncCloudMemos() {
      if (!this.isCloudMode() || !window.ScoreAPI || typeof window.ScoreAPI.fetchGeoMemos !== 'function') {
        return;
      }

      const seq = ++this.syncSeq;
      this.syncInFlight = true;
      this.renderAccountControls();
      this.setStatus('status_cloud_loading', null, 'loading');

      const res = await window.ScoreAPI.fetchGeoMemos({ limit: 500 });
      if (seq !== this.syncSeq) return;

      this.syncInFlight = false;
      this.renderAccountControls();

      if (!res || !res.ok) {
        if (res && res.code === 'UNAUTHORIZED') {
          return;
        }
        this.setStatus(
          'status_cloud_error',
          { reason: (res && res.error) || 'error' },
          'error'
        );
        return;
      }

      this.memos = (Array.isArray(res.memos) ? res.memos : [])
        .filter(
          (m) =>
            m &&
            typeof m.id === 'string' &&
            typeof m.lat === 'number' &&
            typeof m.lng === 'number'
        )
        .map((m) => {
          const images = sanitizeImageList(m.images);
          const fallbackText =
            images.length > 0 ? this.t('default_photo_memo_text') : this.t('default_memo_text');
          return {
            id: m.id,
            createdAtIso: m.createdAtIso || m.createdAt || new Date().toISOString(),
            createdAtLocal: formatDateLocal(m.createdAtIso || m.createdAt || new Date().toISOString(), this.lang),
            lat: m.lat,
            lng: m.lng,
            accuracy: Number.isFinite(Number(m.accuracy)) ? Math.round(Number(m.accuracy)) : 0,
            text: typeof m.text === 'string' && m.text.trim() ? m.text : fallbackText,
            placeName: sanitizePlaceName(m.placeName || ''),
            images
          };
        });

      this.renderMemoList();
      this.renderSavedPins();

      if (this.map && !this.currentPosition && this.memos.length > 0) {
        this.map.setView([this.memos[0].lat, this.memos[0].lng], 15);
      }

      this.setStatus('status_cloud_loaded', { count: this.memos.length }, 'success');
    }

    /* ----------------------------------------------------------------------
       Language (JA / EN) Detection & Live Switching
       ---------------------------------------------------------------------- */

    detectInitialLanguage() {
      if (window.I18N && typeof window.I18N.getLang === 'function') {
        return window.I18N.getLang();
      }
      const navLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
      return navLang.startsWith('en') ? 'en' : 'ja';
    }

    t(key, vars) {
      const dict = I18N_DICT[this.lang] || I18N_DICT.ja;
      let text = dict[key] !== undefined ? dict[key] : key;
      if (vars) {
        for (const k of Object.keys(vars)) {
          text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
        }
      }
      return text;
    }

    applyLanguage(lang, persist = true) {
      this.lang = lang === 'en' ? 'en' : 'ja';
      document.documentElement.lang = this.lang;
      document.body.dataset.lang = this.lang;
      document.title = this.t('page_title');

      if (persist && window.I18N && typeof window.I18N.setLang === 'function') {
        window.I18N.setLang(this.lang, { manual: true });
      }

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (key === 'watch_btn') {
          el.textContent = this.watchId !== null ? this.t('watch_btn_on') : this.t('watch_btn');
        } else if (key === 'drawer_expand') {
          if (this.drawerState === 'expanded') el.textContent = this.t('drawer_collapse');
          else if (this.drawerState === 'collapsed') el.textContent = this.t('drawer_restore');
          else el.textContent = this.t('drawer_expand');
        } else if (key === 'chrome_hide') {
          el.textContent = this.chromeHidden ? this.t('chrome_show') : this.t('chrome_hide');
        } else {
          el.textContent = this.t(key);
        }
      });

      this.langToggleBtn.textContent = this.t('lang_btn');
      this.memoInputEl.placeholder = this.t('memo_placeholder');
      if (this.memoPlaceInputEl) {
        this.memoPlaceInputEl.placeholder = this.t('place_placeholder');
      }
      if (this.memoSearchInputEl) {
        this.memoSearchInputEl.placeholder = this.t('search_placeholder');
      }

      // Re-render dynamic texts in active language
      this.renderAccountControls();
      this.setStatus(this.lastStatusState.key, this.lastStatusState.vars, this.lastStatusState.tone);
      this.renderMemoList();
      this.refreshSavedPopups();
      this.refreshCurrentMarkerTooltip();
      if (this.pendingDraft && this.memoModal.classList.contains('open')) {
        this.updateModalModeLabels();
        this.renderModalInfo();
        this.renderModalImagePreview();
      }
    }

    setStatus(key, vars = null, tone = 'normal') {
      this.lastStatusState = { key, vars, tone };
      this.statusBar.textContent = this.t(key, vars);
      this.statusBar.classList.remove('is-loading', 'is-success', 'is-error');
      if (tone === 'loading') this.statusBar.classList.add('is-loading');
      else if (tone === 'success') this.statusBar.classList.add('is-success');
      else if (tone === 'error') this.statusBar.classList.add('is-error');
    }

    /* ----------------------------------------------------------------------
       Leaflet Map Setup & Tile Switching
       ---------------------------------------------------------------------- */

    initMap() {
      if (typeof window.L === 'undefined') {
        this.setStatus('status_leaflet_missing', null, 'error');
        return;
      }

      const initialCenter = this.memos.length > 0
        ? [this.memos[0].lat, this.memos[0].lng]
        : DEFAULT_CENTER;
      const initialZoom = this.memos.length > 0 ? 15 : DEFAULT_ZOOM;

      this.map = window.L.map(this.mapEl, {
        center: initialCenter,
        zoom: initialZoom,
        zoomControl: true
      });

      this.setTileLayer(this.tileSelect.value || 'osm');
    }

    setTileLayer(tileKey) {
      if (!this.map || typeof window.L === 'undefined') return;
      const cfg = TILE_LAYERS[tileKey] || TILE_LAYERS.osm;
      if (this.tileLayer) {
        this.map.removeLayer(this.tileLayer);
      }
      this.tileLayer = window.L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: cfg.maxZoom
      }).addTo(this.map);
    }

    /* ----------------------------------------------------------------------
       Event Bindings
       ---------------------------------------------------------------------- */

    bindEvents() {
      this.locateBtn.addEventListener('click', () => {
        this.audio.unlock();
        this.locateOnce(false);
      });

      this.watchBtn.addEventListener('click', () => {
        this.audio.unlock();
        this.toggleWatchPosition();
      });

      this.recordCurrentBtn.addEventListener('click', () => {
        this.audio.unlock();
        if (this.currentPosition) {
          this.openMemoModal();
        } else {
          this.locateOnce(true);
        }
      });

      if (this.accountBtn) {
        this.accountBtn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playSoftClick();
          if (window.ScoreAPI && typeof window.ScoreAPI.openAuthModal === 'function') {
            if (this.isCloudMode() && typeof window.ScoreAPI.openMyScoresModal === 'function') {
              window.ScoreAPI.openMyScoresModal();
            } else {
              window.ScoreAPI.openAuthModal('login');
            }
          }
        });
      }

      if (this.logoutBtn) {
        this.logoutBtn.addEventListener('click', async () => {
          this.audio.unlock();
          this.audio.playSoftClick();
          if (window.ScoreAPI && typeof window.ScoreAPI.logout === 'function') {
            await window.ScoreAPI.logout();
          }
        });
      }

      this.tileSelect.addEventListener('change', () => {
        const key = this.tileSelect.value;
        if (geoStore) geoStore.setString('tile', key);
        this.setTileLayer(key);
        this.audio.playSoftClick();
        trackAnalytics('tile_changed', { tile: key, language: this.lang });
      });

      const bindGeoAction =
        window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
          ? window.PAudioUI.bindAction
          : (el, fn) => el && el.addEventListener('click', fn);

      bindGeoAction(
        this.langToggleBtn,
        () => {
          this.applyLanguage(this.lang === 'ja' ? 'en' : 'ja', true);
        },
        { cooldownMs: 180 }
      );

      bindGeoAction(
        this.soundToggleBtn,
        () => {
          this.audio.enabled = !this.audio.enabled;
          this.soundToggleBtn.textContent = this.audio.enabled ? '🔊' : '🔇';
          this.soundToggleBtn.setAttribute('aria-pressed', this.audio.enabled ? 'true' : 'false');
          if (this.audio.enabled) {
            this.audio.unlock();
            this.audio.playSoftClick();
          }
        },
        { cooldownMs: 180 }
      );

      this.exportJsonBtn.addEventListener('click', () => {
        this.audio.unlock();
        this.exportMemosJson();
      });

      if (this.memoSearchInputEl) {
        this.memoSearchInputEl.addEventListener('input', () => {
          this.searchQuery = this.memoSearchInputEl.value || '';
          if (this.memoSearchClearBtn) {
            this.memoSearchClearBtn.hidden = this.searchQuery.length === 0;
          }
          this.renderMemoList();
          this.syncPinVisibility();
        });
      }

      if (this.memoSearchClearBtn) {
        this.memoSearchClearBtn.addEventListener('click', () => {
          this.searchQuery = '';
          if (this.memoSearchInputEl) {
            this.memoSearchInputEl.value = '';
            this.memoSearchInputEl.focus();
          }
          this.memoSearchClearBtn.hidden = true;
          this.renderMemoList();
          this.syncPinVisibility();
        });
      }

      if (this.memoPlaceInputEl) {
        this.memoPlaceInputEl.addEventListener('input', () => {
          this.placeEditedManually = true;
        });
      }

      if (this.refreshPlaceBtn) {
        this.refreshPlaceBtn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playSoftClick();
          this.placeEditedManually = false;
          this.fetchPlaceNameForDraft({ force: true });
        });
      }

      if (this.toggleChromeBtn) {
        this.toggleChromeBtn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playSoftClick();
          this.setChromeHidden(!this.chromeHidden, true);
        });
      }

      if (this.drawerShrinkBtn) {
        this.drawerShrinkBtn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playSoftClick();
          this.setDrawerState('collapsed', true);
        });
      }

      this.drawerToggleBtn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playSoftClick();
        if (this.drawerState === 'collapsed') {
          this.setDrawerState('normal', true);
        } else if (this.drawerState === 'normal') {
          this.setDrawerState('expanded', true);
        } else {
          this.setDrawerState('normal', true);
        }
      });

      if (this.drawerHandleBtn) {
        let touchStartY = null;
        let swiped = false;

        this.drawerHandleBtn.addEventListener('click', () => {
          if (swiped) {
            swiped = false;
            return;
          }
          this.audio.unlock();
          this.audio.playSoftClick();
          if (this.drawerState === 'collapsed') {
            this.setDrawerState('normal', true);
          } else if (this.drawerState === 'normal') {
            this.setDrawerState('expanded', true);
          } else {
            this.setDrawerState('normal', true);
          }
        });

        this.drawerHandleBtn.addEventListener(
          'touchstart',
          (e) => {
            if (e.touches && e.touches.length === 1) {
              touchStartY = e.touches[0].clientY;
              swiped = false;
            }
          },
          { passive: true }
        );

        this.drawerHandleBtn.addEventListener(
          'touchend',
          (e) => {
            if (touchStartY === null || !e.changedTouches || e.changedTouches.length === 0) {
              touchStartY = null;
              return;
            }
            const deltaY = e.changedTouches[0].clientY - touchStartY;
            touchStartY = null;
            if (Math.abs(deltaY) >= 28) {
              swiped = true;
              this.audio.unlock();
              this.audio.playSoftClick();
              if (deltaY < 0) {
                // Upward swipe: collapsed -> normal -> expanded
                if (this.drawerState === 'collapsed') this.setDrawerState('normal', true);
                else if (this.drawerState === 'normal') this.setDrawerState('expanded', true);
              } else {
                // Downward swipe: expanded -> normal -> collapsed
                if (this.drawerState === 'expanded') this.setDrawerState('normal', true);
                else if (this.drawerState === 'normal') this.setDrawerState('collapsed', true);
              }
            }
          },
          { passive: true }
        );
      }

      // Modal actions
      this.saveMemoBtn.addEventListener('click', () => {
        this.audio.unlock();
        this.savePendingMemo();
      });

      this.cancelModalBtn.addEventListener('click', () => {
        this.closeMemoModal();
      });

      this.memoModal.addEventListener('click', (e) => {
        if (e.target === this.memoModal) {
          this.closeMemoModal();
        }
      });

      this.memoInputEl.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          this.savePendingMemo();
        }
      });

      // Image attachment actions (file picker, drag & drop, clipboard paste)
      if (this.addImageBtn && this.memoImageInputEl) {
        this.addImageBtn.addEventListener('click', () => {
          if (this.imageProcessing || this.pendingImages.length >= MAX_IMAGES_PER_MEMO) return;
          this.memoImageInputEl.value = '';
          this.memoImageInputEl.click();
        });

        this.memoImageInputEl.addEventListener('change', (e) => {
          const files = e.target && e.target.files ? Array.from(e.target.files) : [];
          if (files.length > 0) {
            this.handleImageFiles(files);
          }
          this.memoImageInputEl.value = '';
        });
      }

      if (this.imageDropzoneEl) {
        this.imageDropzoneEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          this.imageDropzoneEl.classList.add('is-dragover');
        });
        this.imageDropzoneEl.addEventListener('dragleave', () => {
          this.imageDropzoneEl.classList.remove('is-dragover');
        });
        this.imageDropzoneEl.addEventListener('drop', (e) => {
          e.preventDefault();
          this.imageDropzoneEl.classList.remove('is-dragover');
          const files = e.dataTransfer && e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
          if (files.length > 0) {
            this.handleImageFiles(files);
          }
        });
      }

      window.addEventListener('paste', (e) => {
        if (!this.memoModal.classList.contains('open')) return;
        const items = e.clipboardData && e.clipboardData.items ? Array.from(e.clipboardData.items) : [];
        const imageFiles = items
          .filter((item) => item.kind === 'file' && item.type && item.type.startsWith('image/'))
          .map((item) => item.getAsFile())
          .filter(Boolean);
        if (imageFiles.length > 0) {
          this.handleImageFiles(imageFiles);
        }
      });

      // Popup thumbnail & edit button click delegation
      if (this.mapEl) {
        this.mapEl.addEventListener('click', (e) => {
          if (!e.target || typeof e.target.closest !== 'function') return;

          const editBtn = e.target.closest('.popup-edit-btn');
          if (editBtn) {
            e.preventDefault();
            e.stopPropagation();
            const memoId = editBtn.getAttribute('data-memo-id');
            const memo = this.memos.find((m) => m.id === memoId);
            if (memo) {
              this.audio.unlock();
              this.audio.playSoftClick();
              this.openEditMemoModal(memo);
            }
            return;
          }

          const btn = e.target.closest('.popup-thumb-btn');
          if (!btn) return;
          e.preventDefault();
          e.stopPropagation();
          const memoId = btn.getAttribute('data-memo-id');
          const imgIdx = Number.parseInt(btn.getAttribute('data-image-index') || '0', 10);
          const memo = this.memos.find((m) => m.id === memoId);
          if (memo && Array.isArray(memo.images) && memo.images.length > 0) {
            this.openLightbox(memo.images, Number.isFinite(imgIdx) ? imgIdx : 0);
          }
        });
      }

      // Lightbox controls
      if (this.lightboxCloseBtn) {
        this.lightboxCloseBtn.addEventListener('click', () => this.closeLightbox());
      }
      if (this.lightboxPrevBtn) {
        this.lightboxPrevBtn.addEventListener('click', () => this.stepLightbox(-1));
      }
      if (this.lightboxNextBtn) {
        this.lightboxNextBtn.addEventListener('click', () => this.stepLightbox(1));
      }
      if (this.lightboxEl) {
        this.lightboxEl.addEventListener('click', (e) => {
          if (e.target === this.lightboxEl) {
            this.closeLightbox();
          }
        });
      }

      window.addEventListener('keydown', (e) => {
        if (this.lightboxEl && this.lightboxEl.classList.contains('open')) {
          if (e.key === 'Escape') {
            this.closeLightbox();
          } else if (e.key === 'ArrowLeft') {
            this.stepLightbox(-1);
          } else if (e.key === 'ArrowRight') {
            this.stepLightbox(1);
          }
          return;
        }
        if (e.key === 'Escape' && this.memoModal.classList.contains('open')) {
          this.closeMemoModal();
          return;
        }
        if (e.key === 'Escape' && this.drawerState === 'expanded') {
          this.setDrawerState('normal', true);
        }
      });

      window.addEventListener('resize', () => {
        if (this.map) this.map.invalidateSize();
      });
    }

    /* ----------------------------------------------------------------------
       Geolocation Acquisition & Continuous Follow
       ---------------------------------------------------------------------- */

    checkGeolocationSupport() {
      if (!('geolocation' in navigator)) {
        this.setStatus('err_geo_unsupported', null, 'error');
        return false;
      }
      const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
      if (!window.isSecureContext && !isLocalhost) {
        this.setStatus('err_insecure_context', null, 'error');
        return false;
      }
      return true;
    }

    locateOnce(openModalOnSuccess) {
      if (!this.checkGeolocationSupport()) return;

      this.setStatus('status_locating', null, 'loading');
      this.locateBtn.disabled = true;

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.locateBtn.disabled = false;
          this.handlePositionUpdate(pos, true);
          this.audio.playLocateSuccess();
          trackAnalytics('locate_success', {
            accuracy_m: Math.round(pos.coords.accuracy || 0),
            language: this.lang
          });
          if (openModalOnSuccess) {
            this.openMemoModal();
          }
        },
        (err) => {
          this.locateBtn.disabled = false;
          this.handleGeolocationError(err);
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 5000
        }
      );
    }

    startWatchPosition({ silent = false } = {}) {
      if (this.watchId !== null) return true;
      if (!this.checkGeolocationSupport()) return false;

      if (!silent || !this.syncInFlight) {
        this.setStatus('status_locating', null, 'loading');
      }

      this.watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const isFirst = !this.currentPosition;
          this.handlePositionUpdate(pos, isFirst);
          if (isFirst && !silent) this.audio.playLocateSuccess();
        },
        (err) => {
          if (err && err.code === 1) {
            this.stopWatchPosition({ silent: true });
          }
          this.handleGeolocationError(err);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 3000
        }
      );

      this.watchBtn.classList.add('is-watching');
      this.watchBtn.setAttribute('aria-pressed', 'true');
      const span = this.watchBtn.querySelector('[data-i18n="watch_btn"]');
      if (span) span.textContent = this.t('watch_btn_on');
      if (!silent) {
        this.setStatus('status_watch_on', null, 'success');
        this.audio.playSoftClick();
      }
      return true;
    }

    stopWatchPosition({ silent = false } = {}) {
      if (this.watchId !== null) {
        navigator.geolocation.clearWatch(this.watchId);
        this.watchId = null;
      }
      this.watchBtn.classList.remove('is-watching');
      this.watchBtn.setAttribute('aria-pressed', 'false');
      const span = this.watchBtn.querySelector('[data-i18n="watch_btn"]');
      if (span) span.textContent = this.t('watch_btn');
      if (!silent) {
        this.setStatus('status_watch_off', null, 'normal');
        this.audio.playSoftClick();
      }
    }

    toggleWatchPosition() {
      if (this.watchId !== null) {
        this.stopWatchPosition({ silent: false });
        return;
      }
      this.startWatchPosition({ silent: false });
    }

    handlePositionUpdate(pos, shouldFly) {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const accuracy = Math.round(pos.coords.accuracy || 0);
      this.currentPosition = { lat, lng, accuracy };

      this.setStatus('status_located', { acc: accuracy }, 'success');

      if (!this.map || typeof window.L === 'undefined') return;

      const latLng = [lat, lng];

      if (!this.currentMarker) {
        const gpsIcon = window.L.divIcon({
          className: 'gps-icon-wrap',
          html: '<div class="gps-marker" role="button" aria-label="Current location"></div>',
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });

        this.currentMarker = window.L.marker(latLng, {
          icon: gpsIcon,
          zIndexOffset: 600
        }).addTo(this.map);

        this.currentMarker.bindTooltip(this.t('gps_tooltip'), {
          direction: 'top',
          offset: [0, -14]
        });

        // Core requirement: tapping the current location marker opens the memo modal
        this.currentMarker.on('click', () => {
          this.audio.unlock();
          this.audio.playSoftClick();
          this.openMemoModal();
        });
      } else {
        this.currentMarker.setLatLng(latLng);
      }

      if (!this.accuracyCircle) {
        this.accuracyCircle = window.L.circle(latLng, {
          radius: Math.max(8, accuracy),
          color: '#0ea5e9',
          weight: 1.5,
          fillColor: '#38bdf8',
          fillOpacity: 0.16,
          interactive: false
        }).addTo(this.map);
      } else {
        this.accuracyCircle.setLatLng(latLng);
        this.accuracyCircle.setRadius(Math.max(8, accuracy));
      }

      if (shouldFly) {
        this.map.flyTo(latLng, Math.max(this.map.getZoom(), 16), {
          duration: 0.85
        });
      } else if (this.watchId !== null) {
        this.map.panTo(latLng, { animate: true });
      }
    }

    refreshCurrentMarkerTooltip() {
      if (this.currentMarker) {
        this.currentMarker.setTooltipContent(this.t('gps_tooltip'));
      }
    }

    handleGeolocationError(err) {
      let key = 'err_unknown';
      if (err && err.code === 1) key = 'err_permission_denied';
      else if (err && err.code === 2) key = 'err_position_unavailable';
      else if (err && err.code === 3) key = 'err_timeout';

      this.setStatus(key, null, 'error');
      trackAnalytics('locate_error', {
        error_code: err ? err.code : -1,
        language: this.lang
      });
    }

    /* ----------------------------------------------------------------------
       Memo Recording Modal (.open Class Control)
       ---------------------------------------------------------------------- */

    updateModalModeLabels() {
      const isEdit = Boolean(this.editingMemoId);
      if (this.modalHeadingEl) {
        this.modalHeadingEl.textContent = isEdit
          ? this.t('modal_edit_title')
          : this.t('modal_title');
      }
      if (this.saveMemoBtn) {
        this.saveMemoBtn.textContent = isEdit ? this.t('update_btn') : this.t('save_btn');
      }
    }

    openMemoModal() {
      if (!this.currentPosition) {
        this.locateOnce(true);
        return;
      }

      const nowIso = new Date().toISOString();
      this.editingMemoId = null;
      this.pendingDraft = {
        createdAtIso: nowIso,
        lat: this.currentPosition.lat,
        lng: this.currentPosition.lng,
        accuracy: this.currentPosition.accuracy
      };
      this.pendingImages = [];
      this.imageProcessing = false;
      this.placeEditedManually = false;
      this.setModalImageError('');

      this.updateModalModeLabels();
      this.renderModalInfo();
      this.renderModalImagePreview();
      if (this.memoPlaceInputEl) {
        this.memoPlaceInputEl.value = '';
        this.memoPlaceInputEl.placeholder = this.t('place_placeholder');
      }
      this.memoInputEl.value = '';
      if (this.memoImageInputEl) this.memoImageInputEl.value = '';
      this.memoModal.classList.add('open');
      this.memoModal.setAttribute('aria-hidden', 'false');
      this.fetchPlaceNameForDraft({ force: false });
      setTimeout(() => this.memoInputEl.focus(), 60);
    }

    openEditMemoModal(memo) {
      if (!memo || typeof memo.id !== 'string') return;

      const existingPlace = sanitizePlaceName(memo.placeName || '');
      this.editingMemoId = memo.id;
      this.pendingDraft = {
        createdAtIso: memo.createdAtIso,
        lat: memo.lat,
        lng: memo.lng,
        accuracy: Number.isFinite(Number(memo.accuracy)) ? Math.round(Number(memo.accuracy)) : 0
      };
      this.pendingImages = sanitizeImageList(memo.images);
      this.imageProcessing = false;
      this.placeEditedManually = Boolean(existingPlace);
      this.setModalImageError('');

      this.updateModalModeLabels();
      this.renderModalInfo();
      this.renderModalImagePreview();
      if (this.memoPlaceInputEl) {
        this.memoPlaceInputEl.value = existingPlace;
        this.memoPlaceInputEl.placeholder = this.t('place_placeholder');
      }
      this.memoInputEl.value = typeof memo.text === 'string' ? memo.text : '';
      if (this.memoImageInputEl) this.memoImageInputEl.value = '';
      this.memoModal.classList.add('open');
      this.memoModal.setAttribute('aria-hidden', 'false');
      if (!existingPlace) {
        this.fetchPlaceNameForDraft({ force: false });
      }
      setTimeout(() => {
        this.memoInputEl.focus();
        const len = this.memoInputEl.value.length;
        try {
          this.memoInputEl.setSelectionRange(len, len);
        } catch (_err) {
          // Ignore selection errors
        }
      }, 60);
    }

    async fetchPlaceNameForDraft({ force = false } = {}) {
      if (!this.pendingDraft || !this.memoPlaceInputEl) return;
      const draft = this.pendingDraft;
      const seq = ++this.placeFetchSeq;

      this.memoPlaceInputEl.placeholder = this.t('place_fetching');
      if (this.refreshPlaceBtn) this.refreshPlaceBtn.disabled = true;

      try {
        const place = await reverseGeocodeCoords(draft.lat, draft.lng, this.lang, { force });
        if (seq !== this.placeFetchSeq || !this.pendingDraft) return;
        if (place && (!this.placeEditedManually || force)) {
          this.memoPlaceInputEl.value = place;
        }
      } finally {
        if (seq === this.placeFetchSeq) {
          if (this.memoPlaceInputEl) {
            this.memoPlaceInputEl.placeholder = this.t('place_placeholder');
          }
          if (this.refreshPlaceBtn) this.refreshPlaceBtn.disabled = false;
        }
      }
    }

    renderModalInfo() {
      if (!this.pendingDraft) return;
      const d = this.pendingDraft;
      const localTime = formatDateLocal(d.createdAtIso, this.lang);
      this.modalInfoEl.innerHTML = [
        `<div><strong>${escapeHtml(this.t('modal_datetime_label'))}:</strong> ${escapeHtml(localTime)}</div>`,
        `<div><strong>${escapeHtml(this.t('modal_coords_label'))}:</strong> ${escapeHtml(formatCoords(d.lat, d.lng))} (${escapeHtml(this.t('modal_acc_label'))} ±${d.accuracy}m)</div>`
      ].join('');
    }

    setModalImageError(message) {
      if (!this.modalImageErrorEl) return;
      if (message) {
        this.modalImageErrorEl.textContent = message;
        this.modalImageErrorEl.hidden = false;
      } else {
        this.modalImageErrorEl.textContent = '';
        this.modalImageErrorEl.hidden = true;
      }
    }

    renderModalImagePreview() {
      if (this.modalImageCountEl) {
        this.modalImageCountEl.textContent = this.imageProcessing
          ? this.t('image_processing')
          : `${this.pendingImages.length} / ${MAX_IMAGES_PER_MEMO}`;
      }
      if (this.addImageBtn) {
        this.addImageBtn.disabled =
          this.imageProcessing || this.pendingImages.length >= MAX_IMAGES_PER_MEMO;
      }
      if (!this.modalImagePreviewEl) return;

      this.modalImagePreviewEl.innerHTML = '';
      if (this.pendingImages.length === 0) {
        this.modalImagePreviewEl.hidden = true;
        return;
      }

      this.modalImagePreviewEl.hidden = false;
      const frag = document.createDocumentFragment();
      this.pendingImages.forEach((dataUrl, idx) => {
        const item = document.createElement('div');
        item.className = 'image-preview-item';

        const img = document.createElement('img');
        img.className = 'image-preview-img';
        img.src = dataUrl;
        img.alt = this.t('image_alt', { index: idx + 1 });

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'image-preview-remove';
        removeBtn.setAttribute('aria-label', this.t('image_remove_label'));
        removeBtn.textContent = '✕';
        removeBtn.addEventListener('click', () => {
          this.pendingImages.splice(idx, 1);
          this.setModalImageError('');
          this.renderModalImagePreview();
        });

        item.appendChild(img);
        item.appendChild(removeBtn);
        frag.appendChild(item);
      });

      this.modalImagePreviewEl.appendChild(frag);
    }

    async handleImageFiles(files) {
      if (!Array.isArray(files) || files.length === 0) return;
      if (this.imageProcessing) return;

      const remaining = MAX_IMAGES_PER_MEMO - this.pendingImages.length;
      if (remaining <= 0) {
        this.setModalImageError(this.t('image_limit_exceeded', { max: MAX_IMAGES_PER_MEMO }));
        return;
      }

      const targets = files.slice(0, remaining);
      let errorMsg =
        files.length > remaining
          ? this.t('image_limit_exceeded', { max: MAX_IMAGES_PER_MEMO })
          : '';

      this.imageProcessing = true;
      if (this.saveMemoBtn) this.saveMemoBtn.disabled = true;
      this.renderModalImagePreview();

      try {
        for (const file of targets) {
          try {
            const compressed = await compressImageFile(file);
            if (this.pendingImages.length < MAX_IMAGES_PER_MEMO) {
              this.pendingImages.push(compressed);
            }
          } catch (err) {
            const code = err && err.message ? err.message : '';
            if (code === 'IMAGE_INVALID_TYPE') {
              errorMsg = this.t('image_invalid_type');
            } else if (code === 'IMAGE_TOO_LARGE') {
              errorMsg = this.t('image_too_large');
            } else {
              errorMsg = this.t('image_load_error');
            }
          }
        }
      } finally {
        this.imageProcessing = false;
        if (this.saveMemoBtn) this.saveMemoBtn.disabled = false;
        this.setModalImageError(errorMsg);
        this.renderModalImagePreview();
      }
    }

    closeMemoModal() {
      this.memoModal.classList.remove('open');
      this.memoModal.setAttribute('aria-hidden', 'true');
      this.placeFetchSeq += 1;
      this.placeEditedManually = false;
      this.editingMemoId = null;
      this.pendingDraft = null;
      this.pendingImages = [];
      this.imageProcessing = false;
      if (this.memoPlaceInputEl) this.memoPlaceInputEl.value = '';
      if (this.refreshPlaceBtn) this.refreshPlaceBtn.disabled = false;
      this.setModalImageError('');
      this.updateModalModeLabels();
      this.renderModalImagePreview();
    }

    async savePendingMemo() {
      if (!this.pendingDraft || this.imageProcessing) return;
      if (this.saveMemoBtn && this.saveMemoBtn.disabled) return;

      const isEdit = Boolean(this.editingMemoId);
      const targetId = isEdit
        ? this.editingMemoId
        : `memo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      const rawText = this.memoInputEl.value.trim();
      const placeName = sanitizePlaceName(
        this.memoPlaceInputEl ? this.memoPlaceInputEl.value : ''
      );
      const images = this.pendingImages.slice(0, MAX_IMAGES_PER_MEMO);
      const memoText =
        rawText ||
        (images.length > 0 ? this.t('default_photo_memo_text') : this.t('default_memo_text'));
      const createdAtLocal = formatDateLocal(this.pendingDraft.createdAtIso, this.lang);

      const newMemo = {
        id: targetId,
        createdAtIso: this.pendingDraft.createdAtIso,
        createdAtLocal,
        lat: this.pendingDraft.lat,
        lng: this.pendingDraft.lng,
        accuracy: this.pendingDraft.accuracy,
        text: memoText,
        placeName,
        images
      };

      const applySavedMemoToState = (memoObj) => {
        if (isEdit) {
          const idx = this.memos.findIndex((m) => m.id === memoObj.id);
          if (idx !== -1) {
            this.memos[idx] = memoObj;
          } else {
            this.memos.unshift(memoObj);
          }
          const marker = this.savedMarkers.get(memoObj.id);
          if (marker) {
            marker.setPopupContent(this.buildPopupHtml(memoObj));
          } else {
            this.addSavedPin(memoObj, false);
          }
        } else {
          this.memos.unshift(memoObj);
          this.addSavedPin(memoObj, true);
        }
      };

      if (this.isCloudMode() && window.ScoreAPI && typeof window.ScoreAPI.createGeoMemo === 'function') {
        if (this.saveMemoBtn) this.saveMemoBtn.disabled = true;
        this.setStatus('status_cloud_saving', null, 'loading');
        try {
          const res = await window.ScoreAPI.createGeoMemo(newMemo);
          if (!res || !res.ok) {
            if (!res || res.code !== 'UNAUTHORIZED') {
              this.setStatus(
                'status_cloud_save_error',
                { reason: (res && res.error) || 'error' },
                'error'
              );
            }
            return;
          }
          const saved = res.memo || newMemo;
          const savedImages = sanitizeImageList(saved.images !== undefined ? saved.images : images);
          const savedMemo = {
            id: saved.id || newMemo.id,
            createdAtIso: saved.createdAtIso || newMemo.createdAtIso,
            createdAtLocal: formatDateLocal(saved.createdAtIso || newMemo.createdAtIso, this.lang),
            lat: Number.isFinite(Number(saved.lat)) ? Number(saved.lat) : newMemo.lat,
            lng: Number.isFinite(Number(saved.lng)) ? Number(saved.lng) : newMemo.lng,
            accuracy: Number.isFinite(Number(saved.accuracy)) ? Math.round(Number(saved.accuracy)) : newMemo.accuracy,
            text: typeof saved.text === 'string' && saved.text.trim() ? saved.text : memoText,
            placeName: sanitizePlaceName(saved.placeName !== undefined ? saved.placeName : placeName),
            images: savedImages
          };

          applySavedMemoToState(savedMemo);
          this.renderMemoList();
          this.syncPinVisibility();
          this.closeMemoModal();
          this.audio.playMemoSaved();
          this.setStatus(
            isEdit ? 'status_cloud_updated' : 'status_cloud_saved',
            isEdit ? null : { count: this.memos.length },
            'success'
          );

          trackAnalytics(isEdit ? 'memo_updated' : 'memo_saved', {
            total_memos: this.memos.length,
            has_custom_text: rawText.length > 0,
            image_count: savedImages.length,
            storage_mode: 'cloud',
            language: this.lang
          });
        } finally {
          if (this.saveMemoBtn) this.saveMemoBtn.disabled = false;
        }
        return;
      }

      const prevMemoIdx = isEdit ? this.memos.findIndex((m) => m.id === targetId) : -1;
      const prevMemoCopy = prevMemoIdx !== -1 ? this.memos[prevMemoIdx] : null;

      if (isEdit && prevMemoIdx !== -1) {
        this.memos[prevMemoIdx] = newMemo;
      } else {
        this.memos.unshift(newMemo);
      }

      const persisted = this.persistMemos();
      if (!persisted) {
        if (isEdit && prevMemoIdx !== -1 && prevMemoCopy) {
          this.memos[prevMemoIdx] = prevMemoCopy;
        } else {
          this.memos.shift();
        }
        this.setModalImageError(this.t('status_storage_quota_error'));
        this.setStatus('status_storage_quota_error', null, 'error');
        return;
      }

      if (isEdit) {
        const marker = this.savedMarkers.get(newMemo.id);
        if (marker) {
          marker.setPopupContent(this.buildPopupHtml(newMemo));
        } else {
          this.addSavedPin(newMemo, false);
        }
      } else {
        this.addSavedPin(newMemo, true);
      }

      this.renderMemoList();
      this.syncPinVisibility();
      this.closeMemoModal();

      this.audio.playMemoSaved();
      this.setStatus(
        isEdit ? 'status_updated' : 'status_saved',
        isEdit ? null : { count: this.memos.length },
        'success'
      );

      trackAnalytics(isEdit ? 'memo_updated' : 'memo_saved', {
        total_memos: this.memos.length,
        has_custom_text: rawText.length > 0,
        image_count: images.length,
        storage_mode: 'local',
        language: this.lang
      });
    }

    /* ----------------------------------------------------------------------
       LocalStorage Persistence, Pins, List & JSON Export
       ---------------------------------------------------------------------- */

    loadMemos() {
      const filterValid = (arr) =>
        Array.isArray(arr)
          ? arr
              .filter(
                (m) =>
                  m &&
                  typeof m.id === 'string' &&
                  typeof m.lat === 'number' &&
                  typeof m.lng === 'number'
              )
              .map((m) =>
                Object.assign({}, m, {
                  placeName: sanitizePlaceName(m.placeName || ''),
                  images: sanitizeImageList(m.images)
                })
              )
          : [];

      if (geoStore) {
        const parsed = geoStore.getJSON('memos', [], {
          legacyKeys: [LEGACY_STORAGE_KEY]
        });
        return filterValid(parsed);
      }

      try {
        const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (!raw) return [];
        return filterValid(JSON.parse(raw));
      } catch (_err) {
        return [];
      }
    }

    persistMemos() {
      const serialized = JSON.stringify(this.memos);
      const storageKey = geoStore ? 'v1:geo:memos' : LEGACY_STORAGE_KEY;
      try {
        localStorage.setItem(storageKey, serialized);
        if (geoStore) {
          geoStore.setJSON('memos', this.memos);
        }
        return true;
      } catch (err) {
        if (err && (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014)) {
          return false;
        }
        // Private browsing / storage disabled fallback via PStorage memory map
        if (geoStore) {
          geoStore.setJSON('memos', this.memos);
          return true;
        }
        return false;
      }
    }

    buildPopupHtml(memo) {
      const displayTime = formatDateLocal(memo.createdAtIso, this.lang);
      const placeName = sanitizePlaceName(memo.placeName || '');
      const placeHtml = placeName
        ? `<div class="popup-place">📌 ${escapeHtml(placeName)}</div>`
        : '';
      const images = sanitizeImageList(memo.images);
      let imagesHtml = '';
      if (images.length > 0) {
        const countClass = `count-${Math.min(3, images.length)}`;
        const thumbs = images
          .map(
            (src, idx) => `
              <button type="button" class="popup-thumb-btn" data-memo-id="${escapeHtml(memo.id)}" data-image-index="${idx}">
                <img class="popup-thumb-img" src="${escapeHtml(src)}" alt="${escapeHtml(this.t('image_alt', { index: idx + 1 }))}" loading="lazy" />
              </button>
            `
          )
          .join('');
        imagesHtml = `<div class="popup-images ${countClass}">${thumbs}</div>`;
      }
      return `
        <div class="popup-card">
          <div class="popup-time">🕒 ${escapeHtml(displayTime)}</div>
          ${placeHtml}
          <div class="popup-coords">📍 ${escapeHtml(formatCoords(memo.lat, memo.lng))}</div>
          <div class="popup-body">${escapeHtml(memo.text)}</div>
          ${imagesHtml}
          <div class="popup-actions">
            <button type="button" class="popup-edit-btn" data-memo-id="${escapeHtml(memo.id)}">✏️ ${escapeHtml(this.t('item_edit'))}</button>
          </div>
        </div>
      `;
    }

    openLightbox(images, startIndex = 0) {
      if (!this.lightboxEl || !this.lightboxImgEl) return;
      const valid = sanitizeImageList(images);
      if (valid.length === 0) return;

      this.lightboxImages = valid;
      this.lightboxIndex = Math.max(0, Math.min(valid.length - 1, startIndex));
      this.renderLightbox();
      this.lightboxEl.classList.add('open');
      this.lightboxEl.setAttribute('aria-hidden', 'false');
    }

    renderLightbox() {
      if (!this.lightboxImgEl || this.lightboxImages.length === 0) return;
      const total = this.lightboxImages.length;
      const current = this.lightboxImages[this.lightboxIndex];
      this.lightboxImgEl.src = current;
      this.lightboxImgEl.alt = this.t('image_alt', { index: this.lightboxIndex + 1 });

      const showNav = total > 1;
      if (this.lightboxPrevBtn) this.lightboxPrevBtn.hidden = !showNav;
      if (this.lightboxNextBtn) this.lightboxNextBtn.hidden = !showNav;
      if (this.lightboxCounterEl) {
        this.lightboxCounterEl.hidden = !showNav;
        this.lightboxCounterEl.textContent = `${this.lightboxIndex + 1} / ${total}`;
      }
    }

    stepLightbox(delta) {
      if (this.lightboxImages.length <= 1) return;
      const total = this.lightboxImages.length;
      this.lightboxIndex = (this.lightboxIndex + delta + total) % total;
      this.renderLightbox();
    }

    closeLightbox() {
      if (!this.lightboxEl) return;
      this.lightboxEl.classList.remove('open');
      this.lightboxEl.setAttribute('aria-hidden', 'true');
      if (this.lightboxImgEl) this.lightboxImgEl.src = '';
      this.lightboxImages = [];
      this.lightboxIndex = 0;
    }

    renderSavedPins() {
      if (!this.map || typeof window.L === 'undefined') return;
      for (const marker of this.savedMarkers.values()) {
        this.map.removeLayer(marker);
      }
      this.savedMarkers.clear();

      for (const memo of this.memos) {
        this.addSavedPin(memo, false);
      }
      this.syncPinVisibility();
    }

    getFilteredMemos() {
      const q = (this.searchQuery || '').trim().toLowerCase();
      if (!q) return this.memos;
      const tokens = q.split(/\s+/).filter(Boolean);
      if (tokens.length === 0) return this.memos;

      return this.memos.filter((memo) => {
        const haystack = [
          memo.placeName || '',
          memo.text || '',
          formatDateLocal(memo.createdAtIso, this.lang),
          formatCoords(memo.lat, memo.lng)
        ]
          .join(' ')
          .toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      });
    }

    syncPinVisibility() {
      if (!this.map) return;
      const visibleIds = new Set(this.getFilteredMemos().map((m) => m.id));
      for (const [id, marker] of this.savedMarkers.entries()) {
        const shouldShow = visibleIds.has(id);
        const isShown = this.map.hasLayer(marker);
        if (shouldShow && !isShown) {
          marker.addTo(this.map);
        } else if (!shouldShow && isShown) {
          this.map.removeLayer(marker);
        }
      }
    }

    addSavedPin(memo, openPopupNow) {
      if (!this.map || typeof window.L === 'undefined') return;

      const pinIcon = window.L.divIcon({
        className: 'pin-icon-wrap',
        html: '<div class="saved-pin-marker"></div>',
        iconSize: [26, 26],
        iconAnchor: [13, 26],
        popupAnchor: [0, -24]
      });

      const marker = window.L.marker([memo.lat, memo.lng], {
        icon: pinIcon
      }).addTo(this.map);

      marker.bindPopup(this.buildPopupHtml(memo));
      this.savedMarkers.set(memo.id, marker);

      if (openPopupNow) {
        marker.openPopup();
      }
    }

    refreshSavedPopups() {
      for (const memo of this.memos) {
        const marker = this.savedMarkers.get(memo.id);
        if (marker) {
          marker.setPopupContent(this.buildPopupHtml(memo));
        }
      }
    }

    renderMemoList() {
      const filteredMemos = this.getFilteredMemos();
      const isSearching = (this.searchQuery || '').trim().length > 0;
      this.memoCountEl.textContent = isSearching
        ? `${filteredMemos.length}/${this.memos.length}`
        : String(this.memos.length);
      this.memoListEl.innerHTML = '';

      if (this.memos.length === 0) {
        const li = document.createElement('li');
        li.className = 'memo-empty';
        li.textContent = this.t('memo_empty');
        this.memoListEl.appendChild(li);
        return;
      }

      if (filteredMemos.length === 0) {
        const li = document.createElement('li');
        li.className = 'memo-empty';
        li.textContent = this.t('memo_search_empty', { query: this.searchQuery.trim() });
        this.memoListEl.appendChild(li);
        return;
      }

      const frag = document.createDocumentFragment();
      for (const memo of filteredMemos) {
        const li = document.createElement('li');
        li.className = 'memo-item';
        li.dataset.memoId = memo.id;

        const top = document.createElement('div');
        top.className = 'memo-item-top';

        const timeEl = document.createElement('span');
        timeEl.className = 'memo-time';
        timeEl.textContent = formatDateLocal(memo.createdAtIso, this.lang);

        const coordsEl = document.createElement('span');
        coordsEl.className = 'memo-coords';
        coordsEl.textContent = formatCoords(memo.lat, memo.lng);

        top.appendChild(timeEl);
        top.appendChild(coordsEl);

        li.appendChild(top);

        const placeName = sanitizePlaceName(memo.placeName || '');
        if (placeName) {
          const placeEl = document.createElement('div');
          placeEl.className = 'memo-place';
          placeEl.textContent = `📌 ${placeName}`;
          li.appendChild(placeEl);
        }

        const textEl = document.createElement('p');
        textEl.className = 'memo-text';
        textEl.textContent = memo.text;

        li.appendChild(textEl);

        const images = sanitizeImageList(memo.images);
        if (images.length > 0) {
          const imagesWrap = document.createElement('div');
          imagesWrap.className = `memo-images count-${Math.min(3, images.length)}`;
          images.forEach((src, idx) => {
            const thumbBtn = document.createElement('button');
            thumbBtn.type = 'button';
            thumbBtn.className = 'memo-thumb-btn';
            thumbBtn.setAttribute('aria-label', this.t('image_alt', { index: idx + 1 }));

            const imgEl = document.createElement('img');
            imgEl.className = 'memo-thumb-img';
            imgEl.src = src;
            imgEl.alt = this.t('image_alt', { index: idx + 1 });
            imgEl.loading = 'lazy';

            thumbBtn.appendChild(imgEl);
            thumbBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              this.audio.unlock();
              this.audio.playSoftClick();
              this.openLightbox(images, idx);
            });
            imagesWrap.appendChild(thumbBtn);
          });
          li.appendChild(imagesWrap);
        }

        const actions = document.createElement('div');
        actions.className = 'memo-item-actions';

        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'item-btn';
        jumpBtn.textContent = `📍 ${this.t('item_jump')}`;
        jumpBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.audio.unlock();
          this.jumpToMemo(memo);
        });

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'item-btn edit-btn';
        editBtn.textContent = `✏️ ${this.t('item_edit')}`;
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.audio.unlock();
          this.audio.playSoftClick();
          this.openEditMemoModal(memo);
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'item-btn delete-btn';
        delBtn.textContent = `🗑 ${this.t('item_delete')}`;
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.audio.unlock();
          this.deleteMemo(memo.id);
        });

        actions.appendChild(jumpBtn);
        actions.appendChild(editBtn);
        actions.appendChild(delBtn);

        li.appendChild(actions);

        li.addEventListener('click', () => {
          this.audio.unlock();
          this.jumpToMemo(memo);
        });

        frag.appendChild(li);
      }

      this.memoListEl.appendChild(frag);
    }

    setChromeHidden(hidden, invalidate = true) {
      this.chromeHidden = Boolean(hidden);
      if (this.appShell) {
        this.appShell.classList.toggle('chrome-hidden', this.chromeHidden);
      }
      if (this.toggleChromeBtn) {
        this.toggleChromeBtn.setAttribute('aria-pressed', this.chromeHidden ? 'true' : 'false');
        this.toggleChromeBtn.classList.toggle('is-active', this.chromeHidden);
        const icon = this.toggleChromeBtn.querySelector('.chrome-toggle-icon');
        if (icon) icon.textContent = this.chromeHidden ? '▼' : '▲';
        const label = this.toggleChromeBtn.querySelector('[data-i18n="chrome_hide"]');
        if (label) {
          label.textContent = this.chromeHidden ? this.t('chrome_show') : this.t('chrome_hide');
        }
      }
      if (invalidate && this.map) {
        this.map.invalidateSize();
        setTimeout(() => {
          if (this.map) this.map.invalidateSize();
        }, 120);
      }
    }

    setDrawerState(nextState, invalidate = true) {
      const state =
        nextState === 'collapsed' || nextState === 'expanded' ? nextState : 'normal';
      this.drawerState = state;

      if (this.memoSidebar) {
        this.memoSidebar.classList.toggle('collapsed', state === 'collapsed');
        this.memoSidebar.classList.toggle('expanded', state === 'expanded');
      }

      if (this.drawerShrinkBtn) {
        this.drawerShrinkBtn.hidden = state === 'collapsed';
      }

      if (this.drawerToggleBtn) {
        this.drawerToggleBtn.setAttribute('aria-expanded', state === 'expanded' ? 'true' : 'false');
        const icon = this.drawerToggleBtn.querySelector('.drawer-toggle-icon');
        if (icon) {
          if (state === 'expanded') icon.textContent = '⤡';
          else if (state === 'collapsed') icon.textContent = '▲';
          else icon.textContent = '⤢';
        }
        const label = this.drawerToggleBtn.querySelector('[data-i18n="drawer_expand"]');
        if (label) {
          if (state === 'expanded') label.textContent = this.t('drawer_collapse');
          else if (state === 'collapsed') label.textContent = this.t('drawer_restore');
          else label.textContent = this.t('drawer_expand');
        }
      }

      if (this.drawerHandleBtn) {
        this.drawerHandleBtn.setAttribute('aria-expanded', state === 'expanded' ? 'true' : 'false');
      }

      if (invalidate) {
        setTimeout(() => {
          if (this.map) this.map.invalidateSize();
        }, 260);
      }
    }

    jumpToMemo(memo) {
      if (!this.map) return;
      if (this.drawerState === 'expanded') {
        this.setDrawerState('normal', true);
      }
      this.audio.playSoftClick();
      this.map.flyTo([memo.lat, memo.lng], Math.max(this.map.getZoom(), 16), {
        duration: 0.7
      });
      const marker = this.savedMarkers.get(memo.id);
      if (marker) {
        setTimeout(() => marker.openPopup(), 260);
      }
    }

    async deleteMemo(memoId) {
      const idx = this.memos.findIndex((m) => m.id === memoId);
      if (idx === -1) return;

      const isCloud =
        this.isCloudMode() &&
        window.ScoreAPI &&
        typeof window.ScoreAPI.deleteGeoMemo === 'function';

      if (isCloud) {
        const res = await window.ScoreAPI.deleteGeoMemo(memoId);
        if (!res || (!res.ok && res.code !== 'NOT_FOUND')) {
          if (!res || res.code !== 'UNAUTHORIZED') {
            this.setStatus(
              'status_cloud_delete_error',
              { reason: (res && res.error) || 'error' },
              'error'
            );
          }
          return;
        }
      }

      const currentIdx = this.memos.findIndex((m) => m.id === memoId);
      if (currentIdx !== -1) {
        this.memos.splice(currentIdx, 1);
      }
      if (!isCloud) {
        this.persistMemos();
      }

      const marker = this.savedMarkers.get(memoId);
      if (marker && this.map) {
        this.map.removeLayer(marker);
      }
      this.savedMarkers.delete(memoId);

      this.renderMemoList();
      this.audio.playSoftClick();
      this.setStatus(isCloud ? 'status_cloud_deleted' : 'status_deleted', null, 'normal');

      trackAnalytics('memo_deleted', {
        remaining_memos: this.memos.length,
        storage_mode: isCloud ? 'cloud' : 'local',
        language: this.lang
      });
    }

    exportMemosJson() {
      if (this.memos.length === 0) {
        this.setStatus('status_export_empty', null, 'error');
        return;
      }

      const payload = {
        app: 'location_memo_map',
        exportedAt: new Date().toISOString(),
        count: this.memos.length,
        memos: this.memos
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

      const a = document.createElement('a');
      a.href = url;
      a.download = `location-memos-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      this.audio.playSoftClick();
      this.setStatus('status_exported', { count: this.memos.length }, 'success');
      trackAnalytics('memo_exported', {
        count: this.memos.length,
        language: this.lang
      });
    }
  }

  /* ========================================================================
     6. Bootstrap
     ======================================================================== */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      new LocationMemoApp();
    });
  } else {
    new LocationMemoApp();
  }
})();
