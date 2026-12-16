'use strict';

(function () {
  const GAME_NAME = 'mancala';
  const PITS_PER_SIDE = 6;
  const STORE_BOTTOM = 6;
  const STORE_TOP = 13;
  const MAX_RENDER_SEEDS_PIT = 24;
  const MAX_RENDER_SEEDS_STORE = 42;

  const I18N = {
    ja: {
      page_title: 'マンカラ（Mancala / Kalah）',
      portal_back: '← ポータルへ戻る',
      app_title: 'マンカラ',
      app_subtitle: 'Kalah ボードゲーム',
      sound_on: '効果音 ON',
      sound_off: '効果音 OFF',
      sound_aria: '効果音のオン・オフを切り替え',
      rules_btn: 'ルール',
      mode_label: '対戦モード',
      mode_cpu: '1人プレイ（vs CPU）',
      mode_pvp: '2人対戦（ローカル）',
      difficulty_label: 'CPU強さ',
      diff_easy: '初級',
      diff_medium: '中級',
      diff_hard: '上級',
      stones_label: '初期石数',
      stones_3: '3個（短め）',
      stones_4: '4個（標準）',
      stones_5: '5個（長め）',
      stones_6: '6個（上級）',
      rule_extra_turn: '追加ターン',
      rule_capture: '横取り',
      speed_label: '石の速度',
      ai_hint_on: 'AIおすすめ手: ON',
      ai_hint_off: 'AIおすすめ手: OFF',
      reset_btn: 'リセット',
      player_you: 'あなた',
      player_cpu: 'CPU',
      player_1: 'プレイヤー1',
      player_2: 'プレイヤー2',
      dir_top: '← 上側（反時計回りに種まき）',
      dir_bottom: '下側（反時計回りに種まき） →',
      turn_you: 'あなたの番です',
      turn_cpu: 'CPU思考中...',
      turn_p1: 'プレイヤー1（下側）の番',
      turn_p2: 'プレイヤー2（上側）の番',
      turn_over: '対局終了',
      banner_extra_you: 'もう一度！ 追加ターン獲得！',
      banner_extra_cpu: 'CPUが追加ターンを獲得！',
      banner_extra_p1: 'プレイヤー1が追加ターンを獲得！',
      banner_extra_p2: 'プレイヤー2が追加ターンを獲得！',
      banner_capture: '{player}が横取り！ +{count}個獲得！',
      banner_sweep: '残りの石を各ゴールへ集計しました',
      ai_hint_title: 'AIおすすめ手ガイド',
      ai_hint_pit: 'おすすめ: {side} ポケット {num}（石 {stones}個）',
      ai_hint_side_bottom: '下側・左から',
      ai_hint_side_top: '上側・右から',
      ai_hint_thinking: 'おすすめ手を解析中...',
      ai_hint_wait_cpu: 'CPUの手番です。あなたの手番になるとおすすめ手を表示します。',
      ai_hint_gameover: '対局終了です。リセットして新しい対局を始められます。',
      reason_extra_turn: '最後の石が自分のゴールにちょうど入り、追加ターンを獲得できます。',
      reason_capture: '自分の空ポケットに着地し、向かい側と合わせて計{count}個の石を横取りできます。',
      reason_both: '追加ターンや大量獲得につながる最有力の一手です。',
      reason_deny_extra: '相手に追加ターンを与えにくくし、主導権を握れる手です。',
      reason_score_gain: '自分のゴールへ石を確実に増やしつつ、中盤〜終盤の石効率を高められます。',
      reason_endgame: '終盤の残石計算で最もスコア差を広げられる手です。',
      reason_balanced: '数手先までの読みで最も有利な盤面を作れるバランス重視の一手です。',
      hint_sub_eval: 'AI評価値: {score} ／ 予測: {summary}',
      hint_pred_extra: '連続行動のチャンス',
      hint_pred_capture: '+{count}個横取り',
      hint_pred_steady: '手堅い展開',
      rules_title: 'マンカラ（カラハ方式）のルール',
      close_btn: '閉じる',
      rule_item_1: '自分の側のポケットを1つ選ぶと、中の石をすべて取り出し、反時計回りに1個ずつ隣のポケットや自分のゴール（右端／上側は左端）へまきます。',
      rule_item_2: '相手のゴールはスキップして進みます。',
      rule_item_3: '【追加ターン】最後の石が自分のゴールにちょうど入ると、もう一度自分の番になります。',
      rule_item_4: '【横取り】最後の石が自分の側の「空のポケット」に入り、向かい側の相手ポケットに石がある場合、自分の最後の石と向かい側の石をすべて自分のゴールへ獲得できます。',
      rule_item_5: 'どちらかの側の6ポケットがすべて空になると終了です。残っている石はすべてその側の持ち主のゴールへ入り、石が多い方の勝ちです。',
      footer_tip: '演出中に盤面をタップすると種まきを早送りできます',
      move_counter: '手数: {moves}手',
      result_win_you: 'あなたの勝利！',
      result_lose_you: 'CPUの勝利',
      result_win_p1: 'プレイヤー1の勝利！',
      result_win_p2: 'プレイヤー2の勝利！',
      result_draw: '引き分け！',
      result_sub_win: '見事な石配分でした！',
      result_sub_lose: '次は追加ターンや横取りを狙ってみましょう！',
      result_sub_pvp: '白熱の対局でした！',
      result_sub_draw: 'まったくの互角！素晴らしい勝負でした。',
      modal_stats: '総手数: {moves}手 ／ 追加ターン: {extra}回 ／ 横取り: {captures}回',
      play_again: 'もう一度遊ぶ',
      view_board: '盤面を見る',
      pit_aria: '{owner} ポケット{num}、石{stones}個'
    },
    en: {
      page_title: 'Mancala (Kalah)',
      portal_back: '← Back to Portal',
      app_title: 'Mancala',
      app_subtitle: 'Kalah Board Game',
      sound_on: 'Sound ON',
      sound_off: 'Sound OFF',
      sound_aria: 'Toggle sound effects',
      rules_btn: 'Rules',
      mode_label: 'Mode',
      mode_cpu: '1P vs CPU',
      mode_pvp: '2P Local',
      difficulty_label: 'CPU Level',
      diff_easy: 'Easy',
      diff_medium: 'Medium',
      diff_hard: 'Hard',
      stones_label: 'Initial Stones',
      stones_3: '3 (Quick)',
      stones_4: '4 (Standard)',
      stones_5: '5 (Long)',
      stones_6: '6 (Master)',
      rule_extra_turn: 'Extra Turn',
      rule_capture: 'Capture',
      speed_label: 'Stone Speed',
      ai_hint_on: 'AI Hint: ON',
      ai_hint_off: 'AI Hint: OFF',
      reset_btn: 'Reset',
      player_you: 'You',
      player_cpu: 'CPU',
      player_1: 'Player 1',
      player_2: 'Player 2',
      dir_top: '← Top side (sow counter-clockwise)',
      dir_bottom: 'Bottom side (sow counter-clockwise) →',
      turn_you: 'Your Turn',
      turn_cpu: 'CPU Thinking...',
      turn_p1: 'Player 1 (Bottom) Turn',
      turn_p2: 'Player 2 (Top) Turn',
      turn_over: 'Game Over',
      banner_extra_you: 'Extra Turn! Go again!',
      banner_extra_cpu: 'CPU earned an Extra Turn!',
      banner_extra_p1: 'Player 1 earned an Extra Turn!',
      banner_extra_p2: 'Player 2 earned an Extra Turn!',
      banner_capture: '{player} Captured! +{count} stones!',
      banner_sweep: 'Remaining stones swept into stores',
      ai_hint_title: 'AI Move Guide',
      ai_hint_pit: 'Best: {side} Pit {num} ({stones} stones)',
      ai_hint_side_bottom: 'Bottom #',
      ai_hint_side_top: 'Top #',
      ai_hint_thinking: 'Analyzing best move...',
      ai_hint_wait_cpu: 'CPU is moving. Recommendations will appear on your turn.',
      ai_hint_gameover: 'Game finished. Press Reset to start a new match.',
      reason_extra_turn: 'Last stone lands in your store, granting you an immediate Extra Turn.',
      reason_capture: 'Lands in your empty pit and captures {count} stones including the opposite pit.',
      reason_both: 'High-impact tactical move setting up extra turns and stone advantage.',
      reason_deny_extra: 'Limits your opponent from getting an Extra Turn while keeping control.',
      reason_score_gain: 'Steadily grows your store and improves stone efficiency toward the endgame.',
      reason_endgame: 'Maximizes your final store lead in the endgame stone count.',
      reason_balanced: 'Best overall lookahead position based on multi-turn search.',
      hint_sub_eval: 'AI Eval: {score} | Outlook: {summary}',
      hint_pred_extra: 'Chain turn chance',
      hint_pred_capture: '+{count} capture',
      hint_pred_steady: 'Solid position',
      rules_title: 'Mancala (Kalah) Rules',
      close_btn: 'Close',
      rule_item_1: 'Pick one of your pits to scoop up all its stones and sow them one by one counter-clockwise into subsequent pits and your own store (right for bottom, left for top).',
      rule_item_2: 'Skip your opponent’s store when sowing.',
      rule_item_3: 'Extra Turn: If your last stone lands in your own store, you get another turn immediately.',
      rule_item_4: 'Capture: If your last stone lands in an empty pit on your own side and the opposite pit has stones, capture both your last stone and all opposite stones into your store.',
      rule_item_5: 'Game End: When all 6 pits on either side are empty, the other player sweeps all remaining stones on their side into their store. Highest store count wins.',
      footer_tip: 'Tap the board while sowing to speed up the animation',
      move_counter: 'Moves: {moves}',
      result_win_you: 'You Win!',
      result_lose_you: 'CPU Wins',
      result_win_p1: 'Player 1 Wins!',
      result_win_p2: 'Player 2 Wins!',
      result_draw: 'Draw!',
      result_sub_win: 'Great strategy and stone control!',
      result_sub_lose: 'Try chaining Extra Turns and Captures next time!',
      result_sub_pvp: 'What an exciting match!',
      result_sub_draw: 'An evenly matched battle!',
      modal_stats: 'Moves: {moves} | Extra Turns: {extra} | Captures: {captures}',
      play_again: 'Play Again',
      view_board: 'View Board',
      pit_aria: '{owner} Pit {num}, {stones} stones'
    }
  };

  /* -------------------- GA4 Safe Analytics Bridge -------------------- */
  const Analytics = (function () {
    let initialized = false;
    let fallbackMeasurementId = null;

    function parseIniMeasurementId(text) {
      if (!text || typeof text !== 'string') return null;
      const lines = text.split(/\r?\n/);
      let inAnalytics = false;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith(';') || line.startsWith('#')) continue;
        if (line.startsWith('[') && line.endsWith(']')) {
          inAnalytics = line.slice(1, -1).trim().toLowerCase() === 'analytics';
          continue;
        }
        if (inAnalytics && line.indexOf('=') !== -1) {
          const parts = line.split('=');
          const key = parts[0].trim().toLowerCase();
          const val = parts.slice(1).join('=').trim();
          if (key === 'ga4_measurement_id' && /^G-[A-Z0-9]+$/i.test(val) && val !== 'G-XXXXXXXXXX') {
            return val;
          }
        }
      }
      return null;
    }

    function tryFallbackConfig() {
      try {
        if (window.location && window.location.protocol === 'file:') return;
        if (typeof fetch !== 'function') return;
        const candidates = ['../config.ini', '../../config.ini', './config.ini'];
        let idx = 0;
        function next() {
          if (idx >= candidates.length || fallbackMeasurementId) return;
          const url = candidates[idx++];
          fetch(url, { cache: 'no-store' })
            .then(function (res) {
              return res.ok ? res.text() : '';
            })
            .then(function (txt) {
              const id = parseIniMeasurementId(txt);
              if (id) {
                fallbackMeasurementId = id;
                window.dataLayer = window.dataLayer || [];
                if (typeof window.gtag !== 'function') {
                  window.gtag = function () {
                    window.dataLayer.push(arguments);
                  };
                }
                const s = document.createElement('script');
                s.async = true;
                s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
                document.head.appendChild(s);
                window.gtag('js', new Date());
                window.gtag('config', id, { anonymize_ip: true });
              } else {
                next();
              }
            })
            .catch(function () {
              next();
            });
        }
        next();
      } catch (_err) {
        // Ignore analytics fallback errors
      }
    }

    function init(lang) {
      if (initialized) return;
      initialized = true;
      try {
        if (window.GaTracker && typeof window.GaTracker.init === 'function') {
          window.GaTracker.init({
            gameName: GAME_NAME,
            defaultParams: { game_name: GAME_NAME, language: lang }
          });
          return;
        }
        if (window.GameAnalytics && typeof window.GameAnalytics.init === 'function') {
          window.GameAnalytics.init({ gameName: GAME_NAME });
          return;
        }
        tryFallbackConfig();
      } catch (_err) {
        // Never block game startup
      }
    }

    function track(eventName, params) {
      try {
        const payload = Object.assign(
          {
            game_name: GAME_NAME,
            language: state.lang
          },
          params || {}
        );
        if (window.GaTracker && typeof window.GaTracker.track === 'function') {
          window.GaTracker.track(eventName, payload);
        } else if (window.GameAnalytics && typeof window.GameAnalytics.track === 'function') {
          window.GameAnalytics.track(eventName, payload);
        } else if (typeof window.gtag === 'function') {
          window.gtag('event', eventName, payload);
        }
      } catch (_err) {
        // Ignore analytics errors
      }
    }

    return { init: init, track: track };
  })();

  /* -------------------- Web Audio API Synthesizer -------------------- */
  const SoundEngine = (function () {
    let ctx = null;
    let enabled = true;

    function ensureContext() {
      if (!enabled) return null;
      try {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          ctx = new AudioCtx();
        }
        if (ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
        return ctx;
      } catch (_err) {
        return null;
      }
    }

    function playTone(freq, duration, type, gainPeak, delaySec) {
      const audio = ensureContext();
      if (!audio) return;
      try {
        const now = audio.currentTime + (delaySec || 0);
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = type || 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak || 0.14, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_err) {
        // Ignore audio errors
      }
    }

    function playPickup() {
      playTone(260, 0.08, 'sine', 0.12, 0);
      playTone(340, 0.07, 'triangle', 0.09, 0.03);
    }

    function playSow(stepIndex) {
      const pentatonic = [330, 370, 415, 494, 554, 659, 740, 830];
      const freq = pentatonic[stepIndex % pentatonic.length];
      playTone(freq, 0.09, 'triangle', 0.11, 0);
    }

    function playExtraTurn() {
      playTone(523.25, 0.14, 'triangle', 0.15, 0);
      playTone(659.25, 0.14, 'triangle', 0.15, 0.09);
      playTone(783.99, 0.24, 'sine', 0.17, 0.18);
    }

    function playCapture() {
      playTone(392, 0.1, 'sawtooth', 0.08, 0);
      playTone(523.25, 0.12, 'triangle', 0.15, 0.07);
      playTone(698.46, 0.16, 'triangle', 0.16, 0.14);
      playTone(880, 0.26, 'sine', 0.16, 0.22);
    }

    function playWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      for (let i = 0; i < notes.length; i++) {
        playTone(notes[i], 0.26, 'triangle', 0.15, i * 0.11);
      }
    }

    function playLose() {
      const notes = [392, 349.23, 311.13, 261.63];
      for (let i = 0; i < notes.length; i++) {
        playTone(notes[i], 0.24, 'sine', 0.12, i * 0.13);
      }
    }

    function playDraw() {
      playTone(440, 0.18, 'triangle', 0.12, 0);
      playTone(523.25, 0.24, 'triangle', 0.12, 0.16);
    }

    return {
      isEnabled: function () {
        return enabled;
      },
      setEnabled: function (val) {
        enabled = Boolean(val);
      },
      playPickup: playPickup,
      playSow: playSow,
      playExtraTurn: playExtraTurn,
      playCapture: playCapture,
      playWin: playWin,
      playLose: playLose,
      playDraw: playDraw
    };
  })();

  /* -------------------- Game State -------------------- */
  const state = {
    lang: 'ja',
    mode: 'cpu',
    difficulty: 'medium',
    initialStones: 4,
    rules: {
      extraTurn: true,
      capture: true
    },
    speedPercent: 100,
    aiHintEnabled: false,
    board: new Array(14).fill(0),
    currentPlayer: 0, // 0 = bottom (You / P1), 1 = top (CPU / P2)
    isAnimating: false,
    fastForward: false,
    gameOver: false,
    lastLandedIndex: -1,
    recommendedPit: -1,
    lastHintData: null,
    moveCount: 0,
    extraTurnCount: 0,
    captureCount: 0,
    cpuTimerId: null,
    bannerTimerId: null,
    gameGeneration: 0
  };

  /* -------------------- DOM References -------------------- */
  const dom = {
    boardContainer: document.getElementById('board-container'),
    topRow: document.getElementById('player-top-row'),
    bottomRow: document.getElementById('player-bottom-row'),
    storeLeft: document.getElementById('store-left'),
    storeRight: document.getElementById('store-right'),
    storeLeftOwner: document.getElementById('store-left-owner'),
    storeRightOwner: document.getElementById('store-right-owner'),
    storeLeftCount: document.getElementById('store-left-count'),
    storeRightCount: document.getElementById('store-right-count'),
    storeLeftSeeds: document.getElementById('store-left-seeds'),
    storeRightSeeds: document.getElementById('store-right-seeds'),
    turnIndicator: document.getElementById('turn-indicator'),
    eventBanner: document.getElementById('event-banner'),
    scorePillTop: document.getElementById('score-pill-top'),
    scorePillBottom: document.getElementById('score-pill-bottom'),
    topPlayerName: document.getElementById('top-player-name'),
    bottomPlayerName: document.getElementById('bottom-player-name'),
    topScoreValue: document.getElementById('top-score-value'),
    bottomScoreValue: document.getElementById('bottom-score-value'),
    modeSelect: document.getElementById('mode-select'),
    difficultyGroup: document.getElementById('difficulty-group'),
    difficultySelect: document.getElementById('difficulty-select'),
    stonesSelect: document.getElementById('stones-select'),
    extraTurnToggle: document.getElementById('extra-turn-toggle'),
    captureToggle: document.getElementById('capture-toggle'),
    speedSlider: document.getElementById('speed-slider'),
    speedValue: document.getElementById('speed-value'),
    langToggleBtn: document.getElementById('lang-toggle-btn'),
    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    soundToggleLabel: document.getElementById('sound-toggle-label'),
    rulesToggleBtn: document.getElementById('rules-toggle-btn'),
    rulesPanel: document.getElementById('rules-panel'),
    rulesCloseBtn: document.getElementById('rules-close-btn'),
    aiHintBtn: document.getElementById('ai-hint-btn'),
    aiHintBtnLabel: document.getElementById('ai-hint-btn-label'),
    aiHintPanel: document.getElementById('ai-hint-panel'),
    aiHintMove: document.getElementById('ai-hint-move'),
    aiHintReason: document.getElementById('ai-hint-reason'),
    aiHintSub: document.getElementById('ai-hint-sub'),
    resetBtn: document.getElementById('reset-btn'),
    moveCounterLabel: document.getElementById('move-counter-label'),
    gameoverModal: document.getElementById('gameover-modal'),
    modalTrophy: document.getElementById('modal-trophy'),
    modalTitle: document.getElementById('modal-title'),
    modalSubtitle: document.getElementById('modal-subtitle'),
    modalBottomLabel: document.getElementById('modal-bottom-label'),
    modalTopLabel: document.getElementById('modal-top-label'),
    modalBottomScore: document.getElementById('modal-bottom-score'),
    modalTopScore: document.getElementById('modal-top-score'),
    modalStats: document.getElementById('modal-stats'),
    modalReplayBtn: document.getElementById('modal-replay-btn'),
    modalCloseBtn: document.getElementById('modal-close-btn')
  };

  /* -------------------- i18n Helpers -------------------- */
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
    let str = dict[key] !== undefined ? dict[key] : (I18N.ja[key] || key);
    if (vars) {
      const keys = Object.keys(vars);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      }
    }
    return str;
  }

  function getPlayerLabel(player) {
    if (state.mode === 'cpu') {
      return player === 0 ? t('player_you') : t('player_cpu');
    }
    return player === 0 ? t('player_1') : t('player_2');
  }

  function applyLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'ja';
    document.documentElement.lang = state.lang;
    document.body.dataset.lang = state.lang;
    document.title = t('page_title');

    const nodes = document.querySelectorAll('[data-i18n]');
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = t(key);
      }
    }

    const ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    for (let i = 0; i < ariaNodes.length; i++) {
      const el = ariaNodes[i];
      const key = el.getAttribute('data-i18n-aria');
      if (key) {
        el.setAttribute('aria-label', t(key));
      }
    }

    dom.langToggleBtn.textContent = state.lang === 'ja' ? 'English' : '日本語';
    const rankingFab = document.getElementById('sapi-ranking-fab');
    if (rankingFab) {
      rankingFab.textContent = state.lang === 'en' ? '🏆 Ranking' : '🏆 ランキング';
    }
    updateSoundButtonUI();
    updateHintButtonUI();
    updatePlayerNamesUI();
    updateTurnUI();
    updateMoveCounterUI();
    renderBoard();

    if (state.aiHintEnabled) {
      renderHintPanel();
    }
    if (!dom.gameoverModal.classList.contains('hidden')) {
      populateGameOverModal();
    }
  }

  /* -------------------- Board Index Helpers -------------------- */
  function pitToBoardIndex(player, pit) {
    return player === 0 ? pit : 7 + pit;
  }

  function boardIndexToPit(index) {
    if (index >= 0 && index <= 5) return { player: 0, pit: index };
    if (index >= 7 && index <= 12) return { player: 1, pit: index - 7 };
    return null;
  }

  function ownStore(player) {
    return player === 0 ? STORE_BOTTOM : STORE_TOP;
  }

  function oppStore(player) {
    return player === 0 ? STORE_TOP : STORE_BOTTOM;
  }

  function isOwnPit(player, index) {
    return player === 0 ? (index >= 0 && index <= 5) : (index >= 7 && index <= 12);
  }

  function isSideEmpty(boardArr, player) {
    const start = player === 0 ? 0 : 7;
    for (let i = start; i < start + PITS_PER_SIDE; i++) {
      if (boardArr[i] > 0) return false;
    }
    return true;
  }

  function getValidPits(boardArr, player) {
    const list = [];
    for (let pit = 0; pit < PITS_PER_SIDE; pit++) {
      if (boardArr[pitToBoardIndex(player, pit)] > 0) {
        list.push(pit);
      }
    }
    return list;
  }

  /* -------------------- Pure Simulation (for AI & Hint) -------------------- */
  function simulateMove(boardArr, player, pit, rules) {
    const next = boardArr.slice();
    const startIdx = pitToBoardIndex(player, pit);
    let stones = next[startIdx];
    next[startIdx] = 0;

    let idx = startIdx;
    const skipStore = oppStore(player);
    while (stones > 0) {
      idx = (idx + 1) % 14;
      if (idx === skipStore) continue;
      next[idx] += 1;
      stones -= 1;
    }

    const lastIndex = idx;
    const myStore = ownStore(player);
    let extraTurn = false;
    let captured = 0;

    if (rules.extraTurn && lastIndex === myStore) {
      extraTurn = true;
    } else if (rules.capture && isOwnPit(player, lastIndex) && next[lastIndex] === 1) {
      const oppIdx = 12 - lastIndex;
      if (next[oppIdx] > 0) {
        captured = next[oppIdx] + 1;
        next[myStore] += captured;
        next[lastIndex] = 0;
        next[oppIdx] = 0;
      }
    }

    let gameOver = false;
    if (isSideEmpty(next, 0) || isSideEmpty(next, 1)) {
      gameOver = true;
      for (let i = 0; i < 6; i++) {
        next[STORE_BOTTOM] += next[i];
        next[i] = 0;
      }
      for (let j = 7; j < 13; j++) {
        next[STORE_TOP] += next[j];
        next[j] = 0;
      }
    }

    const nextPlayer = gameOver ? player : (extraTurn ? player : 1 - player);
    return {
      board: next,
      nextPlayer: nextPlayer,
      extraTurn: extraTurn && !gameOver,
      captured: captured,
      lastIndex: lastIndex,
      gameOver: gameOver
    };
  }

  /* -------------------- AI Engine (Minimax + Alpha-Beta) -------------------- */
  function evaluateBoard(boardArr, perspective) {
    const myStore = ownStore(perspective);
    const enemyStore = oppStore(perspective);
    const storeDiff = boardArr[myStore] - boardArr[enemyStore];

    if (isSideEmpty(boardArr, 0) || isSideEmpty(boardArr, 1)) {
      if (storeDiff > 0) return 1000 + storeDiff * 10;
      if (storeDiff < 0) return -1000 + storeDiff * 10;
      return 0;
    }

    let mySide = 0;
    let oppSide = 0;
    let myExtraThreat = 0;
    const myStart = perspective === 0 ? 0 : 7;
    const oppStart = perspective === 0 ? 7 : 0;

    for (let i = 0; i < 6; i++) {
      const myStones = boardArr[myStart + i];
      const oppStones = boardArr[oppStart + i];
      mySide += myStones;
      oppSide += oppStones;
      if (state.rules.extraTurn && myStones === 6 - i) {
        myExtraThreat += 1;
      }
    }

    return storeDiff * 3.2 + (mySide - oppSide) * 0.45 + myExtraThreat * 1.1;
  }

  function orderMoves(boardArr, player, pits) {
    const myStore = ownStore(player);
    return pits.slice().sort(function (a, b) {
      const idxA = pitToBoardIndex(player, a);
      const idxB = pitToBoardIndex(player, b);
      const extraA = (boardArr[idxA] === myStore - idxA) ? 1 : 0;
      const extraB = (boardArr[idxB] === myStore - idxB) ? 1 : 0;
      if (extraA !== extraB) return extraB - extraA;
      return b - a;
    });
  }

  const MAX_SEARCH_NODES = 60000;
  let searchNodeCount = 0;

  function minimax(boardArr, depth, alpha, beta, currentPlayer, perspective, extraExtLeft) {
    searchNodeCount += 1;
    if (
      depth === 0 ||
      searchNodeCount >= MAX_SEARCH_NODES ||
      isSideEmpty(boardArr, 0) ||
      isSideEmpty(boardArr, 1)
    ) {
      return evaluateBoard(boardArr, perspective);
    }

    const validPits = orderMoves(boardArr, currentPlayer, getValidPits(boardArr, currentPlayer));
    if (validPits.length === 0) {
      return evaluateBoard(boardArr, perspective);
    }

    const maximizing = currentPlayer === perspective;
    if (maximizing) {
      let best = -Infinity;
      for (let i = 0; i < validPits.length; i++) {
        const sim = simulateMove(boardArr, currentPlayer, validPits[i], state.rules);
        const useExt = sim.extraTurn && extraExtLeft > 0;
        const nextDepth = useExt ? depth : depth - 1;
        const nextExt = useExt ? extraExtLeft - 1 : extraExtLeft;
        const val = minimax(
          sim.board,
          Math.max(0, nextDepth),
          alpha,
          beta,
          sim.nextPlayer,
          perspective,
          nextExt
        );
        if (val > best) best = val;
        if (best > alpha) alpha = best;
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < validPits.length; i++) {
        const sim = simulateMove(boardArr, currentPlayer, validPits[i], state.rules);
        const useExt = sim.extraTurn && extraExtLeft > 0;
        const nextDepth = useExt ? depth : depth - 1;
        const nextExt = useExt ? extraExtLeft - 1 : extraExtLeft;
        const val = minimax(
          sim.board,
          Math.max(0, nextDepth),
          alpha,
          beta,
          sim.nextPlayer,
          perspective,
          nextExt
        );
        if (val < best) best = val;
        if (best < beta) beta = best;
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function opponentHasExtraTurn(boardArr, opponent) {
    if (!state.rules.extraTurn) return false;
    const oppStart = opponent === 0 ? 0 : 7;
    for (let i = 0; i < 6; i++) {
      if (boardArr[oppStart + i] === 6 - i) return true;
    }
    return false;
  }

  function analyzeBestMove(player, searchDepth) {
    const validPits = getValidPits(state.board, player);
    if (validPits.length === 0) return null;

    const opponent = 1 - player;
    const oppHadExtraBefore = opponentHasExtraTurn(state.board, opponent);
    const totalRemaining = state.board.reduce(function (acc, n, idx) {
      return (idx === STORE_BOTTOM || idx === STORE_TOP) ? acc : acc + n;
    }, 0);

    let bestItem = null;
    searchNodeCount = 0;
    for (let i = 0; i < validPits.length; i++) {
      const pit = validPits[i];
      const sim = simulateMove(state.board, player, pit, state.rules);
      const nextDepth = sim.extraTurn ? searchDepth : Math.max(0, searchDepth - 1);
      const score = sim.gameOver
        ? evaluateBoard(sim.board, player)
        : minimax(sim.board, nextDepth, -Infinity, Infinity, sim.nextPlayer, player, 3);

      const oppHasExtraAfter = !sim.gameOver && !sim.extraTurn && opponentHasExtraTurn(sim.board, opponent);
      const storeGain = sim.board[ownStore(player)] - state.board[ownStore(player)];

      const item = {
        pit: pit,
        stones: state.board[pitToBoardIndex(player, pit)],
        score: score,
        extraTurn: sim.extraTurn,
        captured: sim.captured,
        storeGain: storeGain,
        deniedOppExtra: oppHadExtraBefore && !oppHasExtraAfter,
        isEndgame: totalRemaining <= 14 || sim.gameOver
      };

      if (!bestItem || item.score > bestItem.score + 0.001) {
        bestItem = item;
      }
    }

    return bestItem;
  }

  function chooseCpuMove() {
    const validPits = getValidPits(state.board, 1);
    if (validPits.length === 0) return -1;

    if (state.difficulty === 'easy') {
      if (Math.random() < 0.45) {
        return validPits[Math.floor(Math.random() * validPits.length)];
      }
      const shallow = analyzeBestMove(1, 1);
      return shallow ? shallow.pit : validPits[0];
    }

    const depth = state.difficulty === 'hard' ? 6 : 3;
    const best = analyzeBestMove(1, depth);
    return best ? best.pit : validPits[0];
  }

  /* -------------------- Speed & Placement Animation Helpers -------------------- */
  function clampSpeedPercent(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 100;
    return Math.max(10, Math.min(100, Math.round(num)));
  }

  function scaleMs(baseMs, maxCapMs) {
    const ratio = clampSpeedPercent(state.speedPercent) / 100;
    const scaled = Math.round(baseMs / ratio);
    return maxCapMs ? Math.min(maxCapMs, scaled) : scaled;
  }

  function applySpeedUI(percent, persist) {
    state.speedPercent = clampSpeedPercent(percent);
    if (dom.speedSlider) {
      dom.speedSlider.value = String(state.speedPercent);
      dom.speedSlider.setAttribute('aria-valuenow', String(state.speedPercent));
    }
    if (dom.speedValue) {
      dom.speedValue.textContent = state.speedPercent + '%';
    }
    const placeSec = Math.min(0.75, Math.max(0.26, 0.32 / Math.sqrt(state.speedPercent / 100)));
    if (dom.boardContainer) {
      dom.boardContainer.style.setProperty('--place-dur', placeSec.toFixed(2) + 's');
    }
    if (persist) {
      try {
        window.localStorage.setItem('mnkr_speed_percent', String(state.speedPercent));
      } catch (_err) {
        // Ignore storage errors
      }
    }
  }

  function loadSavedSpeed() {
    try {
      const saved = window.localStorage.getItem('mnkr_speed_percent');
      if (saved !== null) {
        return clampSpeedPercent(saved);
      }
    } catch (_err) {
      // Ignore storage errors
    }
    return 100;
  }

  function triggerPlaceEffect(boardIdx) {
    const slotEl = getSlotElementByBoardIndex(boardIdx);
    if (!slotEl) return;

    pulseSlot(boardIdx, 'sowing-pulse');

    const badge = slotEl.querySelector('.count-badge');
    if (badge) {
      badge.classList.remove('count-pop');
      void badge.offsetWidth;
      badge.classList.add('count-pop');
    }

    const ripple = document.createElement('span');
    ripple.className = 'place-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    slotEl.appendChild(ripple);
    const cleanupMs = state.fastForward ? 260 : Math.min(820, scaleMs(380, 800));
    setTimeout(function () {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, cleanupMs);
  }

  /* -------------------- DOM Construction & Seed Rendering -------------------- */
  let animLayerEl = null;
  let handBadgeEl = null;

  function ensureAnimLayer() {
    if (!animLayerEl) {
      animLayerEl = document.createElement('div');
      animLayerEl.className = 'animation-layer';
      animLayerEl.setAttribute('aria-hidden', 'true');
      dom.boardContainer.appendChild(animLayerEl);
    }
    return animLayerEl;
  }

  function clearAnimLayer() {
    if (animLayerEl) {
      animLayerEl.innerHTML = '';
    }
    handBadgeEl = null;
  }

  function getSlotCenter(boardIdx) {
    const slotEl = getSlotElementByBoardIndex(boardIdx);
    if (!slotEl || !dom.boardContainer) return { x: 0, y: 0 };
    const boardRect = dom.boardContainer.getBoundingClientRect();
    const slotRect = slotEl.getBoundingClientRect();
    return {
      x: slotRect.left - boardRect.left + slotRect.width / 2,
      y: slotRect.top - boardRect.top + slotRect.height / 2
    };
  }

  function showHandBadge(boardIdx, count) {
    if (count <= 0) {
      hideHandBadge();
      return;
    }
    const layer = ensureAnimLayer();
    if (!handBadgeEl) {
      handBadgeEl = document.createElement('div');
      handBadgeEl.className = 'hand-badge';
      layer.appendChild(handBadgeEl);
    }
    const pos = getSlotCenter(boardIdx);
    handBadgeEl.textContent = '✋ ' + count;
    handBadgeEl.style.left = pos.x.toFixed(1) + 'px';
    handBadgeEl.style.top = pos.y.toFixed(1) + 'px';
    handBadgeEl.style.opacity = '1';
  }

  function hideHandBadge() {
    if (handBadgeEl && handBadgeEl.parentNode) {
      handBadgeEl.parentNode.removeChild(handBadgeEl);
    }
    handBadgeEl = null;
  }

  function flySeed(fromIdx, toIdx, colorIdx, durationMs, arcHeight, gen) {
    return new Promise(function (resolve) {
      if (state.gameGeneration !== gen || durationMs <= 20) {
        resolve();
        return;
      }

      const layer = ensureAnimLayer();
      const start = getSlotCenter(fromIdx);
      const end = getSlotCenter(toIdx);

      const seed = document.createElement('span');
      seed.className = 'flying-seed seed-c' + (colorIdx % 6);
      layer.appendChild(seed);

      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dist = Math.hypot(dx, dy);
      const lift = arcHeight || Math.max(30, Math.min(72, dist * 0.28 + 22));
      const startRot = (colorIdx * 47) % 180 - 90;
      const spin = 120 + (colorIdx % 3) * 45;
      const startTime = performance.now();

      function frame(now) {
        if (state.gameGeneration !== gen) {
          if (seed.parentNode) seed.parentNode.removeChild(seed);
          resolve();
          return;
        }
        const effectiveDur = state.fastForward ? 35 : durationMs;
        const rawT = Math.min(1, (now - startTime) / effectiveDur);
        // Smooth ease-in-out cubic
        const easeT = rawT < 0.5
          ? 2 * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

        const x = start.x + dx * easeT;
        const y = start.y + dy * easeT - Math.sin(Math.PI * easeT) * lift;
        const scale = 1 + Math.sin(Math.PI * easeT) * 0.42;
        const rot = startRot + spin * easeT;

        seed.style.transform =
          'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px) translate(-50%, -50%) scale(' +
          scale.toFixed(2) + ') rotate(' + rot.toFixed(1) + 'deg)';

        if (rawT < 1) {
          requestAnimationFrame(frame);
        } else {
          if (seed.parentNode) seed.parentNode.removeChild(seed);
          resolve();
        }
      }

      requestAnimationFrame(frame);
    });
  }

  async function flySeedVolley(flights, baseDurationMs, gen) {
    if (!flights.length) return;
    const tasks = [];
    const flightDur = state.fastForward ? 60 : scaleMs(baseDurationMs, 1400);
    const stepStagger = state.fastForward ? 12 : scaleMs(42, 160);
    for (let i = 0; i < flights.length; i++) {
      const f = flights[i];
      const stagger = i * stepStagger;
      tasks.push(
        waitMs(stagger).then(function () {
          if (state.gameGeneration !== gen) return;
          return flySeed(f.from, f.to, f.color, flightDur, 58, gen);
        })
      );
    }
    await Promise.all(tasks);
  }

  function buildPitElements() {
    dom.topRow.innerHTML = '';
    dom.bottomRow.innerHTML = '';

    // Top row: left-to-right displays pit 5 down to pit 0 (board indices 12..7)
    for (let pit = PITS_PER_SIDE - 1; pit >= 0; pit--) {
      const el = createPitElement(1, pit);
      dom.topRow.appendChild(el);
    }

    // Bottom row: left-to-right displays pit 0 up to pit 5 (board indices 0..5)
    for (let pit = 0; pit < PITS_PER_SIDE; pit++) {
      const el = createPitElement(0, pit);
      dom.bottomRow.appendChild(el);
    }
  }

  function createPitElement(player, pit) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pit';
    btn.dataset.player = String(player);
    btn.dataset.pit = String(pit);

    const idxLabel = document.createElement('span');
    idxLabel.className = 'pit-index-label';
    idxLabel.textContent = String(pit + 1);

    const seedsLayer = document.createElement('div');
    seedsLayer.className = 'seeds-layer';
    seedsLayer.setAttribute('aria-hidden', 'true');

    const badge = document.createElement('span');
    badge.className = 'count-badge pit-count';
    badge.textContent = '0';

    btn.appendChild(idxLabel);
    btn.appendChild(seedsLayer);
    btn.appendChild(badge);

    btn.addEventListener('click', function () {
      handlePitClick(player, pit);
    });

    return btn;
  }

  function renderSeedsInto(container, count, salt, isStore) {
    const target = Math.min(count, isStore ? MAX_RENDER_SEEDS_STORE : MAX_RENDER_SEEDS_PIT);
    const existing = container.children.length;

    if (existing === target) return;

    while (container.children.length > target) {
      container.removeChild(container.lastChild);
    }

    for (let i = existing; i < target; i++) {
      const seed = document.createElement('span');
      const colorIdx = (i + salt * 3) % 6;
      seed.className = 'seed seed-c' + colorIdx;

      const angle = i * 2.399963 + salt * 0.7;
      const radiusFactor = Math.sqrt((i + 0.6) / Math.max(target, 6));
      let xPct;
      let yPct;

      if (isStore) {
        xPct = 50 + Math.cos(angle) * radiusFactor * 28;
        yPct = 14 + ((i + 0.5) / Math.max(target, 1)) * 72 + Math.sin(angle) * 5;
        yPct = Math.max(10, Math.min(90, yPct));
      } else {
        xPct = 50 + Math.cos(angle) * radiusFactor * 29;
        yPct = 50 + Math.sin(angle) * radiusFactor * 29;
      }

      const rot = ((i * 53 + salt * 29) % 360) - 180;
      seed.style.left = xPct.toFixed(1) + '%';
      seed.style.top = yPct.toFixed(1) + '%';
      seed.style.setProperty('--seed-rot', rot + 'deg');
      if (state.isAnimating && target - existing === 1) {
        seed.classList.add('seed-drop-in');
      }
      container.appendChild(seed);
    }
  }

  function getPitElement(player, pit) {
    const row = player === 0 ? dom.bottomRow : dom.topRow;
    return row.querySelector('[data-player="' + player + '"][data-pit="' + pit + '"]');
  }

  function getSlotElementByBoardIndex(boardIdx) {
    if (boardIdx === STORE_BOTTOM) return dom.storeRight;
    if (boardIdx === STORE_TOP) return dom.storeLeft;
    const mapped = boardIndexToPit(boardIdx);
    if (!mapped) return null;
    return getPitElement(mapped.player, mapped.pit);
  }

  function isHumanTurn() {
    if (state.gameOver) return false;
    if (state.mode === 'pvp') return true;
    return state.currentPlayer === 0;
  }

  function renderBoard() {
    dom.boardContainer.dataset.turn = String(state.currentPlayer);
    dom.boardContainer.classList.toggle('is-animating', state.isAnimating);

    // Stores
    const bottomScore = state.board[STORE_BOTTOM];
    const topScore = state.board[STORE_TOP];

    dom.storeRightCount.textContent = String(bottomScore);
    dom.storeLeftCount.textContent = String(topScore);
    dom.bottomScoreValue.textContent = String(bottomScore);
    dom.topScoreValue.textContent = String(topScore);

    renderSeedsInto(dom.storeRightSeeds, bottomScore, 7, true);
    renderSeedsInto(dom.storeLeftSeeds, topScore, 13, true);

    dom.storeRight.classList.toggle('active-turn', !state.gameOver && state.currentPlayer === 0);
    dom.storeLeft.classList.toggle('active-turn', !state.gameOver && state.currentPlayer === 1);
    dom.storeRight.classList.toggle('last-seed', state.lastLandedIndex === STORE_BOTTOM);
    dom.storeLeft.classList.toggle('last-seed', state.lastLandedIndex === STORE_TOP);

    dom.scorePillBottom.classList.toggle('active-turn', !state.gameOver && state.currentPlayer === 0);
    dom.scorePillTop.classList.toggle('active-turn', !state.gameOver && state.currentPlayer === 1);

    // Pits
    const canInteract = !state.isAnimating && isHumanTurn();
    for (let player = 0; player <= 1; player++) {
      const ownerName = getPlayerLabel(player);
      for (let pit = 0; pit < PITS_PER_SIDE; pit++) {
        const bIdx = pitToBoardIndex(player, pit);
        const count = state.board[bIdx];
        const pitEl = getPitElement(player, pit);
        if (!pitEl) continue;

        const badge = pitEl.querySelector('.pit-count');
        const seedsLayer = pitEl.querySelector('.seeds-layer');
        badge.textContent = String(count);
        renderSeedsInto(seedsLayer, count, bIdx + 1, false);

        const isActiveSide = !state.gameOver && state.currentPlayer === player;
        const isSelectable = canInteract && isActiveSide && count > 0;
        const isRecommended =
          state.aiHintEnabled &&
          canInteract &&
          isActiveSide &&
          state.recommendedPit === pit;

        pitEl.classList.toggle('active-turn', isActiveSide);
        pitEl.classList.toggle('selectable', isSelectable);
        pitEl.classList.toggle('ai-recommended', isRecommended);
        pitEl.classList.toggle('last-seed', state.lastLandedIndex === bIdx);
        pitEl.setAttribute('aria-disabled', String(!isSelectable));
        pitEl.tabIndex = isSelectable ? 0 : -1;
        pitEl.setAttribute(
          'aria-label',
          t('pit_aria', { owner: ownerName, num: pit + 1, stones: count })
        );
      }
    }
  }

  /* -------------------- UI Status Updates -------------------- */
  function updatePlayerNamesUI() {
    const bottomName = getPlayerLabel(0);
    const topName = getPlayerLabel(1);
    dom.bottomPlayerName.textContent = bottomName;
    dom.topPlayerName.textContent = topName;
    dom.storeRightOwner.textContent = bottomName;
    dom.storeLeftOwner.textContent = topName;
  }

  function updateTurnUI() {
    dom.turnIndicator.classList.remove('turn-top', 'turn-over');
    if (state.gameOver) {
      dom.turnIndicator.textContent = t('turn_over');
      dom.turnIndicator.classList.add('turn-over');
      return;
    }

    if (state.mode === 'cpu') {
      if (state.currentPlayer === 0) {
        dom.turnIndicator.textContent = t('turn_you');
      } else {
        dom.turnIndicator.textContent = t('turn_cpu');
        dom.turnIndicator.classList.add('turn-top');
      }
    } else {
      if (state.currentPlayer === 0) {
        dom.turnIndicator.textContent = t('turn_p1');
      } else {
        dom.turnIndicator.textContent = t('turn_p2');
        dom.turnIndicator.classList.add('turn-top');
      }
    }
  }

  function updateMoveCounterUI() {
    dom.moveCounterLabel.textContent = t('move_counter', { moves: state.moveCount });
  }

  function updateSoundButtonUI() {
    const on = SoundEngine.isEnabled();
    dom.soundToggleBtn.setAttribute('aria-pressed', String(on));
    const icon = dom.soundToggleBtn.querySelector('.btn-icon');
    if (icon) icon.textContent = on ? '🔊' : '🔇';
    dom.soundToggleLabel.textContent = on ? t('sound_on') : t('sound_off');
  }

  function updateHintButtonUI() {
    dom.aiHintBtn.setAttribute('aria-pressed', String(state.aiHintEnabled));
    dom.aiHintBtn.classList.toggle('is-active', state.aiHintEnabled);
    dom.aiHintBtnLabel.textContent = state.aiHintEnabled ? t('ai_hint_on') : t('ai_hint_off');
  }

  function showBanner(text, type) {
    if (state.bannerTimerId) {
      clearTimeout(state.bannerTimerId);
      state.bannerTimerId = null;
    }
    dom.eventBanner.textContent = text;
    dom.eventBanner.classList.remove('is-capture', 'is-extra');
    if (type === 'capture') dom.eventBanner.classList.add('is-capture');
    if (type === 'extra') dom.eventBanner.classList.add('is-extra');
    dom.eventBanner.classList.add('is-visible');

    state.bannerTimerId = setTimeout(function () {
      dom.eventBanner.classList.remove('is-visible');
    }, 2600);
  }

  function clearBanner() {
    if (state.bannerTimerId) {
      clearTimeout(state.bannerTimerId);
      state.bannerTimerId = null;
    }
    dom.eventBanner.classList.remove('is-visible', 'is-capture', 'is-extra');
    dom.eventBanner.textContent = '';
  }

  /* -------------------- AI Hint Controller -------------------- */
  function refreshAiHint(emitEvent) {
    if (!state.aiHintEnabled) {
      state.recommendedPit = -1;
      state.lastHintData = null;
      dom.aiHintPanel.classList.add('hidden');
      renderBoard();
      return;
    }

    dom.aiHintPanel.classList.remove('hidden');

    if (state.gameOver || state.isAnimating || !isHumanTurn()) {
      state.recommendedPit = -1;
      state.lastHintData = null;
      renderHintPanel();
      renderBoard();
      return;
    }

    const best = analyzeBestMove(state.currentPlayer, 5);
    if (!best) {
      state.recommendedPit = -1;
      state.lastHintData = null;
    } else {
      state.recommendedPit = best.pit;
      state.lastHintData = Object.assign({ player: state.currentPlayer }, best);
      if (emitEvent) {
        Analytics.track('ai_hint_used', {
          mode: state.mode,
          difficulty: state.difficulty,
          recommended_pit: best.pit + 1,
          extra_turn_move: best.extraTurn,
          capture_stones: best.captured
        });
      }
    }

    renderHintPanel();
    renderBoard();
  }

  function renderHintPanel() {
    if (!state.aiHintEnabled) return;

    if (state.gameOver) {
      dom.aiHintMove.textContent = '';
      dom.aiHintReason.textContent = t('ai_hint_gameover');
      dom.aiHintSub.textContent = '';
      return;
    }

    if (!isHumanTurn()) {
      dom.aiHintMove.textContent = '';
      dom.aiHintReason.textContent = t('ai_hint_wait_cpu');
      dom.aiHintSub.textContent = '';
      return;
    }

    if (!state.lastHintData) {
      dom.aiHintMove.textContent = '';
      dom.aiHintReason.textContent = t('ai_hint_thinking');
      dom.aiHintSub.textContent = '';
      return;
    }

    const data = state.lastHintData;
    const sideText = data.player === 0 ? t('ai_hint_side_bottom') : t('ai_hint_side_top');
    dom.aiHintMove.textContent = t('ai_hint_pit', {
      side: sideText,
      num: data.pit + 1,
      stones: data.stones
    });

    let reasonText;
    let predText;
    if (data.extraTurn) {
      reasonText = t('reason_extra_turn');
      predText = t('hint_pred_extra');
    } else if (data.captured > 0) {
      reasonText = t('reason_capture', { count: data.captured });
      predText = t('hint_pred_capture', { count: data.captured });
    } else if (data.deniedOppExtra) {
      reasonText = t('reason_deny_extra');
      predText = t('hint_pred_steady');
    } else if (data.isEndgame) {
      reasonText = t('reason_endgame');
      predText = t('hint_pred_steady');
    } else if (data.storeGain > 0) {
      reasonText = t('reason_score_gain');
      predText = t('hint_pred_steady');
    } else {
      reasonText = t('reason_balanced');
      predText = t('hint_pred_steady');
    }

    dom.aiHintReason.textContent = reasonText;
    const formattedScore = (data.score >= 0 ? '+' : '') + data.score.toFixed(1);
    dom.aiHintSub.textContent = t('hint_sub_eval', {
      score: formattedScore,
      summary: predText
    });
  }

  /* -------------------- Sowing Animation & Turn Execution -------------------- */
  function waitMs(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  function pulseSlot(boardIdx, className) {
    const el = getSlotElementByBoardIndex(boardIdx);
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  async function executeMove(player, pit) {
    if (state.isAnimating || state.gameOver) return;
    const startIdx = pitToBoardIndex(player, pit);
    let stones = state.board[startIdx];
    if (stones <= 0) return;

    const gen = state.gameGeneration;
    state.isAnimating = true;
    state.fastForward = false;
    state.recommendedPit = -1;
    state.lastLandedIndex = -1;
    state.moveCount += 1;
    updateMoveCounterUI();

    state.board[startIdx] = 0;
    SoundEngine.playPickup();
    pulseSlot(startIdx, 'pickup-flash');
    renderBoard();
    showHandBadge(startIdx, stones);

    const pickupPause = state.fastForward ? 24 : scaleMs(210, 750);
    await waitMs(pickupPause);
    if (state.gameGeneration !== gen) return;

    let idx = startIdx;
    let prevIdx = startIdx;
    const skipStore = oppStore(player);
    let step = 0;

    while (stones > 0) {
      if (state.gameGeneration !== gen) return;
      idx = (idx + 1) % 14;
      if (idx === skipStore) continue;

      const flightMs = state.fastForward ? 45 : scaleMs(235);
      showHandBadge(idx, stones);
      await flySeed(prevIdx, idx, startIdx + step, flightMs, 0, gen);
      if (state.gameGeneration !== gen) return;

      state.board[idx] += 1;
      stones -= 1;
      state.lastLandedIndex = idx;
      SoundEngine.playSow(step);
      step += 1;
      renderBoard();
      triggerPlaceEffect(idx);
      prevIdx = idx;

      if (stones > 0) {
        const beatMs = state.fastForward ? 16 : scaleMs(50, 320);
        await waitMs(beatMs);
      }
    }

    hideHandBadge();

    const lastIndex = idx;
    const myStore = ownStore(player);
    let extraTurn = false;

    if (state.rules.extraTurn && lastIndex === myStore) {
      extraTurn = true;
    } else if (state.rules.capture && isOwnPit(player, lastIndex) && state.board[lastIndex] === 1) {
      const oppIdx = 12 - lastIndex;
      if (state.board[oppIdx] > 0) {
        const capturedTotal = state.board[oppIdx] + 1;
        pulseSlot(lastIndex, 'captured-flash');
        pulseSlot(oppIdx, 'captured-flash');
        await waitMs(state.fastForward ? 50 : scaleMs(220, 650));
        if (state.gameGeneration !== gen) return;

        const volleyCount = Math.min(8, capturedTotal);
        const volley = [];
        for (let v = 0; v < volleyCount; v++) {
          volley.push({
            from: v === 0 ? lastIndex : oppIdx,
            to: myStore,
            color: (oppIdx + v) % 6
          });
        }

        state.board[lastIndex] = 0;
        state.board[oppIdx] = 0;
        renderBoard();

        await flySeedVolley(volley, 340, gen);
        if (state.gameGeneration !== gen) return;

        state.board[myStore] += capturedTotal;
        state.captureCount += 1;
        state.lastLandedIndex = myStore;

        SoundEngine.playCapture();
        renderBoard();
        triggerPlaceEffect(myStore);
        pulseSlot(myStore, 'captured-flash');

        showBanner(
          t('banner_capture', { player: getPlayerLabel(player), count: capturedTotal }),
          'capture'
        );

        Analytics.track('capture_stones', {
          mode: state.mode,
          difficulty: state.difficulty,
          actor: player === 0 ? 'bottom' : 'top',
          captured_count: capturedTotal
        });
      }
    }

    // Check game end condition
    if (isSideEmpty(state.board, 0) || isSideEmpty(state.board, 1)) {
      await waitMs(state.fastForward ? 60 : scaleMs(240, 650));
      if (state.gameGeneration !== gen) return;

      const sweepFlights = [];
      let sweptBottom = 0;
      let sweptTop = 0;

      for (let i = 0; i < 6; i++) {
        if (state.board[i] > 0) {
          sweptBottom += state.board[i];
          const countToFly = Math.min(2, state.board[i]);
          for (let c = 0; c < countToFly; c++) {
            sweepFlights.push({ from: i, to: STORE_BOTTOM, color: (i + c) % 6 });
          }
          state.board[i] = 0;
        }
      }
      for (let j = 7; j < 13; j++) {
        if (state.board[j] > 0) {
          sweptTop += state.board[j];
          const countToFly = Math.min(2, state.board[j]);
          for (let c = 0; c < countToFly; c++) {
            sweepFlights.push({ from: j, to: STORE_TOP, color: (j + c) % 6 });
          }
          state.board[j] = 0;
        }
      }

      if (sweepFlights.length > 0) {
        renderBoard();
        await flySeedVolley(sweepFlights, 340, gen);
        if (state.gameGeneration !== gen) return;
      }

      state.board[STORE_BOTTOM] += sweptBottom;
      state.board[STORE_TOP] += sweptTop;
      const swept = sweptBottom + sweptTop;

      state.gameOver = true;
      state.isAnimating = false;
      if (swept > 0) {
        triggerPlaceEffect(sweptBottom > 0 ? STORE_BOTTOM : STORE_TOP);
        pulseSlot(sweptBottom > 0 ? STORE_BOTTOM : STORE_TOP, 'captured-flash');
        showBanner(t('banner_sweep'), 'extra');
      }
      renderBoard();
      updateTurnUI();
      finishGame();
      return;
    }

    // Next turn handling
    if (extraTurn) {
      state.extraTurnCount += 1;
      SoundEngine.playExtraTurn();
      const extraKey =
        state.mode === 'cpu'
          ? (player === 0 ? 'banner_extra_you' : 'banner_extra_cpu')
          : (player === 0 ? 'banner_extra_p1' : 'banner_extra_p2');
      showBanner(t(extraKey), 'extra');

      Analytics.track('extra_turn', {
        mode: state.mode,
        difficulty: state.difficulty,
        actor: player === 0 ? 'bottom' : 'top'
      });
    } else {
      state.currentPlayer = 1 - player;
    }

    state.isAnimating = false;
    updateTurnUI();
    renderBoard();

    if (state.mode === 'cpu' && state.currentPlayer === 1) {
      if (state.aiHintEnabled) {
        renderHintPanel();
      }
      scheduleCpuTurn();
    } else {
      refreshAiHint(false);
    }
  }

  function scheduleCpuTurn() {
    if (state.cpuTimerId) {
      clearTimeout(state.cpuTimerId);
      state.cpuTimerId = null;
    }
    const gen = state.gameGeneration;
    const thinkMs = scaleMs(500, 1200);
    state.cpuTimerId = setTimeout(function () {
      state.cpuTimerId = null;
      if (state.gameGeneration !== gen || state.gameOver || state.currentPlayer !== 1) return;
      const chosenPit = chooseCpuMove();
      if (chosenPit >= 0) {
        executeMove(1, chosenPit);
      }
    }, thinkMs);
  }

  /* -------------------- Game Over & Modal -------------------- */
  function finishGame() {
    const bottomScore = state.board[STORE_BOTTOM];
    const topScore = state.board[STORE_TOP];
    let result = 'draw';

    if (bottomScore > topScore) {
      result = 'bottom_win';
      SoundEngine.playWin();
    } else if (topScore > bottomScore) {
      result = 'top_win';
      if (state.mode === 'cpu') {
        SoundEngine.playLose();
      } else {
        SoundEngine.playWin();
      }
    } else {
      SoundEngine.playDraw();
    }

    Analytics.track('game_end', {
      mode: state.mode,
      difficulty: state.difficulty,
      result: result,
      bottom_score: bottomScore,
      top_score: topScore,
      moves: state.moveCount,
      extra_turns: state.extraTurnCount,
      captures: state.captureCount
    });

    if (
      state.mode === 'cpu' &&
      window.ScoreAPI &&
      typeof window.ScoreAPI.recordAndNotify === 'function'
    ) {
      window.ScoreAPI.recordAndNotify({
        gameId: 'mnkr',
        score: bottomScore,
        order: 'desc',
        meta: {
          result: result,
          difficulty: state.difficulty,
          stones: state.initialStones,
          cpuScore: topScore,
          moves: state.moveCount
        }
      });
    }

    populateGameOverModal();
    dom.gameoverModal.classList.remove('hidden');
    if (state.aiHintEnabled) {
      renderHintPanel();
    }
  }

  function populateGameOverModal() {
    const bottomScore = state.board[STORE_BOTTOM];
    const topScore = state.board[STORE_TOP];

    dom.modalBottomLabel.textContent = getPlayerLabel(0);
    dom.modalTopLabel.textContent = getPlayerLabel(1);
    dom.modalBottomScore.textContent = String(bottomScore);
    dom.modalTopScore.textContent = String(topScore);

    if (bottomScore > topScore) {
      dom.modalTrophy.textContent = '🏆';
      dom.modalTitle.textContent = state.mode === 'cpu' ? t('result_win_you') : t('result_win_p1');
      dom.modalSubtitle.textContent = state.mode === 'cpu' ? t('result_sub_win') : t('result_sub_pvp');
    } else if (topScore > bottomScore) {
      dom.modalTrophy.textContent = state.mode === 'cpu' ? '🤖' : '🏆';
      dom.modalTitle.textContent = state.mode === 'cpu' ? t('result_lose_you') : t('result_win_p2');
      dom.modalSubtitle.textContent = state.mode === 'cpu' ? t('result_sub_lose') : t('result_sub_pvp');
    } else {
      dom.modalTrophy.textContent = '🤝';
      dom.modalTitle.textContent = t('result_draw');
      dom.modalSubtitle.textContent = t('result_sub_draw');
    }

    dom.modalStats.textContent = t('modal_stats', {
      moves: state.moveCount,
      extra: state.extraTurnCount,
      captures: state.captureCount
    });
  }

  /* -------------------- Reset & Event Handlers -------------------- */
  function resetGame(trackStart) {
    if (state.cpuTimerId) {
      clearTimeout(state.cpuTimerId);
      state.cpuTimerId = null;
    }

    state.gameGeneration += 1;
    clearAnimLayer();
    state.isAnimating = false;
    state.fastForward = false;
    state.gameOver = false;
    state.currentPlayer = 0;
    state.lastLandedIndex = -1;
    state.recommendedPit = -1;
    state.lastHintData = null;
    state.moveCount = 0;
    state.extraTurnCount = 0;
    state.captureCount = 0;

    for (let i = 0; i < 14; i++) {
      state.board[i] = (i === STORE_BOTTOM || i === STORE_TOP) ? 0 : state.initialStones;
    }

    dom.gameoverModal.classList.add('hidden');
    clearBanner();
    updatePlayerNamesUI();
    updateTurnUI();
    updateMoveCounterUI();
    renderBoard();
    refreshAiHint(false);

    if (trackStart) {
      Analytics.track('game_start', {
        mode: state.mode,
        difficulty: state.difficulty,
        initial_stones: state.initialStones,
        extra_turn_rule: state.rules.extraTurn,
        capture_rule: state.rules.capture
      });
    }
  }

  function handlePitClick(player, pit) {
    if (state.isAnimating || state.gameOver) return;
    if (!isHumanTurn() || state.currentPlayer !== player) return;
    if (state.board[pitToBoardIndex(player, pit)] <= 0) return;
    executeMove(player, pit);
  }

  function bindEvents() {
    dom.boardContainer.addEventListener('click', function () {
      if (state.isAnimating) {
        state.fastForward = true;
      }
    });

    dom.modeSelect.addEventListener('change', function () {
      state.mode = dom.modeSelect.value === 'pvp' ? 'pvp' : 'cpu';
      dom.difficultyGroup.classList.toggle('hidden', state.mode === 'pvp');
      resetGame(true);
    });

    dom.difficultySelect.addEventListener('change', function () {
      state.difficulty = dom.difficultySelect.value;
      resetGame(true);
    });

    dom.stonesSelect.addEventListener('change', function () {
      const parsed = parseInt(dom.stonesSelect.value, 10);
      state.initialStones = (parsed >= 3 && parsed <= 6) ? parsed : 4;
      resetGame(true);
    });

    dom.extraTurnToggle.addEventListener('change', function () {
      state.rules.extraTurn = dom.extraTurnToggle.checked;
      refreshAiHint(false);
    });

    dom.captureToggle.addEventListener('change', function () {
      state.rules.capture = dom.captureToggle.checked;
      refreshAiHint(false);
    });

    if (dom.speedSlider) {
      dom.speedSlider.addEventListener('input', function () {
        applySpeedUI(dom.speedSlider.value, true);
      });
    }

    dom.aiHintBtn.addEventListener('click', function () {
      state.aiHintEnabled = !state.aiHintEnabled;
      updateHintButtonUI();
      refreshAiHint(state.aiHintEnabled);
    });

    dom.resetBtn.addEventListener('click', function () {
      resetGame(true);
    });

    dom.langToggleBtn.addEventListener('click', function () {
      applyLanguage(state.lang === 'ja' ? 'en' : 'ja');
    });

    dom.soundToggleBtn.addEventListener('click', function () {
      SoundEngine.setEnabled(!SoundEngine.isEnabled());
      updateSoundButtonUI();
      if (SoundEngine.isEnabled()) {
        SoundEngine.playPickup();
      }
    });

    dom.rulesToggleBtn.addEventListener('click', function () {
      const willOpen = dom.rulesPanel.classList.contains('hidden');
      dom.rulesPanel.classList.toggle('hidden', !willOpen);
      dom.rulesToggleBtn.setAttribute('aria-expanded', String(willOpen));
    });

    dom.rulesCloseBtn.addEventListener('click', function () {
      dom.rulesPanel.classList.add('hidden');
      dom.rulesToggleBtn.setAttribute('aria-expanded', 'false');
    });

    dom.modalReplayBtn.addEventListener('click', function () {
      resetGame(true);
    });

    dom.modalCloseBtn.addEventListener('click', function () {
      dom.gameoverModal.classList.add('hidden');
    });

    dom.gameoverModal.addEventListener('click', function (ev) {
      if (ev.target === dom.gameoverModal) {
        dom.gameoverModal.classList.add('hidden');
      }
    });
  }

  /* -------------------- Bootstrap -------------------- */
  function init() {
    state.lang = detectInitialLang();
    Analytics.init(state.lang);
    buildPitElements();
    bindEvents();
    applySpeedUI(loadSavedSpeed(), false);
    applyLanguage(state.lang);
    resetGame(false);

    Analytics.track('game_app_loaded', {
      mode: state.mode,
      difficulty: state.difficulty,
      initial_stones: state.initialStones
    });
    Analytics.track('game_start', {
      mode: state.mode,
      difficulty: state.difficulty,
      initial_stones: state.initialStones,
      extra_turn_rule: state.rules.extraTurn,
      capture_rule: state.rules.capture
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
