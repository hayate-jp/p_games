'use strict';

(function (global) {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'map_puzzle_records_v1';
  const GAME_ID = 'map_puzzle';

  const I18N = {
    ja: {
      page_title: '地図パズル（日本版／海外版） | Map Puzzle',
      back_portal: '一覧へ',
      app_title: '地図パズル',
      ranking_btn: '順位',
      reset_btn: 'リセット',
      label_map: '地図',
      mode_japan: '日本版（47都道府県）',
      mode_world: '海外版（地域別）',
      label_subregion: '地域',
      sub_asia: 'アジア',
      sub_europe: 'ヨーロッパ',
      sub_americas: '北米・中南米',
      sub_africa: 'アフリカ',
      sub_oceania: 'オセアニア',
      label_difficulty: '難易度',
      diff_beginner: '初心者（カラー）',
      diff_intermediate: '中級者（白地図）',
      diff_expert: '上級者（白地図＋4択）',
      label_penalty: '誤答時',
      pen_full_reset: '全ピース戻し（既定）',
      pen_strike_3: '3ミスで全戻し',
      pen_piece_only: '該当ピースのみ戻す',
      guide_on: '薄影ガイド: ON',
      guide_off: '薄影ガイド: OFF',
      tray_title: 'ピース一覧',
      filter_all: 'すべて',
      expert_notice: '誤答すると全ピースが初期位置に戻ります（設定で緩和可）',
      quiz_tag_jp: '上級チャレンジ・県庁所在地',
      quiz_tag_world: '上級チャレンジ・首都クイズ',
      quiz_title_jp: '県庁所在地を選んで確定',
      quiz_title_world: '首都を選んで確定',
      quiz_q_jp: '{name} の県庁所在地はどこ？',
      quiz_q_world: '{name} の首都はどこ？',
      quiz_note_full: '※誤答すると配置済みピースがすべて初期位置に戻ります。',
      quiz_note_strike: '※3回誤答すると全ピースが初期位置に戻ります（現在 {strikes}/3 ミス）。',
      quiz_note_piece: '※誤答するとこのピースのみトレイに戻り、ヒントが表示されます。',
      quiz_correct_banner: '正解！ {capital} — {trivia}',
      quiz_full_reset_banner: '不正解… 正解は「{capital}」でした。全ピースが初期位置に戻りました！',
      quiz_strike_banner: '不正解…（ミス {strikes}/3）ピースがトレイに戻りました。',
      quiz_piece_hint_banner: '不正解… ヒント：{name}の正解は「{hint}…」で始まります。',
      strike_label: 'ミス {strikes}/3',
      best_badge: 'ベスト {time}（{clears}回）',
      clear_title: '完成おめでとう！',
      clear_sub_jp: '日本版 47都道府県（{diff}）を完全制覇しました！',
      clear_sub_world: '海外版・{sub}（{diff}）を完全制覇しました！',
      stat_time: 'クリアタイム',
      stat_best: '自己ベスト',
      stat_clears: '通算クリア',
      play_again: 'もう一度遊ぶ',
      open_ranking: 'ランキングを見る',
      close_btn: '閉じる',
      ranking_saved_remote: '共有ランキングに記録を送信しました（{rank}位）',
      ranking_saved_local: 'ローカル記録に保存しました（オフライン／ローカル順位 {rank}位）',
      diff_short_beginner: '初心者',
      diff_short_intermediate: '中級者',
      diff_short_expert: '上級者',
      lang_btn_label: 'EN'
    },
    en: {
      page_title: 'Map Puzzle (Japan / World)',
      back_portal: 'Portal',
      app_title: 'Map Puzzle',
      ranking_btn: 'Rank',
      reset_btn: 'Reset',
      label_map: 'Map',
      mode_japan: 'Japan (47 Prefectures)',
      mode_world: 'World (By Region)',
      label_subregion: 'Region',
      sub_asia: 'Asia',
      sub_europe: 'Europe',
      sub_americas: 'Americas',
      sub_africa: 'Africa',
      sub_oceania: 'Oceania',
      label_difficulty: 'Mode',
      diff_beginner: 'Beginner (Color)',
      diff_intermediate: 'Intermediate (Blank)',
      diff_expert: 'Expert (Blank + Quiz)',
      label_penalty: 'Penalty',
      pen_full_reset: 'Full Reset (Default)',
      pen_strike_3: '3 Strikes Reset',
      pen_piece_only: 'Piece Only + Hint',
      guide_on: 'Guide: ON',
      guide_off: 'Guide: OFF',
      tray_title: 'Pieces',
      filter_all: 'All',
      expert_notice: 'Wrong answers reset all pieces to start (adjustable in settings).',
      quiz_tag_jp: 'EXPERT QUIZ · CAPITAL',
      quiz_tag_world: 'EXPERT QUIZ · CAPITAL',
      quiz_title_jp: 'Select Prefectural Capital',
      quiz_title_world: 'Select National Capital',
      quiz_q_jp: 'What is the capital of {name}?',
      quiz_q_world: 'What is the capital of {name}?',
      quiz_note_full: 'Warning: A wrong answer resets all placed pieces.',
      quiz_note_strike: '3 wrong answers trigger a full reset ({strikes}/3 strikes).',
      quiz_note_piece: 'A wrong answer returns this piece with a hint.',
      quiz_correct_banner: 'Correct! {capital} — {trivia}',
      quiz_full_reset_banner: 'Wrong! Answer was "{capital}". All pieces were reset!',
      quiz_strike_banner: 'Wrong! (Strike {strikes}/3) Piece returned to tray.',
      quiz_piece_hint_banner: 'Wrong! Hint: The capital of {name} starts with "{hint}...".',
      strike_label: 'Strikes {strikes}/3',
      best_badge: 'Best {time} ({clears})',
      clear_title: 'Map Complete!',
      clear_sub_jp: 'Completed Japan 47 Prefectures ({diff})!',
      clear_sub_world: 'Completed World: {sub} ({diff})!',
      stat_time: 'Clear Time',
      stat_best: 'Best Time',
      stat_clears: 'Total Clears',
      play_again: 'Play Again',
      open_ranking: 'View Ranking',
      close_btn: 'Close',
      ranking_saved_remote: 'Submitted to shared ranking (Rank #{rank})',
      ranking_saved_local: 'Saved locally (Local Rank #{rank})',
      diff_short_beginner: 'Beginner',
      diff_short_intermediate: 'Intermediate',
      diff_short_expert: 'Expert',
      lang_btn_label: '日本語'
    }
  };

  const state = {
    lang: detectInitialLang(),
    regionMode: 'japan',
    subRegion: 'asia',
    difficulty: 'beginner',
    penaltyMode: 'full_reset',
    showGuide: true,
    regionFilter: 'all',
    muted: false,
    placedIds: new Set(),
    trayOrder: [],
    strikes: 0,
    started: false,
    cleared: false,
    startTimeMs: 0,
    elapsedSec: 0,
    timerId: null,
    expertNoticeShown: false,
    activeQuizItem: null,
    activeQuizOptions: [],
    zoom: 1,
    panX: 0,
    panY: 0,
    viewBoxW: 1000,
    viewBoxH: 1000,
    drag: null,
    pan: null,
    pinch: null,
    activePointers: new Map(),
    itemBBoxCache: new Map(),
    audioCtx: null
  };

  const dom = {};

  function detectInitialLang() {
    try {
      const navLang = (navigator.language || navigator.userLanguage || 'ja').toLowerCase();
      return navLang.startsWith('en') ? 'en' : 'ja';
    } catch (_err) {
      return 'ja';
    }
  }

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.ja;
    let text = dict[key] || I18N.ja[key] || key;
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach(function (k) {
        text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return text;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return mm + ':' + ss;
  }

  /* =========================================================================
     Safe Analytics (GA4) & Shared Ranking (ScoreAPI) Guards
     ========================================================================= */

  function safeTrackGA(eventName, params) {
    const payload = Object.assign(
      {
        game_name: GAME_ID,
        language: state.lang,
        region_mode: state.regionMode,
        sub_region: state.regionMode === 'world' ? state.subRegion : 'japan',
        difficulty: state.difficulty
      },
      params || {}
    );

    try {
      if (global.GaTracker && typeof global.GaTracker.track === 'function') {
        global.GaTracker.track(eventName, payload);
        return;
      }
      if (typeof global.gtag === 'function') {
        global.gtag('event', eventName, payload);
      }
    } catch (_err) {
      // Never interrupt gameplay when analytics is unavailable or blocked
    }
  }

  function safeInitGA() {
    try {
      if (global.GaTracker && typeof global.GaTracker.init === 'function') {
        global.GaTracker.init({ gameName: GAME_ID });
      }
    } catch (_err) {
      // Safe fallback
    }
  }

  function hasScoreAPI() {
    try {
      return Boolean(global.ScoreAPI && typeof global.ScoreAPI.submitScore === 'function');
    } catch (_err) {
      return false;
    }
  }

  async function safeSubmitScore(elapsedSec) {
    if (!hasScoreAPI()) return null;
    try {
      const sub = state.regionMode === 'world' ? state.subRegion : 'japan';
      return await global.ScoreAPI.submitScore({
        gameId: GAME_ID,
        score: elapsedSec,
        order: 'asc',
        meta: {
          mode: state.regionMode === 'world' ? 'world-' + sub : 'japan',
          difficulty: state.difficulty
        }
      });
    } catch (_err) {
      return null;
    }
  }

  function safeOpenRanking() {
    try {
      if (global.ScoreAPI && typeof global.ScoreAPI.openRankingModal === 'function') {
        global.ScoreAPI.openRankingModal(GAME_ID, {
          order: 'asc',
          title: state.lang === 'en' ? 'Map Puzzle Ranking' : '地図パズル ランキング'
        });
      }
    } catch (_err) {
      // Ignore if ScoreAPI unavailable
    }
  }

  /* =========================================================================
     Local Records (localStorage)
     ========================================================================= */

  function getRecordKey() {
    const sub = state.regionMode === 'world' ? state.subRegion : 'all';
    return state.regionMode + ':' + sub + ':' + state.difficulty;
  }

  function loadAllRecords() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_err) {
      return {};
    }
  }

  function saveClearRecord(elapsedSec) {
    const all = loadAllRecords();
    const key = getRecordKey();
    const prev = all[key] || { bestTimeSec: null, clears: 0 };
    const nextBest =
      prev.bestTimeSec === null || elapsedSec < prev.bestTimeSec
        ? elapsedSec
        : prev.bestTimeSec;
    const next = {
      bestTimeSec: nextBest,
      clears: (Number(prev.clears) || 0) + 1
    };
    all[key] = next;
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      }
    } catch (_err) {
      // Ignore storage quota or private mode errors
    }
    return next;
  }

  function getCurrentRecord() {
    const all = loadAllRecords();
    return all[getRecordKey()] || null;
  }

  /* =========================================================================
     Web Audio API Synthesizer (No external audio files)
     ========================================================================= */

  function ensureAudioCtx() {
    if (state.muted) return null;
    try {
      if (!state.audioCtx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        state.audioCtx = new AudioCtx();
      }
      if (state.audioCtx.state === 'suspended') {
        state.audioCtx.resume();
      }
      return state.audioCtx;
    } catch (_err) {
      return null;
    }
  }

  function playTone(freq, startOffset, duration, type, volume, endFreq) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_err) {
      // Ignore audio errors
    }
  }

  function playSnapSound() {
    playTone(340, 0, 0.07, 'triangle', 0.14, 580);
    playTone(680, 0.045, 0.09, 'sine', 0.12);
  }

  function playCorrectChime() {
    playTone(523.25, 0, 0.14, 'sine', 0.14);
    playTone(659.25, 0.08, 0.16, 'sine', 0.14);
    playTone(783.99, 0.16, 0.24, 'triangle', 0.15);
  }

  function playWrongBuzz() {
    playTone(210, 0, 0.16, 'sawtooth', 0.12, 150);
    playTone(155, 0.14, 0.2, 'sawtooth', 0.11, 120);
  }

  function playFullResetAlarm() {
    playTone(320, 0, 0.18, 'sawtooth', 0.15, 190);
    playTone(260, 0.18, 0.2, 'sawtooth', 0.15, 140);
    playTone(200, 0.38, 0.34, 'sawtooth', 0.16, 95);
  }

  function playClearFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (freq, idx) {
      playTone(freq, idx * 0.1, 0.34, 'triangle', 0.15);
    });
  }

  /* =========================================================================
     Map Dataset Helpers
     ========================================================================= */

  function getActiveMapConfig() {
    const data = global.MAP_PUZZLE_DATA;
    if (!data) return null;
    if (state.regionMode === 'japan') {
      return data.japan;
    }
    return data.world[state.subRegion] || data.world.asia;
  }

  function getPieceColor(item) {
    if (state.difficulty !== 'beginner') {
      return 'var(--blank-fill)';
    }
    if (state.regionMode === 'japan') {
      return 'var(--region-' + item.region + ')';
    }
    const idx = Number.isInteger(item.colorIndex) ? item.colorIndex % 8 : 0;
    return 'var(--world-color-' + idx + ')';
  }

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function computePathBBox(pathD) {
    if (state.itemBBoxCache.has(pathD)) {
      return state.itemBBoxCache.get(pathD);
    }
    const nums = pathD.match(/-?\d+(\.\d+)?/g);
    if (!nums || nums.length < 2) {
      return { x: 0, y: 0, w: 100, h: 100 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const x = parseFloat(nums[i]);
      const y = parseFloat(nums[i + 1]);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const bbox = {
      x: minX,
      y: minY,
      w: Math.max(8, maxX - minX),
      h: Math.max(8, maxY - minY)
    };
    state.itemBBoxCache.set(pathD, bbox);
    return bbox;
  }

  /* =========================================================================
     UI / i18n / HUD Updates
     ========================================================================= */

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.body.dataset.lang = state.lang;
    document.title = t('page_title');

    const i18nNodes = document.querySelectorAll('[data-i18n]');
    for (let i = 0; i < i18nNodes.length; i++) {
      const el = i18nNodes[i];
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = t(key);
      }
    }

    dom.langToggleBtn.textContent = t('lang_btn_label');
    updateGuideButton();
    updateBestBadge();
    updateStrikeBadge();
    renderLegend();
    renderMapBoard();
    renderTray();
    if (state.activeQuizItem) {
      renderCapitalModalContent();
    }
  }

  function showBanner(message, tone) {
    if (!message) {
      dom.statusBanner.classList.add('hidden');
      dom.statusBannerText.textContent = '';
      return;
    }
    dom.statusBanner.classList.remove('hidden', 'is-warn', 'is-danger', 'is-success');
    if (tone) {
      dom.statusBanner.classList.add(tone);
    }
    dom.statusBannerText.textContent = message;
  }

  function updateControlsVisibility() {
    document.body.dataset.region = state.regionMode;
    document.body.dataset.difficulty = state.difficulty;

    dom.subRegionWrap.classList.toggle('hidden', state.regionMode !== 'world');
    dom.penaltyWrap.classList.toggle('hidden', state.difficulty !== 'expert');
    dom.guideToggleBtn.classList.toggle('hidden', state.difficulty !== 'intermediate');
    updateGuideButton();
    updateStrikeBadge();
  }

  function updateGuideButton() {
    dom.guideToggleBtn.setAttribute('aria-pressed', state.showGuide ? 'true' : 'false');
    const span = dom.guideToggleBtn.querySelector('span');
    if (span) {
      span.textContent = state.showGuide ? t('guide_on') : t('guide_off');
    }
  }

  function updateStrikeBadge() {
    const show = state.difficulty === 'expert' && state.penaltyMode === 'strike_3';
    dom.strikeBadge.classList.toggle('hidden', !show);
    if (show) {
      dom.strikeBadge.textContent = t('strike_label', { strikes: state.strikes });
    }
  }

  function updateBestBadge() {
    const rec = getCurrentRecord();
    if (rec && rec.bestTimeSec !== null) {
      dom.bestBadge.textContent = t('best_badge', {
        time: formatTime(rec.bestTimeSec),
        clears: rec.clears
      });
    } else {
      dom.bestBadge.textContent = '';
    }
  }

  function updateProgressHud() {
    const cfg = getActiveMapConfig();
    if (!cfg) return;
    const total = cfg.items.length;
    const placed = state.placedIds.size;
    dom.progressLabel.textContent = placed + ' / ' + total;
    dom.trayCount.textContent = String(total - placed);
  }

  function startTimerIfNeeded() {
    if (state.started || state.cleared) return;
    state.started = true;
    state.startTimeMs = Date.now() - state.elapsedSec * 1000;
    safeTrackGA('game_start', {
      penalty_mode: state.difficulty === 'expert' ? state.penaltyMode : 'none'
    });
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = setInterval(function () {
      state.elapsedSec = Math.floor((Date.now() - state.startTimeMs) / 1000);
      dom.timerDisplay.textContent = formatTime(state.elapsedSec);
    }, 250);
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function resetTimer() {
    stopTimer();
    state.started = false;
    state.elapsedSec = 0;
    dom.timerDisplay.textContent = '00:00';
  }

  /* =========================================================================
     Region Legend / Filter (Beginner Mode)
     ========================================================================= */

  function renderLegend() {
    dom.regionLegend.innerHTML = '';
    const cfg = getActiveMapConfig();
    if (!cfg || state.difficulty !== 'beginner' || state.regionMode !== 'japan') {
      return;
    }

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'legend-chip' + (state.regionFilter === 'all' ? ' is-active' : '');
    allBtn.textContent = t('filter_all');
    allBtn.addEventListener('click', function () {
      state.regionFilter = 'all';
      renderLegend();
      renderMapBoard();
      renderTray();
    });
    dom.regionLegend.appendChild(allBtn);

    const regionKeys = Object.keys(cfg.regions);
    regionKeys.forEach(function (rKey) {
      const reg = cfg.regions[rKey];
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'legend-chip' + (state.regionFilter === rKey ? ' is-active' : '');

      const dot = document.createElement('span');
      dot.className = 'legend-dot';
      dot.style.background = 'var(' + reg.colorVar + ')';

      const label = document.createElement('span');
      label.textContent = reg.name[state.lang] || reg.name.ja;

      chip.appendChild(dot);
      chip.appendChild(label);
      chip.addEventListener('click', function () {
        state.regionFilter = state.regionFilter === rKey ? 'all' : rKey;
        renderLegend();
        renderMapBoard();
        renderTray();
      });
      dom.regionLegend.appendChild(chip);
    });
  }

  /* =========================================================================
     SVG Map Rendering & Zoom/Pan Transform
     ========================================================================= */

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    return el;
  }

  function applyViewportTransform() {
    const group = dom.mapSvg.querySelector('#map-viewport-group');
    if (!group) return;
    group.setAttribute(
      'transform',
      'translate(' + state.panX.toFixed(2) + ' ' + state.panY.toFixed(2) + ') scale(' + state.zoom.toFixed(3) + ')'
    );
  }

  function resetZoomPan() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    applyViewportTransform();
  }

  function zoomBy(factor, pivotSvgX, pivotSvgY) {
    const prevZoom = state.zoom;
    const nextZoom = Math.max(0.85, Math.min(3.5, prevZoom * factor));
    if (nextZoom === prevZoom) return;

    const cx = typeof pivotSvgX === 'number' ? pivotSvgX : state.viewBoxW / 2;
    const cy = typeof pivotSvgY === 'number' ? pivotSvgY : state.viewBoxH / 2;

    const worldX = (cx - state.panX) / prevZoom;
    const worldY = (cy - state.panY) / prevZoom;

    state.zoom = nextZoom;
    state.panX = cx - worldX * nextZoom;
    state.panY = cy - worldY * nextZoom;
    clampPan();
    applyViewportTransform();
  }

  function clampPan() {
    const maxOffset = Math.max(state.viewBoxW, state.viewBoxH) * 0.85 * state.zoom;
    state.panX = Math.max(-maxOffset, Math.min(maxOffset, state.panX));
    state.panY = Math.max(-maxOffset, Math.min(maxOffset, state.panY));
  }

  function clientToMapCoords(clientX, clientY) {
    const rect = dom.mapSvg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0, svgX: 0, svgY: 0 };

    // Account for preserveAspectRatio="xMidYMid meet"
    const scale = Math.min(rect.width / state.viewBoxW, rect.height / state.viewBoxH);
    const renderedW = state.viewBoxW * scale;
    const renderedH = state.viewBoxH * scale;
    const offsetX = rect.left + (rect.width - renderedW) / 2;
    const offsetY = rect.top + (rect.height - renderedH) / 2;

    const svgX = (clientX - offsetX) / scale;
    const svgY = (clientY - offsetY) / scale;

    return {
      svgX: svgX,
      svgY: svgY,
      x: (svgX - state.panX) / state.zoom,
      y: (svgY - state.panY) / state.zoom
    };
  }

  function renderMapBoard(lastPlacedId) {
    const cfg = getActiveMapConfig();
    if (!cfg) return;

    const vbParts = cfg.viewBox.split(/\s+/).map(Number);
    state.viewBoxW = vbParts[2] || 1000;
    state.viewBoxH = vbParts[3] || 1000;
    dom.mapSvg.setAttribute('viewBox', cfg.viewBox);
    dom.mapSvg.innerHTML = '';

    const rootGroup = createSvgEl('g', { id: 'map-viewport-group' });
    const slotsGroup = createSvgEl('g', { id: 'map-slots-group' });
    const placedGroup = createSvgEl('g', { id: 'map-placed-group' });
    const labelsGroup = createSvgEl('g', { id: 'map-labels-group' });

    // Inset divider for Okinawa
    if (cfg.insetDivider) {
      rootGroup.appendChild(createSvgEl('path', {
        d: cfg.insetDivider,
        class: 'map-inset-divider'
      }));
    }
    if (cfg.insetLabel) {
      const labelEl = createSvgEl('text', {
        x: cfg.insetLabel.x,
        y: cfg.insetLabel.y,
        class: 'map-inset-label'
      });
      labelEl.textContent = cfg.insetLabel[state.lang] || cfg.insetLabel.ja;
      rootGroup.appendChild(labelEl);
    }

    const noGuide =
      state.difficulty === 'expert' ||
      (state.difficulty === 'intermediate' && !state.showGuide);

    cfg.items.forEach(function (item) {
      const isPlaced = state.placedIds.has(item.id);
      const isFilteredDim =
        state.difficulty === 'beginner' &&
        state.regionMode === 'japan' &&
        state.regionFilter !== 'all' &&
        item.region !== state.regionFilter;

      if (!isPlaced) {
        const slot = createSvgEl('path', {
          d: item.path,
          class:
            'map-slot' +
            (noGuide ? ' no-guide' : '') +
            (isFilteredDim ? ' is-filtered-dim' : ''),
          'data-slot-id': item.id
        });
        slotsGroup.appendChild(slot);

        // Auto-generate transparent enlarged hit area for small prefectures/countries
        if (item.isSmall) {
          const hit = createSvgEl('circle', {
            cx: item.center.x,
            cy: item.center.y,
            r: 34,
            class: 'map-hit-area',
            'data-hit-id': item.id
          });
          slotsGroup.appendChild(hit);
        }
      } else {
        const placed = createSvgEl('path', {
          d: item.path,
          class:
            'map-placed' +
            (state.difficulty !== 'beginner' ? ' is-blank' : '') +
            (item.id === lastPlacedId ? ' is-snapped-anim' : ''),
          'data-placed-id': item.id
        });
        if (state.difficulty === 'beginner') {
          placed.style.fill = getPieceColor(item);
        }
        placedGroup.appendChild(placed);

        const label = createSvgEl('text', {
          x: item.center.x,
          y: item.center.y,
          class: 'map-placed-label'
        });
        label.textContent = item.name[state.lang] || item.name.ja;
        labelsGroup.appendChild(label);
      }
    });

    rootGroup.appendChild(slotsGroup);
    rootGroup.appendChild(placedGroup);
    rootGroup.appendChild(labelsGroup);
    dom.mapSvg.appendChild(rootGroup);
    applyViewportTransform();
  }

  /* =========================================================================
     Piece Tray Rendering
     ========================================================================= */

  function renderTray() {
    const cfg = getActiveMapConfig();
    if (!cfg) return;

    const itemMap = new Map();
    cfg.items.forEach(function (it) {
      itemMap.set(it.id, it);
    });

    dom.pieceTray.innerHTML = '';

    state.trayOrder.forEach(function (id) {
      if (state.placedIds.has(id)) return;
      const item = itemMap.get(id);
      if (!item) return;

      if (
        state.difficulty === 'beginner' &&
        state.regionMode === 'japan' &&
        state.regionFilter !== 'all' &&
        item.region !== state.regionFilter
      ) {
        return;
      }

      const card = document.createElement('div');
      card.className = 'piece-card' + (item.isSmall ? ' is-small-piece' : '');
      card.setAttribute('data-piece-id', item.id);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const bbox = computePathBBox(item.path);
      const pad = Math.max(bbox.w, bbox.h) * 0.16;
      const vb =
        (bbox.x - pad).toFixed(1) +
        ' ' +
        (bbox.y - pad).toFixed(1) +
        ' ' +
        (bbox.w + pad * 2).toFixed(1) +
        ' ' +
        (bbox.h + pad * 2).toFixed(1);

      const svg = createSvgEl('svg', {
        class: 'piece-thumb',
        viewBox: vb,
        'aria-hidden': 'true'
      });
      const path = createSvgEl('path', { d: item.path });
      path.style.fill = getPieceColor(item);
      svg.appendChild(path);

      const label = document.createElement('span');
      label.className = 'piece-name';
      label.textContent = item.name[state.lang] || item.name.ja;

      card.appendChild(svg);
      card.appendChild(label);

      card.addEventListener('pointerdown', function (ev) {
        onPiecePointerDown(ev, item, card);
      });

      dom.pieceTray.appendChild(card);
    });

    updateProgressHud();
  }

  /* =========================================================================
     Pointer Events Drag & Magnetic Snap (with upward offset for touch)
     ========================================================================= */

  function getDragVerticalOffset(pointerType) {
    return pointerType === 'touch' ? 62 : 20;
  }

  function showDragPreview(item, clientX, clientY, pointerType) {
    const bbox = computePathBBox(item.path);
    const pad = Math.max(bbox.w, bbox.h) * 0.14;
    const vb =
      (bbox.x - pad).toFixed(1) +
      ' ' +
      (bbox.y - pad).toFixed(1) +
      ' ' +
      (bbox.w + pad * 2).toFixed(1) +
      ' ' +
      (bbox.h + pad * 2).toFixed(1);

    dom.dragSvg.setAttribute('viewBox', vb);
    dom.dragSvg.innerHTML = '';
    const p = createSvgEl('path', { d: item.path });
    p.style.fill = getPieceColor(item);
    dom.dragSvg.appendChild(p);

    dom.dragLabel.textContent = item.name[state.lang] || item.name.ja;
    dom.dragLayer.classList.remove('hidden');
    moveDragPreview(clientX, clientY, pointerType);
  }

  function moveDragPreview(clientX, clientY, pointerType) {
    const offsetY = getDragVerticalOffset(pointerType);
    const px = clientX - 48;
    const py = clientY - 48 - offsetY;
    dom.dragLayer.style.transform = 'translate(' + px.toFixed(1) + 'px, ' + py.toFixed(1) + 'px)';
  }

  function hideDragPreview() {
    dom.dragLayer.classList.add('hidden');
    dom.dragLayer.style.transform = 'translate(-9999px, -9999px)';
  }

  function clearSlotHover() {
    const hovered = dom.mapSvg.querySelectorAll('.map-slot.is-snap-hover');
    for (let i = 0; i < hovered.length; i++) {
      hovered[i].classList.remove('is-snap-hover');
    }
  }

  function isWithinSnapRange(item, clientX, clientY, pointerType) {
    const offsetY = getDragVerticalOffset(pointerType);
    const probeX = clientX;
    const probeY = clientY - offsetY;

    // 1. Direct hit on the real SVG polygon slot or enlarged small-piece hit area
    try {
      const hitEl = document.elementFromPoint(probeX, probeY);
      if (hitEl) {
        const slotId = hitEl.getAttribute('data-slot-id') || hitEl.getAttribute('data-hit-id');
        if (slotId === item.id) {
          return true;
        }
      }
    } catch (_err) {
      // Fall through to magnetic distance check
    }

    // 2. Magnetic snap radius around piece center
    const coords = clientToMapCoords(probeX, probeY);
    const dx = coords.x - item.center.x;
    const dy = coords.y - item.center.y;
    const dist = Math.hypot(dx, dy);
    const baseRadius = item.isSmall ? 64 : 50;
    const threshold = baseRadius / Math.sqrt(Math.max(0.85, state.zoom));
    return dist <= threshold;
  }

  function onPiecePointerDown(ev, item, cardEl) {
    if (state.activeQuizItem || state.cleared) return;
    if (ev.button !== undefined && ev.button !== 0) return;

    startTimerIfNeeded();

    const isTouch = ev.pointerType === 'touch';
    state.drag = {
      pointerId: ev.pointerId,
      pointerType: ev.pointerType || 'mouse',
      item: item,
      cardEl: cardEl,
      startX: ev.clientX,
      startY: ev.clientY,
      active: !isTouch,
      cancelledForScroll: false
    };

    if (!isTouch) {
      ev.preventDefault();
      cardEl.classList.add('is-dragging');
      showDragPreview(item, ev.clientX, ev.clientY, state.drag.pointerType);
    }

    global.addEventListener('pointermove', onPiecePointerMove, { passive: false });
    global.addEventListener('pointerup', onPiecePointerUp);
    global.addEventListener('pointercancel', onPiecePointerUp);
  }

  function onPiecePointerMove(ev) {
    const d = state.drag;
    if (!d || ev.pointerId !== d.pointerId) return;

    const dx = ev.clientX - d.startX;
    const dy = ev.clientY - d.startY;

    if (!d.active) {
      if (d.cancelledForScroll) return;
      const isNarrow = global.innerWidth <= 820;
      if (isNarrow && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        d.cancelledForScroll = true;
        cleanupDragListeners();
        state.drag = null;
        return;
      }
      if (Math.hypot(dx, dy) >= 8) {
        d.active = true;
        d.cardEl.classList.add('is-dragging');
        showDragPreview(d.item, ev.clientX, ev.clientY, d.pointerType);
      } else {
        return;
      }
    }

    ev.preventDefault();
    moveDragPreview(ev.clientX, ev.clientY, d.pointerType);
    clearSlotHover();

    if (isWithinSnapRange(d.item, ev.clientX, ev.clientY, d.pointerType)) {
      const slot = dom.mapSvg.querySelector('[data-slot-id="' + d.item.id + '"]');
      if (slot) slot.classList.add('is-snap-hover');
    }
  }

  function onPiecePointerUp(ev) {
    const d = state.drag;
    if (!d || ev.pointerId !== d.pointerId) return;

    cleanupDragListeners();
    clearSlotHover();
    hideDragPreview();
    d.cardEl.classList.remove('is-dragging');

    const snapped =
      d.active && isWithinSnapRange(d.item, ev.clientX, ev.clientY, d.pointerType);
    state.drag = null;

    if (snapped) {
      handlePieceSnapped(d.item);
    }
  }

  function cleanupDragListeners() {
    global.removeEventListener('pointermove', onPiecePointerMove);
    global.removeEventListener('pointerup', onPiecePointerUp);
    global.removeEventListener('pointercancel', onPiecePointerUp);
  }

  /* =========================================================================
     Placement, Expert Capital Quiz & Penalties
     ========================================================================= */

  function handlePieceSnapped(item) {
    playSnapSound();
    if (state.difficulty === 'expert') {
      openCapitalQuiz(item);
      return;
    }
    confirmPiecePlacement(item);
  }

  function confirmPiecePlacement(item, customBannerMsg) {
    state.placedIds.add(item.id);
    renderMapBoard(item.id);
    renderTray();

    if (customBannerMsg) {
      showBanner(customBannerMsg, 'is-success');
    }

    const cfg = getActiveMapConfig();
    if (cfg && state.placedIds.size >= cfg.items.length) {
      handleGameClear();
    }
  }

  function openCapitalQuiz(item) {
    state.activeQuizItem = item;
    const options = [
      { value: item.capital, isCorrect: true }
    ];
    item.decoys.slice(0, 3).forEach(function (decoy) {
      options.push({ value: decoy, isCorrect: false });
    });
    state.activeQuizOptions = shuffleArray(options);
    renderCapitalModalContent();
    dom.capitalModal.classList.remove('hidden');
  }

  function renderCapitalModalContent() {
    const item = state.activeQuizItem;
    if (!item) return;

    const isJapan = state.regionMode === 'japan';
    dom.capitalModalTag.textContent = t(isJapan ? 'quiz_tag_jp' : 'quiz_tag_world');
    dom.capitalModalTitle.textContent = t(isJapan ? 'quiz_title_jp' : 'quiz_title_world');
    dom.capitalModalQuestion.textContent = t(isJapan ? 'quiz_q_jp' : 'quiz_q_world', {
      name: item.name[state.lang] || item.name.ja
    });

    if (state.penaltyMode === 'full_reset') {
      dom.capitalModalNote.textContent = t('quiz_note_full');
    } else if (state.penaltyMode === 'strike_3') {
      dom.capitalModalNote.textContent = t('quiz_note_strike', { strikes: state.strikes });
    } else {
      dom.capitalModalNote.textContent = t('quiz_note_piece');
    }

    dom.capitalOptions.innerHTML = '';
    state.activeQuizOptions.forEach(function (opt) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.textContent = opt.value[state.lang] || opt.value.ja;
      btn.addEventListener('click', function () {
        handleCapitalAnswer(opt, btn);
      });
      dom.capitalOptions.appendChild(btn);
    });
  }

  function handleCapitalAnswer(selectedOpt, clickedBtn) {
    const item = state.activeQuizItem;
    if (!item) return;

    const allBtns = dom.capitalOptions.querySelectorAll('.quiz-opt-btn');
    for (let i = 0; i < allBtns.length; i++) {
      allBtns[i].disabled = true;
    }

    const correctText = item.capital[state.lang] || item.capital.ja;
    const itemName = item.name[state.lang] || item.name.ja;
    const triviaText = item.trivia[state.lang] || item.trivia.ja;

    safeTrackGA('capital_quiz_result', {
      piece_id: item.id,
      piece_name: item.name.en,
      correct: Boolean(selectedOpt.isCorrect),
      penalty_mode: state.penaltyMode
    });

    if (selectedOpt.isCorrect) {
      clickedBtn.classList.add('is-correct');
      playCorrectChime();
      setTimeout(function () {
        closeCapitalQuiz();
        confirmPiecePlacement(
          item,
          t('quiz_correct_banner', { capital: correctText, trivia: triviaText })
        );
      }, 260);
      return;
    }

    clickedBtn.classList.add('is-wrong');
    setTimeout(function () {
      closeCapitalQuiz();
      applyWrongPenalty(item, itemName, correctText);
    }, 340);
  }

  function closeCapitalQuiz() {
    state.activeQuizItem = null;
    state.activeQuizOptions = [];
    dom.capitalModal.classList.add('hidden');
  }

  function triggerBoardEffect(className) {
    dom.boardPane.classList.remove('is-shake', 'is-reset-flash');
    void dom.boardPane.offsetWidth;
    dom.boardPane.classList.add(className);
    setTimeout(function () {
      dom.boardPane.classList.remove(className);
    }, 800);
  }

  function triggerFullReset(item, correctText, reason) {
    const prevPlacedCount = state.placedIds.size;
    state.placedIds.clear();
    state.strikes = 0;
    updateStrikeBadge();

    const cfg = getActiveMapConfig();
    if (cfg) {
      state.trayOrder = shuffleArray(cfg.items.map(function (it) {
        return it.id;
      }));
    }

    playFullResetAlarm();
    triggerBoardEffect('is-reset-flash');
    renderMapBoard();
    renderTray();

    showBanner(t('quiz_full_reset_banner', { capital: correctText }), 'is-danger');

    safeTrackGA('full_reset_triggered', {
      trigger_reason: reason,
      lost_pieces: prevPlacedCount,
      piece_id: item.id
    });
  }

  function applyWrongPenalty(item, itemName, correctText) {
    if (state.penaltyMode === 'full_reset') {
      triggerFullReset(item, correctText, 'expert_full_reset');
      return;
    }

    if (state.penaltyMode === 'strike_3') {
      state.strikes += 1;
      updateStrikeBadge();
      if (state.strikes >= 3) {
        triggerFullReset(item, correctText, 'expert_strike_3');
      } else {
        playWrongBuzz();
        triggerBoardEffect('is-shake');
        showBanner(t('quiz_strike_banner', { strikes: state.strikes }), 'is-warn');
      }
      return;
    }

    // piece_only + hint
    playWrongBuzz();
    triggerBoardEffect('is-shake');
    const hintChar = correctText.slice(0, state.lang === 'en' ? 2 : 1);
    showBanner(t('quiz_piece_hint_banner', { name: itemName, hint: hintChar }), 'is-warn');

    const slot = dom.mapSvg.querySelector('[data-slot-id="' + item.id + '"]');
    if (slot) {
      slot.classList.remove('is-hint-pulse');
      void slot.offsetWidth;
      slot.classList.add('is-hint-pulse');
    }
  }

  /* =========================================================================
     Game Clear & Modal
     ========================================================================= */

  async function handleGameClear() {
    state.cleared = true;
    stopTimer();
    playClearFanfare();

    const finalSec = state.elapsedSec;
    const rec = saveClearRecord(finalSec);
    updateBestBadge();

    safeTrackGA('game_clear', {
      clear_time_sec: finalSec,
      best_time_sec: rec.bestTimeSec,
      total_clears: rec.clears
    });

    const diffShort = t('diff_short_' + state.difficulty);
    if (state.regionMode === 'japan') {
      dom.clearModalSubtitle.textContent = t('clear_sub_jp', { diff: diffShort });
    } else {
      const cfg = getActiveMapConfig();
      const subName = cfg ? (cfg.name[state.lang] || cfg.name.ja) : state.subRegion;
      dom.clearModalSubtitle.textContent = t('clear_sub_world', { sub: subName, diff: diffShort });
    }

    dom.clearTimeVal.textContent = formatTime(finalSec);
    dom.clearBestVal.textContent = formatTime(rec.bestTimeSec);
    dom.clearCountVal.textContent = String(rec.clears);
    dom.clearRankingStatus.textContent = '';
    dom.clearModal.classList.remove('hidden');

    const submitRes = await safeSubmitScore(finalSec);
    if (submitRes && submitRes.ok) {
      dom.clearRankingStatus.textContent =
        submitRes.source === 'remote'
          ? t('ranking_saved_remote', { rank: submitRes.rank || '-' })
          : t('ranking_saved_local', { rank: submitRes.rank || '-' });
    }
  }

  /* =========================================================================
     Map Pan & Pinch-Zoom on Viewport
     ========================================================================= */

  function bindViewportInteractions() {
    dom.mapViewport.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      const coords = clientToMapCoords(ev.clientX, ev.clientY);
      const factor = ev.deltaY < 0 ? 1.15 : 0.87;
      zoomBy(factor, coords.svgX, coords.svgY);
    }, { passive: false });

    dom.mapViewport.addEventListener('pointerdown', function (ev) {
      if (state.drag) return;
      if (ev.target && ev.target.closest && ev.target.closest('.zoom-controls')) return;

      state.activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (state.activePointers.size === 1) {
        state.pan = {
          pointerId: ev.pointerId,
          startX: ev.clientX,
          startY: ev.clientY,
          originPanX: state.panX,
          originPanY: state.panY
        };
        dom.mapViewport.classList.add('is-panning');
      } else if (state.activePointers.size === 2) {
        state.pan = null;
        const pts = Array.from(state.activePointers.values());
        state.pinch = {
          startDist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
          startZoom: state.zoom
        };
      }
    });

    global.addEventListener('pointermove', function (ev) {
      if (!state.activePointers.has(ev.pointerId)) return;
      state.activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (state.activePointers.size === 2 && state.pinch) {
        const pts = Array.from(state.activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (state.pinch.startDist > 10) {
          const midX = (pts[0].x + pts[1].x) / 2;
          const midY = (pts[0].y + pts[1].y) / 2;
          const coords = clientToMapCoords(midX, midY);
          const targetZoom = state.pinch.startZoom * (dist / state.pinch.startDist);
          zoomBy(targetZoom / state.zoom, coords.svgX, coords.svgY);
        }
        return;
      }

      if (state.pan && ev.pointerId === state.pan.pointerId) {
        const rect = dom.mapSvg.getBoundingClientRect();
        const scale = Math.min(rect.width / state.viewBoxW, rect.height / state.viewBoxH) || 1;
        state.panX = state.pan.originPanX + (ev.clientX - state.pan.startX) / scale;
        state.panY = state.pan.originPanY + (ev.clientY - state.pan.startY) / scale;
        clampPan();
        applyViewportTransform();
      }
    });

    function endViewportPointer(ev) {
      if (!state.activePointers.has(ev.pointerId)) return;
      state.activePointers.delete(ev.pointerId);
      if (state.pan && state.pan.pointerId === ev.pointerId) {
        state.pan = null;
        dom.mapViewport.classList.remove('is-panning');
      }
      if (state.activePointers.size < 2) {
        state.pinch = null;
      }
    }

    global.addEventListener('pointerup', endViewportPointer);
    global.addEventListener('pointercancel', endViewportPointer);
  }

  /* =========================================================================
     Game Session Lifecycle
     ========================================================================= */

  function startNewSession() {
    const cfg = getActiveMapConfig();
    if (!cfg) return;

    closeCapitalQuiz();
    dom.clearModal.classList.add('hidden');
    resetTimer();
    resetZoomPan();

    state.placedIds.clear();
    state.strikes = 0;
    state.cleared = false;
    state.regionFilter = 'all';
    state.trayOrder = shuffleArray(cfg.items.map(function (it) {
      return it.id;
    }));

    updateControlsVisibility();
    updateBestBadge();
    renderLegend();
    renderMapBoard();
    renderTray();

    if (state.difficulty === 'expert') {
      if (!state.expertNoticeShown) {
        state.expertNoticeShown = true;
        showBanner(t('expert_notice'), 'is-warn');
      } else {
        showBanner('', '');
      }
    } else {
      showBanner('', '');
    }
  }

  function cacheDom() {
    dom.regionMode = document.getElementById('region-mode');
    dom.subRegionSelect = document.getElementById('sub-region-select');
    dom.subRegionWrap = document.getElementById('sub-region-wrap');
    dom.difficultySelect = document.getElementById('difficulty-select');
    dom.penaltyMode = document.getElementById('penalty-mode');
    dom.penaltyWrap = document.getElementById('penalty-wrap');
    dom.guideToggleBtn = document.getElementById('guide-toggle-btn');
    dom.strikeBadge = document.getElementById('strike-badge');
    dom.bestBadge = document.getElementById('best-badge');
    dom.statusBanner = document.getElementById('status-banner');
    dom.statusBannerText = document.getElementById('status-banner-text');
    dom.boardPane = document.querySelector('.board-pane');
    dom.regionLegend = document.getElementById('region-legend');
    dom.mapViewport = document.getElementById('map-viewport');
    dom.mapSvg = document.getElementById('map-svg');
    dom.pieceTray = document.getElementById('piece-tray');
    dom.trayCount = document.getElementById('tray-count');
    dom.progressLabel = document.getElementById('progress-label');
    dom.timerDisplay = document.getElementById('timer-display');
    dom.resetBtn = document.getElementById('reset-btn');
    dom.langToggleBtn = document.getElementById('lang-toggle-btn');
    dom.muteBtn = document.getElementById('mute-btn');
    dom.rankingBtn = document.getElementById('ranking-btn');
    dom.zoomInBtn = document.getElementById('zoom-in-btn');
    dom.zoomOutBtn = document.getElementById('zoom-out-btn');
    dom.zoomResetBtn = document.getElementById('zoom-reset-btn');
    dom.dragLayer = document.getElementById('drag-layer');
    dom.dragSvg = document.getElementById('drag-svg');
    dom.dragLabel = document.getElementById('drag-label');
    dom.capitalModal = document.getElementById('capital-modal');
    dom.capitalModalTag = document.getElementById('capital-modal-tag');
    dom.capitalModalTitle = document.getElementById('capital-modal-title');
    dom.capitalModalQuestion = document.getElementById('capital-modal-question');
    dom.capitalOptions = document.getElementById('capital-options');
    dom.capitalModalNote = document.getElementById('capital-modal-note');
    dom.clearModal = document.getElementById('clear-modal');
    dom.clearModalSubtitle = document.getElementById('clear-modal-subtitle');
    dom.clearTimeVal = document.getElementById('clear-time-val');
    dom.clearBestVal = document.getElementById('clear-best-val');
    dom.clearCountVal = document.getElementById('clear-count-val');
    dom.clearRankingStatus = document.getElementById('clear-ranking-status');
    dom.clearReplayBtn = document.getElementById('clear-replay-btn');
    dom.clearRankingBtn = document.getElementById('clear-ranking-btn');
    dom.clearCloseBtn = document.getElementById('clear-close-btn');
  }

  function bindEvents() {
    dom.regionMode.addEventListener('change', function () {
      state.regionMode = dom.regionMode.value === 'world' ? 'world' : 'japan';
      startNewSession();
    });

    dom.subRegionSelect.addEventListener('change', function () {
      state.subRegion = dom.subRegionSelect.value;
      startNewSession();
    });

    dom.difficultySelect.addEventListener('change', function () {
      state.difficulty = dom.difficultySelect.value;
      startNewSession();
    });

    dom.penaltyMode.addEventListener('change', function () {
      state.penaltyMode = dom.penaltyMode.value;
      state.strikes = 0;
      updateStrikeBadge();
    });

    dom.guideToggleBtn.addEventListener('click', function () {
      state.showGuide = !state.showGuide;
      updateGuideButton();
      renderMapBoard();
    });

    dom.resetBtn.addEventListener('click', function () {
      startNewSession();
    });

    dom.langToggleBtn.addEventListener('click', function () {
      state.lang = state.lang === 'ja' ? 'en' : 'ja';
      applyLanguage();
    });

    dom.muteBtn.addEventListener('click', function () {
      state.muted = !state.muted;
      dom.muteBtn.textContent = state.muted ? '🔇' : '🔊';
      dom.muteBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    });

    dom.zoomInBtn.addEventListener('click', function () {
      zoomBy(1.25);
    });

    dom.zoomOutBtn.addEventListener('click', function () {
      zoomBy(0.8);
    });

    dom.zoomResetBtn.addEventListener('click', function () {
      resetZoomPan();
    });

    dom.rankingBtn.addEventListener('click', safeOpenRanking);
    dom.clearRankingBtn.addEventListener('click', safeOpenRanking);

    dom.clearReplayBtn.addEventListener('click', function () {
      dom.clearModal.classList.add('hidden');
      startNewSession();
    });

    dom.clearCloseBtn.addEventListener('click', function () {
      dom.clearModal.classList.add('hidden');
    });

    bindViewportInteractions();
  }

  function init() {
    cacheDom();
    if (!global.MAP_PUZZLE_DATA) {
      return;
    }

    if (hasScoreAPI()) {
      dom.rankingBtn.classList.remove('hidden');
      dom.clearRankingBtn.classList.remove('hidden');
    }

    safeInitGA();
    bindEvents();
    applyLanguage();
    startNewSession();
    safeTrackGA('game_app_loaded');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
