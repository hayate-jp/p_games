'use strict';

(function () {
  const GAME_ID = 'mahjong';
  const TRACK_GAME_NAME = 'mahjong';
  const SCORE_ORDER = 'desc';

  const SPEED_PRESETS = {
    slow: 1400,
    normal: 800,
    fast: 350
  };

  const AI_PROFILES = {
    speed: {
      shantenMult: 1.25,
      ukeireMult: 2.15,
      tenpaiWaitPower: 1.45,
      tenpaiPtsPower: 0.48,
      valueMult: 0.35,
      doraKeepMult: 0.52,
      yakuChaseMult: 0.45,
      shapeMult: 1.5,
      riichiDefMult: 0.78
    },
    balance: {
      shantenMult: 1.0,
      ukeireMult: 1.15,
      tenpaiWaitPower: 1.0,
      tenpaiPtsPower: 1.0,
      valueMult: 1.0,
      doraKeepMult: 1.0,
      yakuChaseMult: 1.0,
      shapeMult: 1.0,
      riichiDefMult: 1.0
    },
    power: {
      shantenMult: 0.78,
      ukeireMult: 0.55,
      tenpaiWaitPower: 0.58,
      tenpaiPtsPower: 1.42,
      valueMult: 2.4,
      doraKeepMult: 2.2,
      yakuChaseMult: 2.0,
      shapeMult: 0.85,
      riichiDefMult: 0.68
    }
  };

  const WIND_CHARS_JA = ['東', '南', '西', '北'];
  const WIND_CHARS_EN = ['E', 'S', 'W', 'N'];
  const MAN_KANJI = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const HONOR_KANJI = ['東', '南', '西', '北', '白', '發', '中'];

  const DICT = {
    ja: {
      page_title: '麻雀（Mahjong） - AI打牌サポート＆リアル演出',
      meta_desc: '河と手牌から最大打点・期待値を算出するAI捨て牌サポート、ツモ・打牌アニメーション、CPU思考速度調整を備えた本格4人打ちブラウザ麻雀。',
      portal_back: '← ポータルへ戻る',
      app_title: '麻雀（Mahjong）',
      app_subtitle: 'AI打牌サポート＆リアル4人卓',
      sound_toggle_aria: '効果音の切り替え',
      rules_btn: 'ルール',
      rules_title: '麻雀の遊び方・操作ガイド',
      rule_1: '自分の手番では山から1枚ツモり、手牌の一番右（ツモ枠）に表示されます。不要な牌をクリック（またはタップ）して捨ててください。',
      rule_2: '4面子1雀頭（または七対子・国士無双）と1役以上を揃えると、ツモまたはロンで和了できます。',
      rule_3: '鳴き（ポン・チー・カン）やリーチ・和了が可能なときは、手牌上部にアクションボタンが表示されます。',
      rule_4: 'AI打牌サポートをONにすると、河の捨て牌・残り枚数・ドラ・役構成・危険度を総合評価し、期待打点が最も高い捨て牌をハイライト＆理由付きで提案します。',
      rule_5: 'CPUの思考・打牌テンポは「じっくり / 標準 / サクサク」およびスライダー（300ms〜2500ms）でいつでも変更できます。',
      close_btn: '閉じる',
      mode_label: '対局形式',
      mode_tonpu: '東風戦 (4局)',
      mode_onehand: '一局戦 (練習)',
      mode_hanchan: '半荘戦 (8局)',
      cpu_speed_label: 'CPU速度',
      speed_slow: 'じっくり',
      speed_normal: '標準',
      speed_fast: 'サクサク',
      ai_support_on: 'AI打牌サポート: ON',
      ai_support_off: 'AI打牌サポート: OFF',
      no_call_on: '鳴きなし: ON',
      no_call_off: '鳴きなし: OFF',
      landscape_title: '横向き画面でプレイしてください',
      landscape_desc: '4人打ち麻雀卓の牌や河を見やすく操作するため、端末を横向き（ランドスケープ）に回転してください。',
      landscape_lock_btn: '横向き全画面で開く',
      best_label: 'ベスト',
      reset_btn: '新規対局',
      dora_label: 'ドラ表示',
      wall_left: '残り',
      player_name: 'あなた',
      cpu_shimo: 'CPU 下家',
      cpu_toimen: 'CPU 対面',
      cpu_kami: 'CPU 上家',
      tsumo_slot_label: 'ツモ',
      ai_panel_title: 'AI打牌サポート（河×手牌 多面解析）',
      ai_mode_speed: '⚡ 速攻',
      ai_mode_balance: '⚖️ バランス',
      ai_mode_power: '🔥 高打点',
      next_round_btn: '次の局へ',
      final_result_btn: '最終結果を見る',
      final_score_label: '最終持ち点',
      wins_stat_label: '通算トップ回数',
      games_stat_label: '通算対局数',
      play_again: 'もう一度対局',
      riichi_badge: 'リーチ',
      state_draw: 'ツモ中…',
      state_think: '思考中…',
      state_discard: '打牌！',
      turn_player: 'あなたの手番：捨てる牌を選んでください',
      turn_riichi_select: 'リーチ宣言：捨てる牌を選んでください（青枠）',
      turn_call_prompt: '鳴き・和了のチャンス！アクションを選択してください',
      turn_cpu: '{name} の手番',
      shanten_win: '和了形！',
      shanten_tenpai: 'テンパイ',
      shanten_n: '{n}向聴',
      btn_tsumo: 'ツモ和了',
      btn_ron: 'ロン和了',
      btn_riichi: 'リーチ',
      btn_pon: 'ポン',
      btn_chi: 'チー',
      btn_kan: 'カン',
      btn_pass: 'スルー',
      btn_cancel: 'キャンセル',
      ai_off_msg: 'AI打牌サポートはOFFです。上部のボタンからいつでもONにできます。',
      ai_wait_msg: 'あなたの手番になると、河と手牌から最大打点の捨て牌をリアルタイム解析します。',
      ai_riichi_locked: 'リーチ中はツモ切り固定です（和了牌をツモると和了ボタンが出ます）。',
      ai_rec_cut: '推奨打牌：{tile} 切り',
      ai_metric_ukeire: '有効牌 {n}枚',
      ai_metric_ev: '期待打点目安 {pts}点',
      ai_metric_dora: 'ドラ {n}',
      ai_metric_safe_high: '安全度: 高',
      ai_metric_safe_mid: '安全度: 中',
      ai_metric_safe_low: '安全度: 注意',
      ai_alt_prefix: '次点:',
      round_title_tsumo: '{name} ツモ和了！',
      round_title_ron: '{name} ロン和了！',
      round_title_draw: '流局（荒牌平局）',
      round_sub_ron: '放銃: {loser}',
      round_sub_tsumo: '全員から支払い',
      round_sub_draw_tenpai: 'テンパイ: {names}',
      round_sub_draw_none: '全員ノーテン',
      gameover_win: '対局終了 — 1位トップ！',
      gameover_lose: '対局終了 — {rank}位',
      gameover_sub: 'お疲れさまでした！最終持ち点を記録しました。',
      rank_suffix: '位',
      honba_suffix: '本場',
      han_unit: '翻',
      fu_unit: '符',
      pts_unit: '点',
      mangan: '満貫',
      haneman: '跳満',
      baiman: '倍満',
      sanbaiman: '三倍満',
      yakuman: '役満'
    },
    en: {
      page_title: 'Mahjong - AI Discard Advisor & Realistic Table',
      meta_desc: 'Authentic 4-player Riichi Mahjong with river+hand max-score AI discard advisor, realistic draw/discard animations, and adjustable CPU speed.',
      portal_back: '← Back to Portal',
      app_title: 'Mahjong (Riichi)',
      app_subtitle: 'AI Discard Advisor & 4P Table',
      sound_toggle_aria: 'Toggle sound effects',
      rules_btn: 'Rules',
      rules_title: 'How to Play Mahjong',
      rule_1: 'On your turn, your drawn tile appears separated on the far right (Tsumo slot). Click or tap any tile to discard.',
      rule_2: 'Complete 4 melds + 1 pair (or 7 Pairs / 13 Orphans) with at least 1 Yaku to win by Tsumo or Ron.',
      rule_3: 'When Pon, Chi, Kan, Riichi, or Win is available, action buttons appear above your hand.',
      rule_4: 'Enable AI Discard Support to evaluate rivers, remaining tiles, Dora, Yaku potential, and safety for the highest expected value discard.',
      rule_5: 'Adjust CPU thinking tempo anytime using presets (Slow / Normal / Fast) or the 300ms–2500ms slider.',
      close_btn: 'Close',
      mode_label: 'Match',
      mode_tonpu: 'East Only (4)',
      mode_onehand: '1-Hand Practice',
      mode_hanchan: 'East-South (8)',
      cpu_speed_label: 'CPU Speed',
      speed_slow: 'Slow',
      speed_normal: 'Normal',
      speed_fast: 'Fast',
      ai_support_on: 'AI Advisor: ON',
      ai_support_off: 'AI Advisor: OFF',
      no_call_on: 'No Calls: ON',
      no_call_off: 'No Calls: OFF',
      landscape_title: 'Please Rotate to Landscape',
      landscape_desc: 'Rotate your device to landscape mode for the full 4-player Mahjong table layout.',
      landscape_lock_btn: 'Open Landscape Fullscreen',
      best_label: 'Best',
      reset_btn: 'New Match',
      dora_label: 'Dora Ind.',
      wall_left: 'Wall',
      player_name: 'You',
      cpu_shimo: 'CPU Right',
      cpu_toimen: 'CPU Across',
      cpu_kami: 'CPU Left',
      tsumo_slot_label: 'Draw',
      ai_panel_title: 'AI Discard Advisor (Multi-Mode Pro Analysis)',
      ai_mode_speed: '⚡ Speed',
      ai_mode_balance: '⚖️ Balance',
      ai_mode_power: '🔥 High Score',
      next_round_btn: 'Next Hand',
      final_result_btn: 'Final Results',
      final_score_label: 'Final Points',
      wins_stat_label: '1st Place Wins',
      games_stat_label: 'Matches Played',
      play_again: 'Play Again',
      riichi_badge: 'RIICHI',
      state_draw: 'Drawing…',
      state_think: 'Thinking…',
      state_discard: 'Discard!',
      turn_player: 'Your turn: choose a tile to discard',
      turn_riichi_select: 'Riichi declaration: pick a blue-highlighted discard',
      turn_call_prompt: 'Call / Win opportunity! Choose an action',
      turn_cpu: "{name}'s turn",
      shanten_win: 'Winning Hand!',
      shanten_tenpai: 'Tenpai',
      shanten_n: '{n}-Shanten',
      btn_tsumo: 'TSUMO',
      btn_ron: 'RON',
      btn_riichi: 'RIICHI',
      btn_pon: 'PON',
      btn_chi: 'CHI',
      btn_kan: 'KAN',
      btn_pass: 'PASS',
      btn_cancel: 'Cancel',
      ai_off_msg: 'AI Discard Advisor is OFF. Toggle it ON above anytime.',
      ai_wait_msg: 'On your turn, AI analyzes rivers and your hand to recommend the highest expected-value discard.',
      ai_riichi_locked: 'In Riichi: auto-discarding drawn tiles until a winning tile arrives.',
      ai_rec_cut: 'Recommended Discard: {tile}',
      ai_metric_ukeire: '{n} waits',
      ai_metric_ev: 'Est. {pts} pts',
      ai_metric_dora: 'Dora {n}',
      ai_metric_safe_high: 'Safety: High',
      ai_metric_safe_mid: 'Safety: Med',
      ai_metric_safe_low: 'Safety: Risky',
      ai_alt_prefix: 'Alt:',
      round_title_tsumo: '{name} Wins by Tsumo!',
      round_title_ron: '{name} Wins by Ron!',
      round_title_draw: 'Exhaustive Draw',
      round_sub_ron: 'Dealt in by: {loser}',
      round_sub_tsumo: 'All opponents pay',
      round_sub_draw_tenpai: 'Tenpai: {names}',
      round_sub_draw_none: 'All Noten',
      gameover_win: 'Match Complete — 1st Place!',
      gameover_lose: 'Match Complete — #{rank}',
      gameover_sub: 'Great match! Your final score has been saved.',
      rank_suffix: '',
      honba_suffix: ' Honba',
      han_unit: ' Han',
      fu_unit: ' Fu',
      pts_unit: ' pts',
      mangan: 'Mangan',
      haneman: 'Haneman',
      baiman: 'Baiman',
      sanbaiman: 'Sanbaiman',
      yakuman: 'Yakuman'
    }
  };

  const store = window.PStorage ? window.PStorage.namespace(GAME_ID) : null;
  const sound = window.PAudioUI
    ? window.PAudioUI.createSoundManager({ gameId: GAME_ID })
    : null;

  const dom = {
    modeSelect: document.getElementById('mode-select'),
    speedSlider: document.getElementById('cpu-speed-slider'),
    speedValue: document.getElementById('cpu-speed-value'),
    speedPresetBtns: Array.from(document.querySelectorAll('.speed-preset-btn')),
    aiToggleBtn: document.getElementById('ai-toggle-btn'),
    aiToggleLabel: document.getElementById('ai-toggle-label'),
    noCallToggleBtn: document.getElementById('no-call-toggle-btn'),
    noCallToggleLabel: document.getElementById('no-call-toggle-label'),
    bestValue: document.getElementById('best-value'),
    resetBtn: document.getElementById('reset-btn'),
    rulesToggleBtn: document.getElementById('rules-toggle-btn'),
    rulesPanel: document.getElementById('rules-panel'),
    rulesCloseBtn: document.getElementById('rules-close-btn'),
    roundLabel: document.getElementById('round-label'),
    honbaLabel: document.getElementById('honba-label'),
    doraIndicators: document.getElementById('dora-indicators'),
    wallSource: document.getElementById('wall-source'),
    wallCount: document.getElementById('wall-count'),
    kyotakuCount: document.getElementById('kyotaku-count'),
    turnBanner: document.getElementById('turn-banner'),
    actionBar: document.getElementById('action-bar'),
    chiChoiceBar: document.getElementById('chi-choice-bar'),
    callBanner: document.getElementById('call-banner'),
    animLayer: document.getElementById('anim-layer'),
    shantenBadge: document.getElementById('shanten-badge'),
    tsumoSlot: document.getElementById('tsumo-slot'),
    aiPanel: document.getElementById('ai-panel'),
    aiModeBtns: Array.from(document.querySelectorAll('.ai-mode-btn')),
    aiShantenPill: document.getElementById('ai-shanten-pill'),
    aiRecTile: document.getElementById('ai-rec-tile'),
    aiRecHeadline: document.getElementById('ai-rec-headline'),
    aiRecReason: document.getElementById('ai-rec-reason'),
    aiRecMetrics: document.getElementById('ai-rec-metrics'),
    aiAltList: document.getElementById('ai-alt-list'),
    roundModal: document.getElementById('round-modal'),
    roundModalTitle: document.getElementById('round-modal-title'),
    roundModalBadge: document.getElementById('round-modal-badge'),
    roundModalSubtitle: document.getElementById('round-modal-subtitle'),
    roundWinningHand: document.getElementById('round-winning-hand'),
    roundYakuList: document.getElementById('round-yaku-list'),
    roundScoreSummary: document.getElementById('round-score-summary'),
    roundStandings: document.getElementById('round-standings'),
    nextRoundBtn: document.getElementById('next-round-btn'),
    gameoverModal: document.getElementById('gameover-modal'),
    gameoverTitle: document.getElementById('gameover-title'),
    gameoverSubtitle: document.getElementById('gameover-subtitle'),
    finalRankings: document.getElementById('final-rankings'),
    finalScoreValue: document.getElementById('final-score-value'),
    finalBestValue: document.getElementById('final-best-value'),
    finalWinsValue: document.getElementById('final-wins-value'),
    finalGamesValue: document.getElementById('final-games-value'),
    modalReplayBtn: document.getElementById('modal-replay-btn'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    landscapeLockBtn: document.getElementById('landscape-lock-btn'),
    seats: [0, 1, 2, 3].map(function (i) {
      return {
        root: document.getElementById('seat-' + i),
        wind: document.getElementById('wind-' + i),
        name: document.getElementById('name-' + i),
        score: document.getElementById('score-' + i),
        riichi: document.getElementById('riichi-' + i),
        state: document.getElementById('state-' + i),
        hand: document.getElementById('hand-' + i),
        melds: document.getElementById('melds-' + i),
        river: document.getElementById('river-' + i)
      };
    })
  };

  // =========================================================================
  // Persistent State & Runtime State
  // =========================================================================
  const state = {
    mode: store ? store.getEnum('mode', ['tonpu', 'onehand', 'hanchan'], 'tonpu') : 'tonpu',
    cpuSpeedMs: clampNumber(store ? store.getNumber('cpu_speed_ms', 800) : 800, 300, 2500),
    aiEnabled: store ? store.getBoolean('ai_enabled', true) : true,
    noCall: store ? store.getBoolean('no_call', false) : false,
    aiMode: store ? store.getEnum('ai_mode', ['speed', 'balance', 'power'], 'balance') : 'balance',
    bestScore: store ? store.getNumber('best_score', 25000) : 25000,
    totalWins: store ? store.getNumber('total_wins', 0) : 0,
    totalGames: store ? store.getNumber('total_games', 0) : 0,

    // Match & Round state
    roundGen: 0,
    matchOver: false,
    roundOver: false,
    isAnimating: false,
    dealerSeat: 0,
    roundWind: 0, // 0=East, 1=South
    roundNumber: 1, // 1..4
    honba: 0,
    kyotaku: 0,
    wall: [],
    deadWall: [],
    doraIndicators: [],
    uraIndicators: [],
    turnSeat: 0,
    phase: 'idle', // 'player_discard', 'player_riichi_select', 'player_call', 'cpu_turn', 'round_over', 'match_over'
    players: [],
    lastDiscard: null, // { seat, tile, riverIndex }
    pendingCallOptions: null,
    riichiCandidates: new Set(),
    aiAdvice: null,
    activeSleepResolvers: [],
    callBannerTimer: null,
    lastRoundSummary: null
  };

  function clampNumber(val, min, max) {
    const n = Number(val);
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function isEn() {
    return window.I18N && typeof window.I18N.getLang === 'function' && window.I18N.getLang() === 'en';
  }

  function t(key, vars) {
    if (window.I18N && typeof window.I18N.t === 'function') {
      return window.I18N.t(DICT, key, vars);
    }
    const base = (DICT.ja && DICT.ja[key]) || key;
    if (!vars) return base;
    return Object.keys(vars).reduce(function (acc, k) {
      return acc.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
    }, base);
  }

  function track(eventName, params) {
    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track(eventName, params);
    }
  }

  function bindAction(el, handler, cooldownMs) {
    if (!el) return;
    if (window.PAudioUI && typeof window.PAudioUI.bindAction === 'function') {
      window.PAudioUI.bindAction(el, handler, { cooldownMs: cooldownMs || 220 });
    } else {
      el.addEventListener('click', handler);
    }
  }

  // =========================================================================
  // Audio Effects (Web Audio API via PAudioUI)
  // =========================================================================
  function playDrawSound() {
    if (!sound || !sound.isEnabled()) return;
    sound.playTone({ freq: 420, endFreq: 560, duration: 0.055, gain: 0.05, type: 'triangle' });
  }

  function playDiscardSound() {
    if (!sound || !sound.isEnabled()) return;
    const ctx = sound.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Crisp ivory clack (bandpass noise burst)
      const noiseBuf = sound.getNoiseBuffer(0.06);
      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1950, now);
        filter.Q.setValueAtTime(2.6, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.05);
      }
      // Subtle felt thud resonance
      sound.playTone({ freq: 260, endFreq: 115, duration: 0.055, gain: 0.11, type: 'triangle' });
      // Secondary micro-bounce click
      sound.playTone({ freq: 1480, endFreq: 900, duration: 0.025, delay: 0.04, gain: 0.045, type: 'sine' });
    } catch (_err) {
      // Safe fallback
    }
  }

  function playCallSound() {
    if (!sound || !sound.isEnabled()) return;
    sound.playTone({ freq: 523, endFreq: 659, duration: 0.1, gain: 0.09, type: 'triangle' });
    sound.playTone({ freq: 659, endFreq: 784, duration: 0.12, delay: 0.07, gain: 0.09, type: 'triangle' });
  }

  function playWinSound() {
    if (!sound || !sound.isEnabled()) return;
    const notes = [523, 659, 784, 1046];
    notes.forEach(function (f, idx) {
      sound.playTone({ freq: f, duration: 0.16, delay: idx * 0.08, gain: 0.09, type: 'sine' });
    });
  }

  // =========================================================================
  // Tile Utilities & Pure SVG Renderer
  // =========================================================================
  function isSuit(type) {
    return type >= 0 && type < 27;
  }

  function tileSuit(type) {
    return Math.floor(type / 9); // 0=m, 1=p, 2=s, 3=z
  }

  function tileNum(type) {
    return (type % 9) + 1; // 1..9 for suits, 1..7 for honors
  }

  function isTerminalOrHonor(type) {
    if (type >= 27) return true;
    const n = type % 9;
    return n === 0 || n === 8;
  }

  function isSimple(type) {
    return type < 27 && type % 9 >= 1 && type % 9 <= 7;
  }

  function isHonor(type) {
    return type >= 27;
  }

  function doraFromIndicator(indType) {
    if (indType < 27) {
      const base = Math.floor(indType / 9) * 9;
      return base + ((indType + 1) % 9);
    }
    if (indType <= 30) {
      return 27 + ((indType - 27 + 1) % 4);
    }
    return 31 + ((indType - 31 + 1) % 3);
  }

  function getActiveDoraTypes() {
    return state.doraIndicators.map(function (tObj) {
      return doraFromIndicator(tObj.type);
    });
  }

  function tileLabel(type, isRed) {
    const en = isEn();
    if (type < 9) {
      const n = type + 1;
      return (isRed ? (en ? 'Red ' : '赤') : '') + (en ? n + 'm' : n + '萬');
    }
    if (type < 18) {
      const n = type - 8;
      return (isRed ? (en ? 'Red ' : '赤') : '') + (en ? n + 'p' : n + '筒');
    }
    if (type < 27) {
      const n = type - 17;
      return (isRed ? (en ? 'Red ' : '赤') : '') + (en ? n + 's' : n + '索');
    }
    const honorsEn = ['East', 'South', 'West', 'North', 'White', 'Green', 'Red'];
    return en ? honorsEn[type - 27] : HONOR_KANJI[type - 27];
  }

  function sortTiles(tiles) {
    return tiles.sort(function (a, b) {
      if (a.type !== b.type) return a.type - b.type;
      if (a.isRed !== b.isRed) return a.isRed ? 1 : -1;
      return a.id - b.id;
    });
  }

  function buildTileSvgMarkup(type, isRed) {
    const redMark = isRed
      ? '<circle cx="38" cy="10" r="3.4" fill="#dc2626" stroke="#fff" stroke-width="0.9"/>'
      : '';

    // Manzu (0..8)
    if (type < 9) {
      const numColor = isRed ? '#dc2626' : '#1e293b';
      return (
        '<svg viewBox="0 0 46 64" aria-hidden="true">' +
        redMark +
        '<text x="23" y="27" text-anchor="middle" font-size="22" font-weight="900" fill="' +
        numColor +
        '" font-family="serif">' +
        MAN_KANJI[type] +
        '</text>' +
        '<text x="23" y="54" text-anchor="middle" font-size="21" font-weight="900" fill="#c81e1e" font-family="serif">萬</text>' +
        '</svg>'
      );
    }

    // Pinzu (9..17)
    if (type < 18) {
      const n = type - 8;
      if (n === 1) {
        return (
          '<svg viewBox="0 0 46 64" aria-hidden="true">' +
          '<circle cx="23" cy="32" r="15.5" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1.4"/>' +
          '<circle cx="23" cy="32" r="11" fill="#f8fafc" stroke="#1d4ed8" stroke-width="1.2" stroke-dasharray="3 2"/>' +
          '<circle cx="23" cy="32" r="6.2" fill="#dc2626"/>' +
          '<circle cx="23" cy="32" r="2.2" fill="#fef08a"/>' +
          '</svg>'
        );
      }
      const layouts = {
        2: [[23, 18, '#15803d'], [23, 46, '#1d4ed8']],
        3: [[13, 16, '#1d4ed8'], [23, 32, '#dc2626'], [33, 48, '#15803d']],
        4: [[14, 18, '#1d4ed8'], [32, 18, '#15803d'], [14, 46, '#15803d'], [32, 46, '#1d4ed8']],
        5: [[13, 16, '#1d4ed8'], [33, 16, '#15803d'], [23, 32, '#dc2626'], [13, 48, '#15803d'], [33, 48, '#1d4ed8']],
        6: [[14, 15, '#15803d'], [32, 15, '#15803d'], [14, 34, '#dc2626'], [32, 34, '#dc2626'], [14, 50, '#dc2626'], [32, 50, '#dc2626']],
        7: [[12, 14, '#15803d'], [23, 18, '#15803d'], [34, 22, '#15803d'], [14, 38, '#dc2626'], [32, 38, '#dc2626'], [14, 52, '#dc2626'], [32, 52, '#dc2626']],
        8: [[14, 12, '#1d4ed8'], [32, 12, '#1d4ed8'], [14, 25, '#1d4ed8'], [32, 25, '#1d4ed8'], [14, 39, '#1d4ed8'], [32, 39, '#1d4ed8'], [14, 52, '#1d4ed8'], [32, 52, '#1d4ed8']],
        9: [
          [11, 14, '#15803d'], [23, 14, '#15803d'], [35, 14, '#15803d'],
          [11, 32, '#dc2626'], [23, 32, '#dc2626'], [35, 32, '#dc2626'],
          [11, 50, '#1d4ed8'], [23, 50, '#1d4ed8'], [35, 50, '#1d4ed8']
        ]
      };
      const r = n >= 7 ? 5.1 : n >= 4 ? 6.2 : 7.2;
      const pts = layouts[n] || [];
      let circles = '';
      for (let i = 0; i < pts.length; i++) {
        const cx = pts[i][0];
        const cy = pts[i][1];
        const col = isRed ? '#dc2626' : pts[i][2];
        circles +=
          '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '"/>' +
          '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.48).toFixed(1) + '" fill="none" stroke="#fff" stroke-width="1.1"/>' +
          '<circle cx="' + cx + '" cy="' + cy + '" r="1.2" fill="#fff"/>';
      }
      return '<svg viewBox="0 0 46 64" aria-hidden="true">' + redMark + circles + '</svg>';
    }

    // Souzu (18..26)
    if (type < 27) {
      const n = type - 17;
      if (n === 1) {
        return (
          '<svg viewBox="0 0 46 64" aria-hidden="true">' +
          '<ellipse cx="23" cy="36" rx="11" ry="14" fill="#15803d"/>' +
          '<circle cx="23" cy="18" r="7" fill="#dc2626"/>' +
          '<circle cx="21" cy="17" r="1.6" fill="#fff"/>' +
          '<path d="M13 38 Q23 26 33 38 Q23 50 13 38Z" fill="#22c55e" stroke="#fef08a" stroke-width="1.2"/>' +
          '<path d="M17 50 L23 58 L29 50" fill="none" stroke="#15803d" stroke-width="2.4" stroke-linecap="round"/>' +
          '</svg>'
        );
      }
      function stalk(x, y, h, col) {
        const c = isRed ? '#dc2626' : col;
        return (
          '<rect x="' + (x - 2.6) + '" y="' + y + '" width="5.2" height="' + h + '" rx="2.4" fill="' + c + '"/>' +
          '<line x1="' + (x - 2.2) + '" y1="' + (y + h / 2) + '" x2="' + (x + 2.2) + '" y2="' + (y + h / 2) + '" stroke="#f8fafc" stroke-width="1.2"/>'
        );
      }
      let s = '';
      if (n === 2) {
        s = stalk(23, 10, 19, '#15803d') + stalk(23, 35, 19, '#1d4ed8');
      } else if (n === 3) {
        s = stalk(23, 9, 19, '#1d4ed8') + stalk(14, 35, 19, '#15803d') + stalk(32, 35, 19, '#15803d');
      } else if (n === 4) {
        s = stalk(14, 10, 19, '#1d4ed8') + stalk(32, 10, 19, '#15803d') + stalk(14, 35, 19, '#15803d') + stalk(32, 35, 19, '#1d4ed8');
      } else if (n === 5) {
        s = stalk(12, 10, 19, '#15803d') + stalk(34, 10, 19, '#1d4ed8') + stalk(23, 22, 20, '#dc2626') + stalk(12, 35, 19, '#1d4ed8') + stalk(34, 35, 19, '#15803d');
      } else if (n === 6) {
        s = stalk(12, 10, 19, '#15803d') + stalk(23, 10, 19, '#15803d') + stalk(34, 10, 19, '#15803d') +
            stalk(12, 35, 19, '#1d4ed8') + stalk(23, 35, 19, '#1d4ed8') + stalk(34, 35, 19, '#1d4ed8');
      } else if (n === 7) {
        s = stalk(23, 6, 15, '#dc2626') +
            stalk(12, 24, 15, '#15803d') + stalk(23, 24, 15, '#15803d') + stalk(34, 24, 15, '#15803d') +
            stalk(12, 43, 15, '#1d4ed8') + stalk(23, 43, 15, '#1d4ed8') + stalk(34, 43, 15, '#1d4ed8');
      } else if (n === 8) {
        s = stalk(11, 9, 19, '#15803d') + stalk(19, 9, 19, '#15803d') + stalk(27, 9, 19, '#15803d') + stalk(35, 9, 19, '#15803d') +
            stalk(11, 36, 19, '#1d4ed8') + stalk(19, 36, 19, '#1d4ed8') + stalk(27, 36, 19, '#1d4ed8') + stalk(35, 36, 19, '#1d4ed8');
      } else if (n === 9) {
        s = stalk(12, 7, 14, '#15803d') + stalk(23, 7, 14, '#dc2626') + stalk(34, 7, 14, '#15803d') +
            stalk(12, 25, 14, '#1d4ed8') + stalk(23, 25, 14, '#dc2626') + stalk(34, 25, 14, '#1d4ed8') +
            stalk(12, 43, 14, '#15803d') + stalk(23, 43, 14, '#dc2626') + stalk(34, 43, 14, '#15803d');
      }
      return '<svg viewBox="0 0 46 64" aria-hidden="true">' + redMark + s + '</svg>';
    }

    // Honors (27..33)
    const idx = type - 27;
    if (type === 31) {
      // Haku (White Dragon)
      return (
        '<svg viewBox="0 0 46 64" aria-hidden="true">' +
        '<rect x="7" y="9" width="32" height="46" rx="4" fill="none" stroke="#1e3a8a" stroke-width="2.6"/>' +
        '<rect x="11" y="13" width="24" height="38" rx="2" fill="none" stroke="#60a5fa" stroke-width="1.1"/>' +
        '</svg>'
      );
    }
    const color = type === 32 ? '#15803d' : type === 33 ? '#dc2626' : '#0f172a';
    return (
      '<svg viewBox="0 0 46 64" aria-hidden="true">' +
      '<text x="23" y="42" text-anchor="middle" font-size="30" font-weight="900" fill="' +
      color +
      '" font-family="serif">' +
      HONOR_KANJI[idx] +
      '</text>' +
      '</svg>'
    );
  }

  function createTileEl(tileObj, opts) {
    const cfg = opts || {};
    const tag = cfg.button ? 'button' : 'div';
    const el = document.createElement(tag);
    if (cfg.button) el.type = 'button';
    el.className = 'mj-tile' + (cfg.className ? ' ' + cfg.className : '');

    if (cfg.faceDown) {
      el.classList.add('tile-back');
      return el;
    }

    el.innerHTML = buildTileSvgMarkup(tileObj.type, Boolean(tileObj.isRed));
    el.setAttribute('aria-label', tileLabel(tileObj.type, tileObj.isRed));
    el.dataset.tileId = String(tileObj.id);
    el.dataset.tileType = String(tileObj.type);

    const doraTypes = getActiveDoraTypes();
    if (cfg.markDora && (tileObj.isRed || doraTypes.indexOf(tileObj.type) !== -1)) {
      el.classList.add('is-dora');
    }
    return el;
  }

  // =========================================================================
  // Shanten & Ukeire Engine
  // =========================================================================
  function handToCounts(tiles) {
    const counts = new Int8Array(34);
    for (let i = 0; i < tiles.length; i++) {
      counts[tiles[i].type]++;
    }
    return counts;
  }

  function calcStandardShanten(counts, numMelds) {
    const neededMelds = 4 - numMelds;
    let best = 8;

    function search(idx, melds, taatsu, hasPair) {
      // Lower bound pruning
      const effTaatsu = Math.min(taatsu, neededMelds - melds);
      const cur = 2 * (neededMelds - melds) - effTaatsu - (hasPair ? 1 : 0);
      if (cur < best) best = cur;
      if (best <= -1) return;

      while (idx < 34 && counts[idx] === 0) idx++;
      if (idx >= 34) return;

      // 1. Koutsu (Triplet)
      if (counts[idx] >= 3) {
        counts[idx] -= 3;
        search(idx, melds + 1, taatsu, hasPair);
        counts[idx] += 3;
      }

      // 2. Shuntsu (Sequence)
      if (idx < 27 && idx % 9 <= 6 && counts[idx + 1] > 0 && counts[idx + 2] > 0) {
        counts[idx]--;
        counts[idx + 1]--;
        counts[idx + 2]--;
        search(idx, melds + 1, taatsu, hasPair);
        counts[idx]++;
        counts[idx + 1]++;
        counts[idx + 2]++;
      }

      // 3. Pair (Jantou or Taatsu)
      if (counts[idx] >= 2) {
        counts[idx] -= 2;
        if (!hasPair) {
          search(idx, melds, taatsu, true);
        } else if (melds + taatsu < neededMelds) {
          search(idx, melds, taatsu + 1, hasPair);
        }
        counts[idx] += 2;
      }

      // 4. Ryanmen / Penchan (Adjacent partial)
      if (idx < 27 && idx % 9 <= 7 && counts[idx + 1] > 0 && melds + taatsu < neededMelds) {
        counts[idx]--;
        counts[idx + 1]--;
        search(idx, melds, taatsu + 1, hasPair);
        counts[idx]++;
        counts[idx + 1]++;
      }

      // 5. Kanchan (Gap partial)
      if (idx < 27 && idx % 9 <= 6 && counts[idx + 2] > 0 && melds + taatsu < neededMelds) {
        counts[idx]--;
        counts[idx + 2]--;
        search(idx, melds, taatsu + 1, hasPair);
        counts[idx]++;
        counts[idx + 2]++;
      }

      // 6. Skip this tile
      search(idx + 1, melds, taatsu, hasPair);
    }

    search(0, 0, 0, false);
    return best;
  }

  function calcChiitoiShanten(counts) {
    let pairs = 0;
    let unique = 0;
    for (let i = 0; i < 34; i++) {
      if (counts[i] >= 1) unique++;
      if (counts[i] >= 2) pairs++;
    }
    return 6 - pairs + Math.max(0, 7 - unique);
  }

  function calcKokushiShanten(counts) {
    const terms = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
    let unique = 0;
    let hasPair = false;
    for (let i = 0; i < terms.length; i++) {
      const c = counts[terms[i]];
      if (c >= 1) unique++;
      if (c >= 2) hasPair = true;
    }
    return 13 - unique - (hasPair ? 1 : 0);
  }

  function calcShanten(counts, numMelds) {
    const std = calcStandardShanten(counts, numMelds);
    if (numMelds > 0) return std;
    const chii = calcChiitoiShanten(counts);
    const koku = calcKokushiShanten(counts);
    return Math.min(std, chii, koku);
  }

  function getRemainingCounts(viewerSeat) {
    const rem = new Int8Array(34);
    rem.fill(4);
    for (let s = 0; s < 4; s++) {
      const p = state.players[s];
      if (!p) continue;
      for (let i = 0; i < p.river.length; i++) {
        rem[p.river[i].tile.type] = Math.max(0, rem[p.river[i].tile.type] - 1);
      }
      for (let m = 0; m < p.melds.length; m++) {
        const mt = p.melds[m].tiles;
        for (let k = 0; k < mt.length; k++) {
          rem[mt[k].type] = Math.max(0, rem[mt[k].type] - 1);
        }
      }
    }
    for (let d = 0; d < state.doraIndicators.length; d++) {
      const dt = state.doraIndicators[d].type;
      rem[dt] = Math.max(0, rem[dt] - 1);
    }
    const vp = state.players[viewerSeat];
    if (vp) {
      for (let i = 0; i < vp.hand.length; i++) {
        rem[vp.hand[i].type] = Math.max(0, rem[vp.hand[i].type] - 1);
      }
      if (vp.drawnTile) {
        rem[vp.drawnTile.type] = Math.max(0, rem[vp.drawnTile.type] - 1);
      }
    }
    return rem;
  }

  function calcUkeire(counts13, numMelds, remCounts) {
    const baseShanten = calcShanten(counts13, numMelds);
    let totalCount = 0;
    const usefulTypes = [];
    for (let tType = 0; tType < 34; tType++) {
      if (counts13[tType] >= 4) continue;
      const avail = remCounts ? remCounts[tType] : 4 - counts13[tType];
      if (avail <= 0) continue;
      counts13[tType]++;
      const nextS = calcShanten(counts13, numMelds);
      counts13[tType]--;
      if (nextS < baseShanten) {
        totalCount += avail;
        usefulTypes.push(tType);
      }
    }
    return { shanten: baseShanten, count: totalCount, types: usefulTypes };
  }

  // =========================================================================
  // Win Decomposition, Yaku & Riichi Scoring Engine
  // =========================================================================
  function findStandardDecompositions(counts, numOpenMelds) {
    const results = [];
    const needed = 4 - numOpenMelds;

    function backtrack(idx, melds) {
      if (melds.length === needed) {
        results.push(melds.slice());
        return;
      }
      while (idx < 34 && counts[idx] === 0) idx++;
      if (idx >= 34) return;

      if (counts[idx] >= 3) {
        counts[idx] -= 3;
        melds.push({ kind: 'koutsu', tiles: [idx, idx, idx], open: false });
        backtrack(idx, melds);
        melds.pop();
        counts[idx] += 3;
      }
      if (idx < 27 && idx % 9 <= 6 && counts[idx + 1] > 0 && counts[idx + 2] > 0) {
        counts[idx]--;
        counts[idx + 1]--;
        counts[idx + 2]--;
        melds.push({ kind: 'shuntsu', tiles: [idx, idx + 1, idx + 2], open: false });
        backtrack(idx, melds);
        melds.pop();
        counts[idx]++;
        counts[idx + 1]++;
        counts[idx + 2]++;
      }
    }

    const fullResults = [];
    for (let p = 0; p < 34; p++) {
      if (counts[p] >= 2) {
        counts[p] -= 2;
        results.length = 0;
        backtrack(0, []);
        for (let r = 0; r < results.length; r++) {
          fullResults.push({ pair: p, closedMelds: results[r] });
        }
        counts[p] += 2;
      }
    }
    return fullResults;
  }

  function isChiitoiWin(counts, numOpenMelds) {
    if (numOpenMelds > 0) return false;
    let pairs = 0;
    for (let i = 0; i < 34; i++) {
      if (counts[i] === 2) pairs++;
      else if (counts[i] !== 0) return false;
    }
    return pairs === 7;
  }

  function isKokushiWin(counts, numOpenMelds) {
    if (numOpenMelds > 0) return false;
    const terms = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
    let hasPair = false;
    let total = 0;
    for (let i = 0; i < 34; i++) total += counts[i];
    if (total !== 14) return false;
    for (let i = 0; i < terms.length; i++) {
      const c = counts[terms[i]];
      if (c === 0) return false;
      if (c === 2) hasPair = true;
    }
    return hasPair;
  }

  function calcRiichiPoints(han, fu, isDealer, isTsumo) {
    let base = 0;
    let limitKey = '';
    if (han >= 13) {
      base = 8000;
      limitKey = 'yakuman';
    } else if (han >= 11) {
      base = 6000;
      limitKey = 'sanbaiman';
    } else if (han >= 8) {
      base = 4000;
      limitKey = 'baiman';
    } else if (han >= 6) {
      base = 3000;
      limitKey = 'haneman';
    } else if (han >= 5 || (han === 4 && fu >= 40) || (han === 3 && fu >= 70)) {
      base = 2000;
      limitKey = 'mangan';
    } else {
      base = fu * Math.pow(2, 2 + han);
      if (base > 2000) {
        base = 2000;
        limitKey = 'mangan';
      }
    }

    function ceil100(x) {
      return Math.ceil(x / 100) * 100;
    }

    if (isTsumo) {
      if (isDealer) {
        const each = ceil100(base * 2);
        return { total: each * 3, fromDealer: each, fromNonDealer: each, limitKey: limitKey };
      }
      const fromDealer = ceil100(base * 2);
      const fromNon = ceil100(base);
      return { total: fromDealer + fromNon * 2, fromDealer: fromDealer, fromNonDealer: fromNon, limitKey: limitKey };
    }
    const ronTotal = ceil100(base * (isDealer ? 6 : 4));
    return { total: ronTotal, fromDealer: ronTotal, fromNonDealer: ronTotal, limitKey: limitKey };
  }

  function evaluateWin(player, winTile, opts) {
    const cfg = opts || {};
    const isTsumo = Boolean(cfg.isTsumo);
    const allClosedTiles = player.hand.slice();
    allClosedTiles.push(winTile);
    const counts = handToCounts(allClosedTiles);

    const openMelds = player.melds;
    const isMenzen = openMelds.every(function (m) {
      return m.type === 'ankan';
    });
    const isDealer = player.seat === state.dealerSeat;
    const seatWindType = 27 + ((player.seat - state.dealerSeat + 4) % 4);
    const roundWindType = 27 + state.roundWind;

    // Collect all tiles (for Dora, Tanyao, Flush, etc.)
    const allTiles = allClosedTiles.slice();
    for (let m = 0; m < openMelds.length; m++) {
      for (let k = 0; k < openMelds[m].tiles.length; k++) {
        allTiles.push(openMelds[m].tiles[k]);
      }
    }

    // Dora count
    const doraTypes = getActiveDoraTypes();
    let doraCount = 0;
    let akaCount = 0;
    for (let i = 0; i < allTiles.length; i++) {
      if (allTiles[i].isRed) akaCount++;
      for (let d = 0; d < doraTypes.length; d++) {
        if (allTiles[i].type === doraTypes[d]) doraCount++;
      }
    }
    let uraCount = 0;
    if (player.riichi && !cfg.ignoreUra) {
      const uraTypes = state.uraIndicators.slice(0, state.doraIndicators.length).map(function (u) {
        return doraFromIndicator(u.type);
      });
      for (let i = 0; i < allTiles.length; i++) {
        for (let u = 0; u < uraTypes.length; u++) {
          if (allTiles[i].type === uraTypes[u]) uraCount++;
        }
      }
    }

    let bestResult = null;

    function consider(yakuList, fu) {
      const nonDoraHan = yakuList.reduce(function (acc, y) {
        return acc + y.han;
      }, 0);
      if (nonDoraHan <= 0) return;

      const list = yakuList.slice();
      const isYakuman = nonDoraHan >= 13;
      if (!isYakuman) {
        if (doraCount > 0) list.push({ ja: 'ドラ', en: 'Dora', han: doraCount });
        if (akaCount > 0) list.push({ ja: '赤ドラ', en: 'Red Dora', han: akaCount });
        if (uraCount > 0) list.push({ ja: '裏ドラ', en: 'Ura Dora', han: uraCount });
      }
      const totalHan = list.reduce(function (acc, y) {
        return acc + y.han;
      }, 0);
      const pts = calcRiichiPoints(totalHan, fu, isDealer, isTsumo);
      if (!bestResult || pts.total > bestResult.points.total || (pts.total === bestResult.points.total && totalHan > bestResult.han)) {
        bestResult = {
          yaku: list,
          han: totalHan,
          fu: fu,
          points: pts
        };
      }
    }

    // Check Kokushi Musou
    if (isKokushiWin(counts, openMelds.length)) {
      consider([{ ja: '国士無双', en: 'Thirteen Orphans', han: 13 }], 30);
      return bestResult;
    }

    const commonYaku = [];
    if (player.riichi) commonYaku.push({ ja: '立直', en: 'Riichi', han: 1 });
    if (player.ippatsu) commonYaku.push({ ja: '一発', en: 'Ippatsu', han: 1 });
    if (isMenzen && isTsumo) commonYaku.push({ ja: '門前清自摸和', en: 'Menzen Tsumo', han: 1 });
    if (cfg.isRinshan) commonYaku.push({ ja: '嶺上開花', en: 'After a Kan', han: 1 });
    if (cfg.isHaitei && isTsumo) commonYaku.push({ ja: '海底摸月', en: 'Under the Sea', han: 1 });
    if (cfg.isHaitei && !isTsumo) commonYaku.push({ ja: '河底撈魚', en: 'Under the River', han: 1 });
    if (cfg.isChankan) commonYaku.push({ ja: '搶槓', en: 'Robbing a Kan', han: 1 });

    // Suit & Terminal checks across all tiles
    const allSimples = allTiles.every(function (tObj) { return isSimple(tObj.type); });
    const allHonors = allTiles.every(function (tObj) { return isHonor(tObj.type); });
    const allTerminalsOnly = allTiles.every(function (tObj) { return isSuit(tObj.type) && isTerminalOrHonor(tObj.type); });
    const allTermsOrHonors = allTiles.every(function (tObj) { return isTerminalOrHonor(tObj.type); });
    const greenSet = new Set([19, 20, 21, 23, 25, 32]); // 2s,3s,4s,6s,8s,Hatsu
    const allGreen = allTiles.every(function (tObj) { return greenSet.has(tObj.type); });

    const suitsUsed = new Set();
    let hasHonor = false;
    for (let i = 0; i < allTiles.length; i++) {
      if (isHonor(allTiles[i].type)) hasHonor = true;
      else suitsUsed.add(tileSuit(allTiles[i].type));
    }

    // Check Chiitoitsu
    if (isChiitoiWin(counts, openMelds.length)) {
      const y = commonYaku.slice();
      if (allHonors) {
        y.push({ ja: '字一色', en: 'All Honors', han: 13 });
      } else {
        y.push({ ja: '七対子', en: 'Seven Pairs', han: 2 });
        if (allSimples) y.push({ ja: '断么九', en: 'Tanyao', han: 1 });
        if (allTermsOrHonors) y.push({ ja: '混老頭', en: 'All Terminals & Honors', han: 2 });
        if (suitsUsed.size === 1 && hasHonor) y.push({ ja: '混一色', en: 'Half Flush', han: 3 });
        if (suitsUsed.size === 1 && !hasHonor) y.push({ ja: '清一色', en: 'Full Flush', han: 6 });
      }
      consider(y, 25);
    }

    // Standard 4-mentsu + 1-jantou decompositions
    const decomps = findStandardDecompositions(counts, openMelds.length);
    for (let d = 0; d < decomps.length; d++) {
      const dec = decomps[d];
      const allMelds = dec.closedMelds.slice();
      for (let m = 0; m < openMelds.length; m++) {
        const om = openMelds[m];
        allMelds.push({
          kind: om.type === 'chi' ? 'shuntsu' : om.type === 'pon' ? 'koutsu' : 'kantsu',
          tiles: om.tiles.map(function (x) { return x.type; }),
          open: om.type !== 'ankan'
        });
      }

      const y = commonYaku.slice();

      // Yakuman checks
      const closedTriplets = allMelds.filter(function (m) {
        if (m.kind === 'shuntsu' || m.open) return false;
        // On Ron, a closed triplet completed by the Ron tile is treated as open for Sanankou/Suuankou
        if (!isTsumo && m.tiles[0] === winTile.type && dec.pair !== winTile.type) return false;
        return true;
      }).length;

      const dragonTriplets = allMelds.filter(function (m) {
        return m.kind !== 'shuntsu' && m.tiles[0] >= 31;
      }).length;

      if (closedTriplets === 4) {
        consider([{ ja: '四暗刻', en: 'Four Concealed Triplets', han: 13 }], 30);
        continue;
      }
      if (dragonTriplets === 3) {
        consider([{ ja: '大三元', en: 'Big Three Dragons', han: 13 }], 30);
        continue;
      }
      if (allHonors) {
        consider([{ ja: '字一色', en: 'All Honors', han: 13 }], 30);
        continue;
      }
      if (allTerminalsOnly) {
        consider([{ ja: '清老頭', en: 'All Terminals', han: 13 }], 30);
        continue;
      }
      if (allGreen) {
        consider([{ ja: '緑一色', en: 'All Green', han: 13 }], 30);
        continue;
      }

      // Standard Yaku
      if (allSimples) y.push({ ja: '断么九', en: 'Tanyao', han: 1 });

      // Yakuhai
      for (let m = 0; m < allMelds.length; m++) {
        const mt = allMelds[m];
        if (mt.kind !== 'shuntsu') {
          const tt = mt.tiles[0];
          if (tt === 31) y.push({ ja: '役牌（白）', en: 'White Dragon', han: 1 });
          if (tt === 32) y.push({ ja: '役牌（發）', en: 'Green Dragon', han: 1 });
          if (tt === 33) y.push({ ja: '役牌（中）', en: 'Red Dragon', han: 1 });
          if (tt === roundWindType) y.push({ ja: '場風牌', en: 'Round Wind', han: 1 });
          if (tt === seatWindType) y.push({ ja: '自風牌', en: 'Seat Wind', han: 1 });
        }
      }

      const shuntsuList = allMelds.filter(function (m) { return m.kind === 'shuntsu'; });
      const tripletList = allMelds.filter(function (m) { return m.kind !== 'shuntsu'; });

      // Pinfu check
      const isValuePair = dec.pair >= 31 || dec.pair === roundWindType || dec.pair === seatWindType;
      let isRyanmenWin = false;
      if (isMenzen && shuntsuList.length === 4 && !isValuePair) {
        for (let s = 0; s < dec.closedMelds.length; s++) {
          const st = dec.closedMelds[s].tiles;
          if ((st[0] === winTile.type && st[2] % 9 !== 8) || (st[2] === winTile.type && st[0] % 9 !== 0)) {
            isRyanmenWin = true;
            break;
          }
        }
      }
      if (isRyanmenWin) {
        y.push({ ja: '平和', en: 'Pinfu', han: 1 });
      }

      // Iipeikou / Ryanpeikou
      if (isMenzen) {
        const seqCounts = {};
        for (let s = 0; s < shuntsuList.length; s++) {
          const k = shuntsuList[s].tiles[0];
          seqCounts[k] = (seqCounts[k] || 0) + 1;
        }
        let identicalPairs = 0;
        Object.keys(seqCounts).forEach(function (k) {
          identicalPairs += Math.floor(seqCounts[k] / 2);
        });
        if (identicalPairs === 2) {
          y.push({ ja: '二盃口', en: 'Twice Pure Double Seq.', han: 3 });
        } else if (identicalPairs === 1) {
          y.push({ ja: '一盃口', en: 'Pure Double Sequence', han: 1 });
        }
      }

      // Toitoi & Sanankou
      if (tripletList.length === 4) {
        y.push({ ja: '対々和', en: 'All Triplets', han: 2 });
      }
      if (closedTriplets === 3) {
        y.push({ ja: '三暗刻', en: 'Three Concealed Triplets', han: 2 });
      }

      // Shousangen
      if (dragonTriplets === 2 && dec.pair >= 31) {
        y.push({ ja: '小三元', en: 'Little Three Dragons', han: 2 });
      }

      // Sanshoku Doujun
      const seqStarts = new Set(shuntsuList.map(function (m) { return m.tiles[0]; }));
      let hasSanshoku = false;
      for (let n = 0; n <= 6; n++) {
        if (seqStarts.has(n) && seqStarts.has(n + 9) && seqStarts.has(n + 18)) {
          hasSanshoku = true;
          break;
        }
      }
      if (hasSanshoku) {
        y.push({ ja: '三色同順', en: 'Mixed Triple Sequence', han: isMenzen ? 2 : 1 });
      }

      // Ittsuu (Pure Straight)
      let hasIttsuu = false;
      for (let suit = 0; suit < 3; suit++) {
        const base = suit * 9;
        if (seqStarts.has(base) && seqStarts.has(base + 3) && seqStarts.has(base + 6)) {
          hasIttsuu = true;
          break;
        }
      }
      if (hasIttsuu) {
        y.push({ ja: '一気通貫', en: 'Pure Straight', han: isMenzen ? 2 : 1 });
      }

      // Chanta / Junchan / Honroutou
      if (allTermsOrHonors) {
        y.push({ ja: '混老頭', en: 'All Terminals & Honors', han: 2 });
      } else {
        const everyGroupHasTermOrHonor =
          isTerminalOrHonor(dec.pair) &&
          allMelds.every(function (m) {
            return m.tiles.some(isTerminalOrHonor);
          });
        if (everyGroupHasTermOrHonor) {
          if (!hasHonor) {
            y.push({ ja: '純全帯么九', en: 'Terminals in All Sets', han: isMenzen ? 3 : 2 });
          } else {
            y.push({ ja: '混全帯么九', en: 'Outside Hand', han: isMenzen ? 2 : 1 });
          }
        }
      }

      // Honitsu / Chinitsu
      if (suitsUsed.size === 1 && hasHonor) {
        y.push({ ja: '混一色', en: 'Half Flush', han: isMenzen ? 3 : 2 });
      } else if (suitsUsed.size === 1 && !hasHonor) {
        y.push({ ja: '清一色', en: 'Full Flush', han: isMenzen ? 6 : 5 });
      }

      // Calculate Fu
      let fu = 20;
      if (isRyanmenWin && isTsumo) {
        fu = 20;
      } else if (isRyanmenWin && !isTsumo) {
        fu = 30;
      } else {
        if (isMenzen && !isTsumo) fu += 10;
        if (isTsumo) fu += 2;
        if (isValuePair) fu += 2;
        if (dec.pair === winTile.type) fu += 2; // Tanki wait
        for (let m = 0; m < allMelds.length; m++) {
          const mt = allMelds[m];
          if (mt.kind === 'koutsu') {
            const baseF = isTerminalOrHonor(mt.tiles[0]) ? 4 : 2;
            fu += mt.open ? baseF : baseF * 2;
          } else if (mt.kind === 'kantsu') {
            const baseF = isTerminalOrHonor(mt.tiles[0]) ? 16 : 8;
            fu += mt.open ? baseF : baseF * 2;
          }
        }
        fu = Math.ceil(fu / 10) * 10;
        if (fu < 30) fu = 30;
      }

      consider(y, fu);
    }

    return bestResult;
  }

  // =========================================================================
  // River Danger & AI Discard Support Engine (Max Expected Value / 打点最大化)
  // =========================================================================
  function calcTileDanger(tileType, viewerSeat, remCounts) {
    let totalDanger = 0;
    const wallLeft = state.wall.length;
    const lateFactor = wallLeft < 24 ? 1.35 : wallLeft < 44 ? 1.1 : 0.85;

    for (let s = 0; s < 4; s++) {
      if (s === viewerSeat) continue;
      const opp = state.players[s];
      if (!opp) continue;

      // Genbutsu check (in opponent's river)
      let isGenbutsu = false;
      for (let i = 0; i < opp.river.length; i++) {
        if (opp.river[i].tile.type === tileType) {
          isGenbutsu = true;
          break;
        }
      }
      if (isGenbutsu) continue;

      const threatWeight = opp.riichi ? 3.2 : opp.melds.length >= 2 ? 1.5 : 0.55;
      let d = 10;

      if (isHonor(tileType)) {
        const unseen = remCounts[tileType];
        d = unseen <= 1 ? 1.5 : unseen === 2 ? 4.5 : 7.5;
      } else {
        const n = tileNum(tileType);
        const suitBase = tileSuit(tileType) * 9;
        // Base danger by tile number (middle tiles 4-6 are most dangerous)
        if (n === 1 || n === 9) d = 5.5;
        else if (n === 2 || n === 8) d = 8.5;
        else if (n === 3 || n === 7) d = 10.5;
        else d = 12.5;

        // Suji check against opponent's river
        const oppRiverSet = new Set(opp.river.map(function (r) { return r.tile.type; }));
        const lowSuji = n >= 4 && oppRiverSet.has(tileType - 3);
        const highSuji = n <= 6 && oppRiverSet.has(tileType + 3);
        if ((n <= 3 && highSuji) || (n >= 7 && lowSuji) || (n >= 4 && n <= 6 && lowSuji && highSuji)) {
          d *= 0.42;
        } else if (lowSuji || highSuji) {
          d *= 0.72;
        }

        // Kabe (wall of 4 visible tiles blocks sequences)
        if (n <= 2 && remCounts[suitBase + 2] === 0) d *= 0.45;
        if (n >= 8 && remCounts[suitBase + 6] === 0) d *= 0.45;
      }

      totalDanger += d * threatWeight * lateFactor;
    }

    return totalDanger;
  }

  function isYakuhaiForSeat(tileType, seat) {
    if (tileType >= 31) return true;
    const seatWindType = 27 + ((seat - state.dealerSeat + 4) % 4);
    const roundWindType = 27 + state.roundWind;
    return tileType === seatWindType || tileType === roundWindType;
  }

  function evalTileConnectivity(tileType, counts13, doraTypes, seat, remCounts) {
    // Measures how valuable keeping this tile is (higher = more valuable to keep)
    let val = 0;
    const isDora = doraTypes.indexOf(tileType) !== -1;
    if (isDora) val += 140;

    if (isHonor(tileType)) {
      const yakuhai = isYakuhaiForSeat(tileType, seat);
      const cnt = counts13[tileType];
      const live = remCounts ? remCounts[tileType] : 2;
      if (cnt >= 2) {
        val += yakuhai ? 85 + live * 14 : 35 + live * 6;
      } else {
        // Isolated honor: guest wind (オタ風) is lowest priority, yakuhai with live copies slightly higher
        val += yakuhai ? (live >= 2 ? 16 : 4) : 0;
      }
      return val;
    }

    const n = tileNum(tileType);
    // Base middle-tile efficiency (4,5,6 > 3,7 > 2,8 > 1,9)
    const centerTable = [0, 8, 18, 28, 36, 40, 36, 28, 18, 8];
    val += centerTable[n];

    // Adjacency / taatsu & follow-up connectivity
    const hasM2 = n >= 3 && counts13[tileType - 2] > 0;
    const hasM1 = n >= 2 && counts13[tileType - 1] > 0;
    const hasP1 = n <= 8 && counts13[tileType + 1] > 0;
    const hasP2 = n <= 7 && counts13[tileType + 2] > 0;
    const sameCnt = counts13[tileType];

    // Ryanmen (2-3..7-8) vs Penchan (1-2, 8-9)
    if (hasM1) val += n >= 3 && n <= 8 ? 44 : 16;
    if (hasP1) val += n >= 2 && n <= 7 ? 44 : 16;
    if (hasM2) val += 18;
    if (hasP2) val += 18;
    if (sameCnt >= 2) val += 34;

    // Dora-adjacent bonus (can form a sequence with Dora)
    for (let d = 0; d < doraTypes.length; d++) {
      const dt = doraTypes[d];
      if (!isHonor(dt) && tileSuit(dt) === tileSuit(tileType)) {
        const diff = Math.abs(dt - tileType);
        if (diff === 1) val += 36;
        else if (diff === 2) val += 16;
      }
    }

    return val;
  }

  function evalHandShapeQuality(counts13, openMelds, doraTypes, seat, remCounts) {
    let quality = 0;
    // Count ryanmen shapes, good floating tiles, and penalize dead/isolated honors
    for (let tType = 0; tType < 34; tType++) {
      const c = counts13[tType];
      if (c === 0) continue;

      if (isHonor(tType)) {
        const yakuhai = isYakuhaiForSeat(tType, seat);
        const live = remCounts ? remCounts[tType] : 2;
        if (c === 1) {
          // Isolated guest wind hurts efficiency; dead yakuhai hurts too
          quality -= yakuhai ? (live >= 2 ? 6 : 22) : 30;
        } else if (c === 2) {
          quality += yakuhai ? (live > 0 ? 55 : 5) : 18;
        } else if (c >= 3) {
          quality += yakuhai ? 90 : 45;
        }
      } else {
        const n = tileNum(tType);
        // Middle tile preference
        if (n >= 3 && n <= 7) quality += 10 * c;
        else if (n === 2 || n === 8) quality += 4 * c;
        else quality -= 6 * c;

        // Ryanmen bonus (count once per adjacent pair)
        if (n >= 2 && n <= 7 && counts13[tType + 1] > 0) {
          quality += 32;
        }
        // Dora-adjacent bonus
        for (let d = 0; d < doraTypes.length; d++) {
          const dt = doraTypes[d];
          if (!isHonor(dt) && tileSuit(dt) === tileSuit(tType) && Math.abs(dt - tType) === 1) {
            quality += 18;
          }
        }
      }
    }
    return quality;
  }

  function evaluateTenpaiExact(player, tiles13, usefulTypes, remCounts) {
    const tempPlayer = {
      seat: player.seat,
      hand: tiles13,
      melds: player.melds,
      riichi: player.riichi,
      ippatsu: false,
      river: player.river
    };

    const riverTypes = new Set(player.river.map(function (r) { return r.tile.type; }));
    let isFuriten = false;
    for (let i = 0; i < usefulTypes.length; i++) {
      if (riverTypes.has(usefulTypes[i])) {
        isFuriten = true;
        break;
      }
    }

    const isMenzen = player.melds.every(function (m) { return m.type === 'ankan'; });
    // If menzen and not yet riichi, simulate riichi+1 han potential for EV comparison
    const simPlayer = {
      seat: tempPlayer.seat,
      hand: tempPlayer.hand,
      melds: tempPlayer.melds,
      riichi: tempPlayer.riichi || isMenzen,
      ippatsu: false,
      river: tempPlayer.river
    };

    let validWaitCount = 0;
    let weightedPtsSum = 0;
    let bestYakuJa = [];
    let bestYakuEn = [];
    let bestPts = 0;

    for (let i = 0; i < usefulTypes.length; i++) {
      const wt = usefulTypes[i];
      const avail = remCounts ? remCounts[wt] : 1;
      if (avail <= 0) continue;

      const fakeTile = { id: -999, type: wt, isRed: false };
      const tsumoRes = evaluateWin(simPlayer, fakeTile, { isTsumo: true, ignoreUra: true });
      const ronRes = !isFuriten ? evaluateWin(simPlayer, fakeTile, { isTsumo: false, ignoreUra: true }) : null;

      if (!tsumoRes && !ronRes) continue; // Yaku-less wait!

      const avgPts =
        tsumoRes && ronRes
          ? Math.round(tsumoRes.points.total * 0.45 + ronRes.points.total * 0.55)
          : tsumoRes
            ? Math.round(tsumoRes.points.total * (isFuriten ? 0.55 : 0.8))
            : ronRes.points.total;

      validWaitCount += avail;
      weightedPtsSum += avgPts * avail;

      const ref = ronRes || tsumoRes;
      if (avgPts > bestPts && ref) {
        bestPts = avgPts;
        const filteredJa = ref.yaku
          .filter(function (y) { return y.ja !== 'ドラ' && y.ja !== '赤ドラ' && y.ja !== '裏ドラ'; })
          .map(function (y) { return y.ja; });
        const filteredEn = ref.yaku
          .filter(function (y) { return y.en !== 'Dora' && y.en !== 'Red Dora' && y.en !== 'Ura Dora'; })
          .map(function (y) { return y.en; });
        const nonRiichiJa = filteredJa.filter(function (n) { return n !== '立直' && n !== '門前清自摸和'; });
        const nonRiichiEn = filteredEn.filter(function (n) { return n !== 'Riichi' && n !== 'Menzen Tsumo'; });
        bestYakuJa = nonRiichiJa.length > 0 ? nonRiichiJa : filteredJa;
        bestYakuEn = nonRiichiEn.length > 0 ? nonRiichiEn : filteredEn;
      }
    }

    return {
      validWaitCount: validWaitCount,
      avgPts: validWaitCount > 0 ? Math.round(weightedPtsSum / validWaitCount) : 0,
      isFuriten: isFuriten,
      yakuTagsJa: bestYakuJa,
      yakuTagsEn: bestYakuEn
    };
  }

  function estimateHandPotential(tiles13, openMelds, seat, remCounts) {
    const counts = handToCounts(tiles13);
    const isMenzen = openMelds.every(function (m) { return m.type === 'ankan'; });
    const doraTypes = getActiveDoraTypes();
    const seatWindType = 27 + ((seat - state.dealerSeat + 4) % 4);
    const roundWindType = 27 + state.roundWind;

    const allTiles = tiles13.slice();
    for (let m = 0; m < openMelds.length; m++) {
      for (let k = 0; k < openMelds[m].tiles.length; k++) {
        allTiles.push(openMelds[m].tiles[k]);
      }
    }

    const allCounts = handToCounts(allTiles);
    const totalLen = allTiles.length;
    let doraCnt = 0;
    let termHonorCnt = 0;
    const suitTotals = [0, 0, 0];
    let honorTotal = 0;

    for (let i = 0; i < totalLen; i++) {
      const tObj = allTiles[i];
      if (tObj.isRed) doraCnt++;
      for (let d = 0; d < doraTypes.length; d++) {
        if (tObj.type === doraTypes[d]) doraCnt++;
      }
      if (isTerminalOrHonor(tObj.type)) termHonorCnt++;
      if (isHonor(tObj.type)) honorTotal++;
      else suitTotals[tileSuit(tObj.type)]++;
    }

    let estHan = doraCnt;
    let yakuChaseHan = 0; // High-ceiling yaku bonus (Flush, Sanshoku, Ittsuu, Chiitoi, Toitoi)
    const yakuTagsJa = [];
    const yakuTagsEn = [];

    if (isMenzen) {
      estHan += 1.15; // Riichi + Tsumo potential
    }

    // Smooth Tanyao potential
    const openAllSimples = openMelds.every(function (m) {
      return m.tiles.every(function (x) { return isSimple(x.type); });
    });
    if (openAllSimples) {
      if (termHonorCnt === 0) {
        estHan += 1.0;
        yakuTagsJa.push('タンヤオ');
        yakuTagsEn.push('Tanyao');
      } else if (termHonorCnt === 1) {
        estHan += 0.5;
        yakuTagsJa.push('タンヤオ');
        yakuTagsEn.push('Tanyao');
      } else if (termHonorCnt === 2) {
        estHan += 0.18;
      }
    }

    // Yakuhai triplets / live pairs
    const yakuhaiTypes = [31, 32, 33, roundWindType, seatWindType];
    const countedY = new Set();
    let yakuhaiHits = 0;
    for (let i = 0; i < yakuhaiTypes.length; i++) {
      const yt = yakuhaiTypes[i];
      if (countedY.has(yt)) continue;
      countedY.add(yt);
      const openHit = openMelds.some(function (m) { return m.tiles[0].type === yt; });
      const live = remCounts ? remCounts[yt] : 2;
      if (openHit || counts[yt] >= 3) {
        estHan += 1.0;
        yakuhaiHits++;
      } else if (counts[yt] === 2 && live > 0) {
        estHan += live >= 2 ? 0.55 : 0.3;
        yakuhaiHits++;
      }
    }
    if (yakuhaiHits > 0) {
      yakuTagsJa.push('役牌');
      yakuTagsEn.push('Yakuhai');
    }

    // Honest Flush potential based on remaining off-suit tiles (strictly rewards cutting off-suit tiles!)
    const maxSuit = Math.max(suitTotals[0], suitTotals[1], suitTotals[2]);
    const offSuitNoHonor = totalLen - maxSuit;
    const offSuitWithHonor = totalLen - (maxSuit + honorTotal);

    if (offSuitNoHonor <= 2 && honorTotal === 0) {
      const chinitsuHan = offSuitNoHonor === 0 ? 5.5 : offSuitNoHonor === 1 ? 3.8 : 2.1;
      estHan += chinitsuHan;
      yakuChaseHan += chinitsuHan;
      yakuTagsJa.push('清一色');
      yakuTagsEn.push('Full Flush');
    } else if (offSuitWithHonor <= 2 && maxSuit >= 7) {
      const baseF = isMenzen ? 2.6 : 1.8;
      const honitsuHan = offSuitWithHonor === 0 ? baseF : offSuitWithHonor === 1 ? baseF * 0.72 : baseF * 0.38;
      estHan += honitsuHan;
      yakuChaseHan += honitsuHan;
      yakuTagsJa.push('混一色');
      yakuTagsEn.push('Half Flush');
    }

    // Sanshoku Doujun (三色同順) progression detection
    let bestSanshokuHits = 0;
    for (let start = 0; start <= 6; start++) {
      let hits = 0;
      let suitsCovered = 0;
      for (let su = 0; su < 3; su++) {
        let suHits = 0;
        for (let off = 0; off < 3; off++) {
          if (allCounts[su * 9 + start + off] > 0) suHits++;
        }
        hits += suHits;
        if (suHits >= 2) suitsCovered++;
      }
      if (suitsCovered === 3 && hits > bestSanshokuHits) {
        bestSanshokuHits = hits;
      }
    }
    if (bestSanshokuHits >= 7) {
      const sHan = (isMenzen ? 1.8 : 0.95) * (bestSanshokuHits >= 8 ? 1.0 : 0.6);
      estHan += sHan;
      yakuChaseHan += sHan;
      yakuTagsJa.push('三色同順');
      yakuTagsEn.push('Sanshoku');
    }

    // Ittsuu (一気通貫) progression detection
    let bestIttsuuUnique = 0;
    for (let su = 0; su < 3; su++) {
      let uniq = 0;
      for (let off = 0; off < 9; off++) {
        if (allCounts[su * 9 + off] > 0) uniq++;
      }
      if (uniq > bestIttsuuUnique) bestIttsuuUnique = uniq;
    }
    if (bestIttsuuUnique >= 7) {
      const iHan = (isMenzen ? 1.7 : 0.9) * (bestIttsuuUnique >= 8 ? 1.0 : 0.55);
      estHan += iHan;
      yakuChaseHan += iHan;
      yakuTagsJa.push('一気通貫');
      yakuTagsEn.push('Pure Straight');
    }

    // Pinfu / Chiitoitsu / Triplets
    let pairs = 0;
    let triplets = 0;
    let ryanmenCount = 0;
    for (let i = 0; i < 34; i++) {
      if (counts[i] >= 3) triplets++;
      else if (counts[i] === 2) pairs++;
      if (i < 27 && i % 9 >= 1 && i % 9 <= 6 && counts[i] > 0 && counts[i + 1] > 0) {
        ryanmenCount++;
      }
    }
    if (isMenzen && honorTotal === 0 && triplets === 0 && ryanmenCount >= 2) {
      estHan += 0.7;
      yakuTagsJa.push('ピンフ');
      yakuTagsEn.push('Pinfu');
    }

    if (openMelds.length === 0 && pairs >= 5) {
      estHan += 1.6;
      yakuChaseHan += 1.4;
      yakuTagsJa.push('七対子');
      yakuTagsEn.push('Seven Pairs');
    }

    if (triplets + openMelds.filter(function (m) { return m.type !== 'chi'; }).length >= 3) {
      estHan += 1.5;
      yakuChaseHan += 1.3;
      yakuTagsJa.push('トイトイ/三暗刻');
      yakuTagsEn.push('Triplets');
    }

    // Honest continuous expected points (realistic 1-han ~1500 to Baiman 16000)
    const isDealer = seat === state.dealerSeat;
    const rawPts = 1050 * Math.pow(1.58, Math.min(6.0, Math.max(0.4, estHan)));
    const cappedPts = Math.min(16000, rawPts);
    const expectedPts = Math.round((cappedPts * (isDealer ? 1.5 : 1.0)) / 100) * 100;

    return {
      estHan: estHan,
      yakuChaseHan: yakuChaseHan,
      doraCount: doraCnt,
      expectedPts: expectedPts,
      yakuTagsJa: yakuTagsJa,
      yakuTagsEn: yakuTagsEn
    };
  }

  function evaluateDiscardCandidates(seat, allowedTileIds, modeOverride) {
    const modeName = modeOverride || (seat === 0 ? state.aiMode : 'balance');
    const profile = AI_PROFILES[modeName] || AI_PROFILES.balance;
    const p = state.players[seat];
    const allHand = p.hand.slice();
    if (p.drawnTile) allHand.push(p.drawnTile);

    const remCounts = getRemainingCounts(seat);
    const doraTypes = getActiveDoraTypes();
    const anyOppRiichi = state.players.some(function (op, idx) {
      return idx !== seat && op.riichi;
    });

    const seenKeys = new Set();
    const candidates = [];

    for (let i = 0; i < allHand.length; i++) {
      const cand = allHand[i];
      if (allowedTileIds && !allowedTileIds.has(cand.id)) continue;
      const dedupKey = cand.type + ':' + (cand.isRed ? '1' : '0');
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);

      const rest = [];
      for (let j = 0; j < allHand.length; j++) {
        if (j !== i) rest.push(allHand[j]);
      }

      const counts13 = handToCounts(rest);
      const uke = calcUkeire(counts13, p.melds.length, remCounts);
      const pot = estimateHandPotential(rest, p.melds, seat, remCounts);
      const danger = calcTileDanger(cand.type, seat, remCounts);
      const shapeQuality = evalHandShapeQuality(counts13, p.melds, doraTypes, seat, remCounts);
      const cutTileValue = evalTileConnectivity(cand.type, counts13, doraTypes, seat, remCounts);

      let effectiveUkeire = uke.count;
      let expectedPts = pot.expectedPts;
      let yakuTagsJa = pot.yakuTagsJa;
      let yakuTagsEn = pot.yakuTagsEn;
      let isFuriten = false;
      let isYakuLessTenpai = false;

      // Exact win evaluation when Tenpai (0-shanten)!
      if (uke.shanten === 0) {
        const exact = evaluateTenpaiExact(p, rest, uke.types, remCounts);
        effectiveUkeire = exact.validWaitCount;
        isFuriten = exact.isFuriten;
        if (exact.validWaitCount > 0) {
          expectedPts = exact.avgPts;
          yakuTagsJa = exact.yakuTagsJa;
          yakuTagsEn = exact.yakuTagsEn;
        } else {
          isYakuLessTenpai = true;
          expectedPts = 0;
          yakuTagsJa = [];
          yakuTagsEn = [];
        }
      }

      // Shanten base scaled by mode profile
      const shantenBase = [120000, 72000, 40000, 20000, 9000, 3500, 1000];
      let baseScore = shantenBase[Math.min(6, Math.max(0, uke.shanten))] * profile.shantenMult;

      if (uke.shanten === 0 && isYakuLessTenpai) {
        baseScore = 36000 * profile.shantenMult;
      }

      const evWeightByShanten = [1.0, 0.28, 0.10, 0.045, 0.025, 0.015, 0.01];
      const sw = evWeightByShanten[Math.min(6, Math.max(0, uke.shanten))];

      // Mode-specific acceptance vs point-value weighting
      let ukeireScore = 0;
      if (uke.shanten === 0) {
        const waitTerm = Math.pow(Math.max(0, effectiveUkeire), profile.tenpaiWaitPower);
        const ptsTerm = Math.pow(Math.max(1000, expectedPts) / 1000, profile.tenpaiPtsPower);
        ukeireScore = waitTerm * ptsTerm * 950 * (isFuriten ? 0.48 : 1.0);
      } else {
        ukeireScore =
          effectiveUkeire *
          260 *
          sw *
          profile.ukeireMult *
          (0.65 + (expectedPts / 6500) * profile.valueMult);
      }

      // Dora & high-score ceiling bonus (much stronger in Power mode, lighter in Speed mode)
      const isCuttingDora = cand.isRed || doraTypes.indexOf(cand.type) !== -1;
      const cutDoraPenalty = isCuttingDora ? 900 * profile.doraKeepMult * (uke.shanten === 0 ? 1.0 : Math.max(0.35, sw * 2.8)) : 0;
      const yakuChaseBonus = pot.yakuChaseHan * 1450 * profile.yakuChaseMult * (uke.shanten === 0 ? 0.6 : Math.max(0.45, sw * 3.2));
      const valueBonus =
        (expectedPts * 0.28 * profile.valueMult + pot.doraCount * 460 * profile.doraKeepMult) *
          (uke.shanten === 0 ? 1.0 : sw * 2.6) +
        yakuChaseBonus;

      // Shape & tile-efficiency tie-breaker
      const shapeScore = (shapeQuality * 3.2 - cutTileValue * 1.4) * profile.shapeMult;

      // Defense against opponent Riichi
      let dangerPenalty = 0;
      if (anyOppRiichi) {
        const defMult =
          uke.shanten === 0 && expectedPts >= 3900
            ? 35
            : uke.shanten === 0
              ? 85
              : uke.shanten === 1 && expectedPts >= 5200
                ? 110
                : 380;
        dangerPenalty = danger * defMult * profile.riichiDefMult;
      } else {
        dangerPenalty = danger * (modeName === 'speed' ? 2.0 : 3.5);
      }

      const score = baseScore + ukeireScore + valueBonus + shapeScore - cutDoraPenalty - dangerPenalty;

      candidates.push({
        tile: cand,
        mode: modeName,
        shanten: uke.shanten,
        ukeire: effectiveUkeire,
        rawUkeire: uke.count,
        usefulTypes: uke.types,
        expectedPts: expectedPts,
        estHan: pot.estHan,
        doraCount: pot.doraCount,
        yakuTagsJa: yakuTagsJa,
        yakuTagsEn: yakuTagsEn,
        danger: danger,
        anyOppRiichi: anyOppRiichi,
        isFuriten: isFuriten,
        isGuestWind: isHonor(cand.type) && !isYakuhaiForSeat(cand.type, seat),
        score: score
      });
    }

    candidates.sort(function (a, b) {
      return b.score - a.score;
    });

    return candidates;
  }

  function buildAiReason(best, second) {
    const en = isEn();
    const tags = en ? best.yakuTagsEn : best.yakuTagsJa;
    const modeTag =
      best.mode === 'speed'
        ? (en ? '[Speed] ' : '【速攻】')
        : best.mode === 'power'
          ? (en ? '[High Score] ' : '【高打点】')
          : (en ? '[Balance] ' : '【バランス】');
    const parts = [];

    if (best.anyOppRiichi && best.danger < 10 && best.shanten >= 1) {
      parts.push(
        en
          ? 'Defends safely against opponent Riichi (genbutsu/safe tile) while keeping hand options open'
          : '相手リーチに対し安全度の高い牌（現物・安牌）で放銃リスクを抑えます'
      );
    }

    if (best.shanten === 0) {
      if (best.ukeire > 0) {
        const tagStr = tags.length > 0 ? (en ? ' (' + tags.slice(0, 2).join('/') + ')' : '（' + tags.slice(0, 2).join('・') + '）') : '';
        parts.push(
          en
            ? 'Reaches Tenpai' + tagStr + ' with ' + best.ukeire + ' live winning tiles (~' + best.expectedPts + ' pts)'
            : 'テンパイ確定' + tagStr + '！残り待ち ' + best.ukeire + '枚・期待打点 ' + best.expectedPts + '点です'
        );
      } else {
        parts.push(
          en
            ? 'Tenpai shape, but waits are exhausted — consider pivoting'
            : 'テンパイ形ですが待ちが枯れているため手替わり待ちです'
        );
      }
    } else if (best.mode === 'power' && (tags.length > 0 || best.doraCount > 0)) {
      const tagStr = tags.slice(0, 2).join(en ? ' / ' : '・');
      parts.push(
        en
          ? 'Prioritizes ' + (tagStr || 'high value') + (best.doraCount > 0 ? ' + Dora ' + best.doraCount : '') + ' (~' + best.expectedPts + ' pts, ' + best.ukeire + ' live tiles)'
          : (tagStr ? tagStr : '高打点ルート') + (best.doraCount > 0 ? '＋ドラ' + best.doraCount : '') + 'を最優先し、期待打点 ' + best.expectedPts + '点（有効牌 ' + best.ukeire + '枚）を狙います'
      );
    } else {
      if (best.isGuestWind) {
        parts.push(
          en
            ? 'Cuts useless guest wind to maximize tile acceptance (' + best.ukeire + ' live tiles)'
            : '役にならないオタ風を切って受け入れを最大化（残り有効牌 ' + best.ukeire + '枚）します'
        );
      } else if (isHonor(best.tile.type)) {
        parts.push(
          en
            ? 'Cuts isolated honor to keep ' + best.shanten + '-shanten with ' + best.ukeire + ' live tiles'
            : '孤立した字牌を整理し、' + best.shanten + '向聴・有効牌 ' + best.ukeire + '枚の広い形を維持します'
        );
      } else if (isTerminalOrHonor(best.tile.type)) {
        parts.push(
          en
            ? 'Cuts edge terminal to keep stronger middle tiles (' + best.ukeire + ' live tiles)'
            : '効率の低い端牌(1・9)を切って中張牌を残し、有効牌 ' + best.ukeire + '枚を確保します'
        );
      } else {
        parts.push(
          en
            ? 'Maintains ' + best.shanten + '-shanten with ' + best.ukeire + ' live acceptance tiles'
            : best.shanten + '向聴で残り有効牌 ' + best.ukeire + '枚の最も広い受け入れを確保します'
        );
      }

      if (tags.length > 0) {
        const tagStr = tags.slice(0, 2).join(en ? ' / ' : '・');
        parts.push(
          en
            ? 'Targets ' + tagStr + (best.doraCount > 0 ? ' + Dora ' + best.doraCount : '') + ' for higher expected points'
            : tagStr + (best.doraCount > 0 ? '＋ドラ' + best.doraCount : '') + '狙いで打点期待値を高めます'
        );
      } else if (best.doraCount > 0) {
        parts.push(
          en
            ? 'Preserves ' + best.doraCount + ' Dora for strong scoring potential'
            : 'ドラ' + best.doraCount + '枚を活かして打点アップを狙います'
        );
      }
    }

    if (second && best.shanten === second.shanten) {
      if (best.mode === 'speed' && best.ukeire > second.ukeire) {
        parts.push(
          en
            ? 'Faster than cutting ' + tileLabel(second.tile.type, second.tile.isRed) + ' (' + second.ukeire + ' tiles)'
            : tileLabel(second.tile.type, second.tile.isRed) + '切り（' + second.ukeire + '枚）より和了速度で優位です'
        );
      } else if (best.mode === 'power' && best.expectedPts > second.expectedPts + 800) {
        parts.push(
          en
            ? 'Higher scoring ceiling than ' + tileLabel(second.tile.type, second.tile.isRed) + ' (~' + second.expectedPts + ' pts)'
            : tileLabel(second.tile.type, second.tile.isRed) + '切り（' + second.expectedPts + '点）より高打点を狙えます'
        );
      } else if (best.ukeire > second.ukeire + 3) {
        parts.push(
          en
            ? 'Wider acceptance than cutting ' + tileLabel(second.tile.type, second.tile.isRed) + ' (' + second.ukeire + ' tiles)'
            : tileLabel(second.tile.type, second.tile.isRed) + '切り（' + second.ukeire + '枚）より受け入れが広くなります'
        );
      }
    }

    return modeTag + parts.slice(0, 2).join(en ? '. ' : '。') + (en ? '.' : '。');
  }

  function updatePlayerAiAdvice() {
    if (state.phase !== 'player_discard' && state.phase !== 'player_riichi_select') {
      state.aiAdvice = null;
      renderAiPanel();
      return;
    }

    const p = state.players[0];
    if (p.riichi) {
      state.aiAdvice = { riichiLocked: true };
      renderAiPanel();
      return;
    }

    const allowed = state.phase === 'player_riichi_select' ? state.riichiCandidates : null;
    const candidates = evaluateDiscardCandidates(0, allowed);
    if (candidates.length === 0) {
      state.aiAdvice = null;
      renderAiPanel();
      return;
    }

    state.aiAdvice = {
      best: candidates[0],
      alternatives: candidates.slice(1, 3),
      reason: buildAiReason(candidates[0], candidates[1])
    };
    renderAiPanel();
  }

  // =========================================================================
  // Deck, Round Setup & Match Lifecycle
  // =========================================================================
  function createShuffledDeck() {
    const deck = [];
    let id = 0;
    for (let type = 0; type < 34; type++) {
      for (let copy = 0; copy < 4; copy++) {
        // 1 red five per suit (5m=4, 5p=13, 5s=22)
        const isRed = copy === 0 && (type === 4 || type === 13 || type === 22);
        deck.push({ id: id++, type: type, isRed: isRed });
      }
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }
    return deck;
  }

  function createPlayerObj(seat, score) {
    return {
      seat: seat,
      score: score,
      hand: [],
      drawnTile: null,
      melds: [],
      river: [],
      riichi: false,
      ippatsu: false,
      furiten: false
    };
  }

  function getSeatDisplayName(seat) {
    if (seat === 0) return t('player_name');
    if (seat === 1) return t('cpu_shimo');
    if (seat === 2) return t('cpu_toimen');
    return t('cpu_kami');
  }

  function cancelActiveSleeps() {
    const resolvers = state.activeSleepResolvers.slice();
    state.activeSleepResolvers.length = 0;
    for (let i = 0; i < resolvers.length; i++) {
      resolvers[i]();
    }
    if (dom.animLayer) {
      dom.animLayer.innerHTML = '';
    }
  }

  function sleepCancellable(ms, gen) {
    return new Promise(function (resolve) {
      if (gen !== state.roundGen) {
        resolve();
        return;
      }
      const timer = setTimeout(function () {
        cleanup();
        resolve();
      }, Math.max(0, ms));
      function cleanup() {
        clearTimeout(timer);
        const idx = state.activeSleepResolvers.indexOf(earlyResolve);
        if (idx !== -1) state.activeSleepResolvers.splice(idx, 1);
      }
      function earlyResolve() {
        cleanup();
        resolve();
      }
      state.activeSleepResolvers.push(earlyResolve);
    });
  }

  // Dynamic CPU think wait that respects live slider adjustments immediately
  function waitCpuThink(gen) {
    return new Promise(function (resolve) {
      const start = performance.now();
      let timer = null;

      function tick() {
        if (gen !== state.roundGen) {
          cleanup();
          resolve();
          return;
        }
        const elapsed = performance.now() - start;
        const target = state.cpuSpeedMs;
        if (elapsed >= target) {
          cleanup();
          resolve();
          return;
        }
        timer = setTimeout(tick, Math.min(60, target - elapsed));
      }

      function cleanup() {
        if (timer) clearTimeout(timer);
        const idx = state.activeSleepResolvers.indexOf(earlyResolve);
        if (idx !== -1) state.activeSleepResolvers.splice(idx, 1);
      }

      function earlyResolve() {
        cleanup();
        resolve();
      }

      state.activeSleepResolvers.push(earlyResolve);
      tick();
    });
  }

  function startNewMatch(trigger) {
    state.roundGen++;
    cancelActiveSleeps();

    state.matchOver = false;
    state.roundOver = false;
    state.isAnimating = false;
    state.dealerSeat = 0;
    state.roundWind = 0;
    state.roundNumber = 1;
    state.honba = 0;
    state.kyotaku = 0;
    state.players = [
      createPlayerObj(0, 25000),
      createPlayerObj(1, 25000),
      createPlayerObj(2, 25000),
      createPlayerObj(3, 25000)
    ];

    if (dom.roundModal) dom.roundModal.classList.add('hidden');
    if (dom.gameoverModal) dom.gameoverModal.classList.add('hidden');

    track('game_start', {
      mode: state.mode,
      cpu_speed_ms: state.cpuSpeedMs,
      ai_enabled: state.aiEnabled,
      trigger: trigger || 'init'
    });

    startRound();
  }

  function startRound() {
    state.roundGen++;
    const gen = state.roundGen;
    cancelActiveSleeps();

    state.roundOver = false;
    state.isAnimating = false;
    state.lastDiscard = null;
    state.pendingCallOptions = null;
    state.riichiCandidates = new Set();
    state.aiAdvice = null;
    state.lastRoundSummary = null;

    const deck = createShuffledDeck();
    // Reserve 14 tiles for dead wall (rinshan + dora + ura)
    state.deadWall = deck.splice(0, 14);
    state.doraIndicators = [state.deadWall[4]];
    state.uraIndicators = [state.deadWall[5], state.deadWall[7], state.deadWall[9], state.deadWall[11], state.deadWall[13]];
    state.wall = deck;

    for (let s = 0; s < 4; s++) {
      const prevScore = state.players[s].score;
      state.players[s] = createPlayerObj(s, prevScore);
      for (let k = 0; k < 13; k++) {
        state.players[s].hand.push(state.wall.pop());
      }
      sortTiles(state.players[s].hand);
    }

    hideActionBars();
    if (dom.roundModal) dom.roundModal.classList.add('hidden');

    state.turnSeat = state.dealerSeat;
    renderAll();

    // Begin dealer's first draw
    beginTurnDraw(state.turnSeat, false, gen);
  }

  // =========================================================================
  // Realistic Animations (Tsumo Draw & Parabolic Discard with Bounce)
  // =========================================================================
  function getAnimDuration(baseMs) {
    const scale = state.cpuSpeedMs <= 450 ? 0.65 : state.cpuSpeedMs >= 1300 ? 1.15 : 0.9;
    return Math.round(baseMs * scale);
  }

  function animateTileFlight(tileObj, fromRect, toRect, opts) {
    const cfg = opts || {};
    const gen = cfg.gen;
    if (!dom.animLayer || !fromRect || !toRect) {
      return Promise.resolve();
    }

    const duration = cfg.duration || 280;
    const flyer = createTileEl(tileObj, {
      faceDown: Boolean(cfg.faceDown),
      className: (cfg.tileClass || '') + ' anim-flying-tile',
      markDora: !cfg.faceDown
    });

    flyer.style.left = fromRect.left + 'px';
    flyer.style.top = fromRect.top + 'px';
    flyer.style.width = fromRect.width + 'px';
    flyer.style.height = fromRect.height + 'px';
    flyer.style.transformOrigin = 'center center';
    dom.animLayer.appendChild(flyer);

    const endRot = cfg.endRotateDeg || 0;
    const isQuarterTurn = Math.abs(endRot % 180) === 90;
    const targetW = isQuarterTurn ? toRect.height : toRect.width;
    const targetH = isQuarterTurn ? toRect.width : toRect.height;

    const fromCx = fromRect.left + fromRect.width / 2;
    const fromCy = fromRect.top + fromRect.height / 2;
    const toCx = toRect.left + toRect.width / 2;
    const toCy = toRect.top + toRect.height / 2;
    const dx = toCx - fromCx;
    const dy = toCy - fromCy;
    const scaleX = targetW / Math.max(1, fromRect.width);
    const scaleY = targetH / Math.max(1, fromRect.height);
    const arcLift = cfg.arcLift !== undefined ? cfg.arcLift : -28;

    return new Promise(function (resolve) {
      let finished = false;
      function done() {
        if (finished) return;
        finished = true;
        if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
        resolve();
      }

      if (gen !== state.roundGen) {
        done();
        return;
      }

      try {
        if (typeof flyer.animate === 'function') {
          const anim = flyer.animate(
            [
              {
                transform: 'translate3d(0px, 0px, 0) rotate(0deg) scale(1, 1)',
                opacity: cfg.startOpacity !== undefined ? cfg.startOpacity : 0.95
              },
              {
                transform:
                  'translate3d(' +
                  (dx * 0.48).toFixed(1) +
                  'px, ' +
                  (dy * 0.48 + arcLift).toFixed(1) +
                  'px, 0) rotate(' +
                  (endRot * 0.65).toFixed(1) +
                  'deg) scale(' +
                  (1 + (scaleX - 1) * 0.5 + 0.08).toFixed(3) +
                  ', ' +
                  (1 + (scaleY - 1) * 0.5 + 0.08).toFixed(3) +
                  ')',
                opacity: 1,
                offset: 0.52
              },
              {
                transform:
                  'translate3d(' +
                  dx.toFixed(1) +
                  'px, ' +
                  dy.toFixed(1) +
                  'px, 0) rotate(' +
                  endRot +
                  'deg) scale(' +
                  scaleX.toFixed(3) +
                  ', ' +
                  scaleY.toFixed(3) +
                  ')',
                opacity: 1
              }
            ],
            {
              duration: duration,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'forwards'
            }
          );
          anim.onfinish = done;
          anim.oncancel = done;
        }
      } catch (_err) {
        // Fallback timeout below handles cleanup
      }

      setTimeout(done, duration + 45);
    });
  }

  function showCallBanner(text) {
    if (!dom.callBanner) return;
    dom.callBanner.textContent = text;
    dom.callBanner.classList.remove('hidden');
    if (state.callBannerTimer) clearTimeout(state.callBannerTimer);
    state.callBannerTimer = setTimeout(function () {
      dom.callBanner.classList.add('hidden');
    }, 950);
  }

  // =========================================================================
  // Core Turn Flow (Draw -> Action/Think -> Discard -> Call Check -> Next)
  // =========================================================================
  function getSeatStatePillText(seat, stage) {
    if (seat === 0) return '';
    if (stage === 'draw') return t('state_draw');
    if (stage === 'think') return t('state_think');
    if (stage === 'discard') return t('state_discard');
    return '';
  }

  function setSeatStageBadge(seat, stage) {
    for (let s = 1; s < 4; s++) {
      const pill = dom.seats[s].state;
      if (!pill) continue;
      if (s === seat && stage) {
        pill.textContent = getSeatStatePillText(s, stage);
        pill.classList.remove('hidden');
      } else {
        pill.classList.add('hidden');
      }
    }
  }

  async function beginTurnDraw(seat, isRinshan, gen) {
    if (gen !== state.roundGen || state.roundOver) return;

    if (!isRinshan && state.wall.length === 0) {
      handleExhaustiveDraw();
      return;
    }

    state.turnSeat = seat;
    state.isAnimating = true;
    const p = state.players[seat];

    const drawn = isRinshan ? state.deadWall.pop() : state.wall.pop();
    if (!drawn) {
      handleExhaustiveDraw();
      return;
    }
    p.drawnTile = drawn;

    setSeatStageBadge(seat, seat === 0 ? '' : 'draw');
    renderAll();

    // Animate draw from wall to rightmost tsumo slot (player) or CPU hand
    playDrawSound();
    const fromRect = dom.wallSource ? dom.wallSource.getBoundingClientRect() : null;
    let targetEl = null;
    if (seat === 0 && dom.tsumoSlot) {
      targetEl = dom.tsumoSlot.querySelector('.mj-tile');
    } else if (dom.seats[seat].hand) {
      targetEl =
        dom.seats[seat].hand.querySelector('.is-cpu-tsumo') ||
        dom.seats[seat].hand.lastElementChild ||
        dom.seats[seat].hand;
    }

    if (fromRect && targetEl) {
      const toRect = targetEl.getBoundingClientRect();
      targetEl.classList.add('tile-anim-hidden');
      await animateTileFlight(drawn, fromRect, toRect, {
        gen: gen,
        faceDown: seat !== 0,
        duration: seat === 0 ? 290 : getAnimDuration(220),
        arcLift: -22,
        tileClass: seat === 0 ? '' : 'tile-back'
      });
      if (gen !== state.roundGen) return;
      targetEl.classList.remove('tile-anim-hidden');
    }

    state.isAnimating = false;

    if (seat === 0) {
      handlePlayerAfterDraw(isRinshan, gen);
    } else {
      handleCpuTurn(seat, isRinshan, gen);
    }
  }

  function findRiichiDiscardCandidates(p) {
    const set = new Set();
    const isMenzen = p.melds.every(function (m) { return m.type === 'ankan'; });
    if (!isMenzen || p.riichi || p.score < 1000 || state.wall.length < 4) return set;

    const all = p.hand.slice();
    if (p.drawnTile) all.push(p.drawnTile);

    for (let i = 0; i < all.length; i++) {
      const rest = [];
      for (let j = 0; j < all.length; j++) {
        if (j !== i) rest.push(all[j]);
      }
      const s = calcShanten(handToCounts(rest), p.melds.length);
      if (s === 0) set.add(all[i].id);
    }
    return set;
  }

  function findSelfKanOptions(p) {
    if (state.wall.length < 2 || state.doraIndicators.length >= 5) return [];
    const options = [];
    const all = p.hand.slice();
    if (p.drawnTile) all.push(p.drawnTile);
    const counts = handToCounts(all);

    // Ankan (4 of a kind in closed hand)
    for (let tType = 0; tType < 34; tType++) {
      if (counts[tType] === 4) {
        if (!p.riichi || (p.drawnTile && p.drawnTile.type === tType)) {
          options.push({ kind: 'ankan', tileType: tType });
        }
      }
    }

    // Kakan (add 4th tile to existing Pon)
    if (!p.riichi) {
      for (let m = 0; m < p.melds.length; m++) {
        if (p.melds[m].type === 'pon') {
          const pt = p.melds[m].tiles[0].type;
          if (counts[pt] >= 1) {
            options.push({ kind: 'kakan', tileType: pt, meldIndex: m });
          }
        }
      }
    }
    return options;
  }

  function handlePlayerAfterDraw(isRinshan, gen) {
    const p = state.players[0];
    const isHaitei = !isRinshan && state.wall.length === 0;
    const tsumoWin = evaluateWin(p, p.drawnTile, {
      isTsumo: true,
      isRinshan: isRinshan,
      isHaitei: isHaitei
    });
    const riichiCands = findRiichiDiscardCandidates(p);
    const kanOpts = findSelfKanOptions(p);

    // If in Riichi and cannot Tsumo (or player passes), auto-tsumogiri after brief pause
    if (p.riichi && !tsumoWin && kanOpts.length === 0) {
      state.phase = 'player_discard';
      updatePlayerAiAdvice();
      renderAll();
      sleepCancellable(420, gen).then(function () {
        if (gen !== state.roundGen || state.roundOver) return;
        executeDiscard(0, p.drawnTile.id, false, gen);
      });
      return;
    }

    state.phase = 'player_discard';
    state.riichiCandidates = riichiCands;
    updatePlayerAiAdvice();
    renderAll();

    // Show self-action buttons if Tsumo / Riichi / Kan available
    if (tsumoWin || riichiCands.size > 0 || kanOpts.length > 0) {
      showSelfActionBar(tsumoWin, riichiCands, kanOpts, isRinshan, isHaitei, gen);
    } else {
      hideActionBars();
    }
  }

  function showSelfActionBar(tsumoWin, riichiCands, kanOpts, isRinshan, isHaitei, gen) {
    if (!dom.actionBar) return;
    dom.actionBar.innerHTML = '';

    if (tsumoWin) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn btn-win';
      btn.textContent = t('btn_tsumo');
      bindAction(btn, function () {
        hideActionBars();
        showCallBanner(t('btn_tsumo'));
        playWinSound();
        finishRoundWithWin(0, state.players[0].drawnTile, true, -1, tsumoWin);
      });
      dom.actionBar.appendChild(btn);
    }

    if (riichiCands.size > 0) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn btn-riichi';
      btn.textContent = t('btn_riichi');
      bindAction(btn, function () {
        state.phase = 'player_riichi_select';
        hideActionBars();
        // Provide a cancel button
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'action-btn btn-pass';
        cancelBtn.textContent = t('btn_cancel');
        bindAction(cancelBtn, function () {
          state.phase = 'player_discard';
          hideActionBars();
          updatePlayerAiAdvice();
          renderAll();
          showSelfActionBar(tsumoWin, riichiCands, kanOpts, isRinshan, isHaitei, gen);
        });
        dom.actionBar.appendChild(cancelBtn);
        dom.actionBar.classList.remove('hidden');
        updatePlayerAiAdvice();
        renderAll();
      });
      dom.actionBar.appendChild(btn);
    }

    if (kanOpts.length > 0) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn btn-call';
      btn.textContent = t('btn_kan');
      bindAction(btn, function () {
        hideActionBars();
        performSelfKan(0, kanOpts[0], gen);
      });
      dom.actionBar.appendChild(btn);
    }

    if (state.players[0].riichi && (tsumoWin || kanOpts.length > 0)) {
      const passBtn = document.createElement('button');
      passBtn.type = 'button';
      passBtn.className = 'action-btn btn-pass';
      passBtn.textContent = t('btn_pass');
      bindAction(passBtn, function () {
        hideActionBars();
        executeDiscard(0, state.players[0].drawnTile.id, false, gen);
      });
      dom.actionBar.appendChild(passBtn);
    }

    dom.actionBar.classList.remove('hidden');
  }

  function performSelfKan(seat, kanOpt, gen) {
    const p = state.players[seat];
    if (p.drawnTile) {
      p.hand.push(p.drawnTile);
      p.drawnTile = null;
    }

    if (kanOpt.kind === 'ankan') {
      const tiles = [];
      p.hand = p.hand.filter(function (x) {
        if (x.type === kanOpt.tileType && tiles.length < 4) {
          tiles.push(x);
          return false;
        }
        return true;
      });
      p.melds.push({ type: 'ankan', tiles: tiles });
    } else {
      const idx = p.hand.findIndex(function (x) { return x.type === kanOpt.tileType; });
      if (idx !== -1) {
        const added = p.hand.splice(idx, 1)[0];
        p.melds[kanOpt.meldIndex].type = 'kakan';
        p.melds[kanOpt.meldIndex].tiles.push(added);
      }
    }

    sortTiles(p.hand);
    // Reveal new dora indicator
    if (state.doraIndicators.length < 5) {
      const nextIndIdx = 4 + state.doraIndicators.length * 2;
      if (state.deadWall[nextIndIdx]) {
        state.doraIndicators.push(state.deadWall[nextIndIdx]);
      }
    }

    // Clear ippatsu for everyone on any call
    for (let s = 0; s < 4; s++) state.players[s].ippatsu = false;

    showCallBanner(t('btn_kan'));
    playCallSound();
    renderAll();

    sleepCancellable(340, gen).then(function () {
      beginTurnDraw(seat, true, gen);
    });
  }

  async function handleCpuTurn(seat, isRinshan, gen) {
    if (gen !== state.roundGen || state.roundOver) return;
    state.phase = 'cpu_turn';
    const p = state.players[seat];

    // Stage 2: Thinking wait (controlled by CPU Speed UI)
    setSeatStageBadge(seat, 'think');
    renderTurnBanner();
    await waitCpuThink(gen);
    if (gen !== state.roundGen || state.roundOver) return;

    // Check CPU Tsumo win
    const isHaitei = !isRinshan && state.wall.length === 0;
    const tsumoWin = evaluateWin(p, p.drawnTile, {
      isTsumo: true,
      isRinshan: isRinshan,
      isHaitei: isHaitei
    });
    if (tsumoWin) {
      setSeatStageBadge(seat, '');
      showCallBanner(t('btn_tsumo'));
      playWinSound();
      finishRoundWithWin(seat, p.drawnTile, true, -1, tsumoWin);
      return;
    }

    // If CPU is in Riichi -> tsumogiri
    if (p.riichi) {
      setSeatStageBadge(seat, 'discard');
      await executeDiscard(seat, p.drawnTile.id, false, gen);
      return;
    }

    // Check CPU Riichi
    const riichiCands = findRiichiDiscardCandidates(p);
    if (riichiCands.size > 0) {
      const cands = evaluateDiscardCandidates(seat, riichiCands);
      const chosen = cands.length > 0 ? cands[0].tile : p.drawnTile;
      setSeatStageBadge(seat, 'discard');
      await executeDiscard(seat, chosen.id, true, gen);
      return;
    }

    // Choose best discard using the same AI engine
    const cands = evaluateDiscardCandidates(seat, null);
    const chosen = cands.length > 0 ? cands[0].tile : p.drawnTile;
    setSeatStageBadge(seat, 'discard');
    await executeDiscard(seat, chosen.id, false, gen);
  }

  async function executeDiscard(seat, tileId, declareRiichi, gen) {
    if (gen !== state.roundGen || state.roundOver) return;
    state.isAnimating = true;
    hideActionBars();

    const p = state.players[seat];

    // Locate source tile rect BEFORE mutating DOM
    let sourceEl = null;
    if (seat === 0) {
      sourceEl =
        (dom.tsumoSlot && dom.tsumoSlot.querySelector('[data-tile-id="' + tileId + '"]')) ||
        (dom.seats[0].hand && dom.seats[0].hand.querySelector('[data-tile-id="' + tileId + '"]'));
    } else if (dom.seats[seat].hand) {
      sourceEl = dom.seats[seat].hand.lastElementChild || dom.seats[seat].hand;
    }
    const fromRect = sourceEl ? sourceEl.getBoundingClientRect() : null;

    // Remove discarded tile from drawnTile or hand
    let discardedTile = null;
    if (p.drawnTile && p.drawnTile.id === tileId) {
      discardedTile = p.drawnTile;
      p.drawnTile = null;
    } else {
      const idx = p.hand.findIndex(function (x) { return x.id === tileId; });
      if (idx !== -1) {
        discardedTile = p.hand.splice(idx, 1)[0];
        if (p.drawnTile) {
          p.hand.push(p.drawnTile);
          p.drawnTile = null;
        }
      }
    }
    if (!discardedTile) {
      state.isAnimating = false;
      return;
    }

    // Sort remaining hand (理牌) immediately after discard!
    sortTiles(p.hand);

    // Handle Riichi declaration
    let isRiichiTile = false;
    if (declareRiichi && !p.riichi && p.score >= 1000) {
      p.riichi = true;
      p.ippatsu = true;
      p.score -= 1000;
      state.kyotaku += 1;
      isRiichiTile = true;
      showCallBanner(t('btn_riichi'));
      playCallSound();
    } else {
      p.ippatsu = false;
    }

    // Push into river
    const riverEntry = { tile: discardedTile, isRiichiTile: isRiichiTile };
    p.river.push(riverEntry);
    state.lastDiscard = { seat: seat, tile: discardedTile, riverIndex: p.river.length - 1 };

    // Update furiten flag for player
    updateFuriten(p);

    // Clear AI advice while moving to next step
    if (seat === 0) state.aiAdvice = null;

    renderAll();

    // Animate flight from source tile into river landing cell
    const riverEl = dom.seats[seat].river;
    const lastIdx = p.river.length - 1;
    const landingEl = riverEl
      ? riverEl.querySelector('[data-river-index="' + lastIdx + '"]')
      : null;
    const seatBaseRot = [0, -90, 180, 90][seat] || 0;
    const endRotateDeg = seatBaseRot + (isRiichiTile ? 90 : 0);
    if (fromRect && landingEl) {
      const toRect = landingEl.getBoundingClientRect();
      landingEl.classList.add('tile-anim-hidden');
      await animateTileFlight(discardedTile, fromRect, toRect, {
        gen: gen,
        faceDown: false,
        duration: seat === 0 ? 270 : getAnimDuration(240),
        arcLift: -32,
        endRotateDeg: endRotateDeg,
        tileClass: 'tile-river'
      });
      if (gen !== state.roundGen) return;
      landingEl.classList.remove('tile-anim-hidden');
      landingEl.classList.add('just-landed');
      playDiscardSound();
      setTimeout(function () {
        if (landingEl) landingEl.classList.remove('just-landed');
      }, 220);
    } else {
      playDiscardSound();
    }

    setSeatStageBadge(seat, '');
    state.isAnimating = false;

    // Check Ron / Pon / Chi / Kan opportunities
    await checkResponsesToDiscard(seat, discardedTile, gen);
  }

  function updateFuriten(p) {
    const riverTypes = new Set(p.river.map(function (r) { return r.tile.type; }));
    const counts = handToCounts(p.hand);
    if (calcShanten(counts, p.melds.length) !== 0) {
      p.furiten = false;
      return;
    }
    let isFuriten = false;
    for (let tType = 0; tType < 34; tType++) {
      counts[tType]++;
      const isWinShape = calcShanten(counts, p.melds.length) === -1;
      counts[tType]--;
      if (isWinShape && riverTypes.has(tType)) {
        isFuriten = true;
        break;
      }
    }
    p.furiten = isFuriten;
  }

  function findChiCombinations(p, tileType) {
    if (p.riichi || isHonor(tileType)) return [];
    const n = tileNum(tileType);
    const counts = handToCounts(p.hand);
    const combos = [];
    if (n >= 3 && counts[tileType - 2] > 0 && counts[tileType - 1] > 0) {
      combos.push([tileType - 2, tileType - 1]);
    }
    if (n >= 2 && n <= 8 && counts[tileType - 1] > 0 && counts[tileType + 1] > 0) {
      combos.push([tileType - 1, tileType + 1]);
    }
    if (n <= 7 && counts[tileType + 1] > 0 && counts[tileType + 2] > 0) {
      combos.push([tileType + 1, tileType + 2]);
    }
    return combos;
  }

  async function checkResponsesToDiscard(discardSeat, tile, gen) {
    if (gen !== state.roundGen || state.roundOver) return;
    const isHoutei = state.wall.length === 0;

    // 1. Check Ron (in turn order starting from next seat)
    for (let offset = 1; offset <= 3; offset++) {
      const s = (discardSeat + offset) % 4;
      const p = state.players[s];
      if (p.furiten) continue;
      const ronEval = evaluateWin(p, tile, { isTsumo: false, isHaitei: isHoutei });
      if (ronEval) {
        if (s === 0) {
          // Offer player Ron (plus any Pon/Chi/Kan)
          promptPlayerCalls(discardSeat, tile, { ron: ronEval }, gen);
          return;
        }
        // CPU takes Ron immediately
        await sleepCancellable(Math.min(420, state.cpuSpeedMs * 0.5), gen);
        if (gen !== state.roundGen) return;
        showCallBanner(t('btn_ron'));
        playWinSound();
        finishRoundWithWin(s, tile, false, discardSeat, ronEval);
        return;
      }
    }

    // 2. Check Player Pon / Kan / Chi (skipped when "No Calls" mode is ON; Ron above is always offered)
    if (!state.noCall && discardSeat !== 0 && state.wall.length > 0) {
      const p0 = state.players[0];
      const counts0 = handToCounts(p0.hand);
      const canPon = !p0.riichi && counts0[tile.type] >= 2;
      const canKan = !p0.riichi && counts0[tile.type] >= 3 && state.wall.length >= 2 && state.doraIndicators.length < 5;
      const chiCombos = discardSeat === 3 ? findChiCombinations(p0, tile.type) : [];

      if (canPon || canKan || chiCombos.length > 0) {
        promptPlayerCalls(
          discardSeat,
          tile,
          { canPon: canPon, canKan: canKan, chiCombos: chiCombos },
          gen
        );
        return;
      }
    }

    // 3. Check CPU Pon (selective: only for Yakuhai or when it advances toward Tenpai)
    if (state.wall.length > 4) {
      for (let offset = 1; offset <= 3; offset++) {
        const s = (discardSeat + offset) % 4;
        if (s === 0) continue;
        const p = state.players[s];
        if (p.riichi) continue;
        const counts = handToCounts(p.hand);
        if (counts[tile.type] >= 2) {
          const seatWindType = 27 + ((s - state.dealerSeat + 4) % 4);
          const roundWindType = 27 + state.roundWind;
          const isYakuhai = tile.type >= 31 || tile.type === seatWindType || tile.type === roundWindType;
          const beforeS = calcShanten(counts, p.melds.length);
          counts[tile.type] -= 2;
          const afterS = calcShanten(counts, p.melds.length + 1);
          counts[tile.type] += 2;
          if ((isYakuhai && afterS <= beforeS) || (beforeS === 1 && afterS === 0 && p.melds.length > 0)) {
            await sleepCancellable(Math.min(350, state.cpuSpeedMs * 0.45), gen);
            if (gen !== state.roundGen) return;
            executeCall(s, discardSeat, tile, 'pon', null, gen);
            return;
          }
        }
      }
    }

    // 4. Advance to next seat's draw
    const nextSeat = (discardSeat + 1) % 4;
    beginTurnDraw(nextSeat, false, gen);
  }

  function promptPlayerCalls(discardSeat, tile, opts, gen) {
    state.phase = 'player_call';
    state.pendingCallOptions = { discardSeat: discardSeat, tile: tile, opts: opts };
    renderAll();

    if (!dom.actionBar) return;
    dom.actionBar.innerHTML = '';

    if (opts.ron) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn btn-win';
      btn.textContent = t('btn_ron');
      bindAction(btn, function () {
        hideActionBars();
        showCallBanner(t('btn_ron'));
        playWinSound();
        finishRoundWithWin(0, tile, false, discardSeat, opts.ron);
      });
      dom.actionBar.appendChild(btn);
    }

    if (opts.canPon) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn btn-call';
      btn.textContent = t('btn_pon');
      bindAction(btn, function () {
        hideActionBars();
        executeCall(0, discardSeat, tile, 'pon', null, gen);
      });
      dom.actionBar.appendChild(btn);
    }

    if (opts.canKan) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn btn-call';
      btn.textContent = t('btn_kan');
      bindAction(btn, function () {
        hideActionBars();
        executeCall(0, discardSeat, tile, 'kan', null, gen);
      });
      dom.actionBar.appendChild(btn);
    }

    if (opts.chiCombos && opts.chiCombos.length > 0) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn btn-call';
      btn.textContent = t('btn_chi');
      bindAction(btn, function () {
        if (opts.chiCombos.length === 1) {
          hideActionBars();
          executeCall(0, discardSeat, tile, 'chi', opts.chiCombos[0], gen);
        } else {
          showChiChoiceBar(discardSeat, tile, opts.chiCombos, gen);
        }
      });
      dom.actionBar.appendChild(btn);
    }

    const passBtn = document.createElement('button');
    passBtn.type = 'button';
    passBtn.className = 'action-btn btn-pass';
    passBtn.textContent = t('btn_pass');
    bindAction(passBtn, function () {
      hideActionBars();
      state.pendingCallOptions = null;
      const nextSeat = (discardSeat + 1) % 4;
      beginTurnDraw(nextSeat, false, gen);
    });
    dom.actionBar.appendChild(passBtn);

    dom.actionBar.classList.remove('hidden');
  }

  function showChiChoiceBar(discardSeat, tile, combos, gen) {
    if (!dom.chiChoiceBar) return;
    dom.chiChoiceBar.innerHTML = '';
    for (let i = 0; i < combos.length; i++) {
      const combo = combos[i];
      const optBtn = document.createElement('button');
      optBtn.type = 'button';
      optBtn.className = 'chi-option-btn';
      const seqTypes = [combo[0], combo[1], tile.type].sort(function (a, b) { return a - b; });
      for (let k = 0; k < seqTypes.length; k++) {
        optBtn.appendChild(createTileEl({ id: -1, type: seqTypes[k], isRed: false }, { className: 'tile-river' }));
      }
      bindAction(optBtn, function () {
        hideActionBars();
        executeCall(0, discardSeat, tile, 'chi', combo, gen);
      });
      dom.chiChoiceBar.appendChild(optBtn);
    }
    dom.chiChoiceBar.classList.remove('hidden');
  }

  function executeCall(callerSeat, discardSeat, calledTile, callType, chiCombo, gen) {
    const p = state.players[callerSeat];
    const dp = state.players[discardSeat];
    // Remove called tile from discarder's river
    if (dp.river.length > 0 && dp.river[dp.river.length - 1].tile.id === calledTile.id) {
      dp.river.pop();
    }

    const meldTiles = [calledTile];
    if (callType === 'pon' || callType === 'kan') {
      const needed = callType === 'kan' ? 3 : 2;
      let taken = 0;
      p.hand = p.hand.filter(function (x) {
        if (x.type === calledTile.type && taken < needed) {
          meldTiles.push(x);
          taken++;
          return false;
        }
        return true;
      });
    } else if (callType === 'chi' && chiCombo) {
      for (let c = 0; c < chiCombo.length; c++) {
        const idx = p.hand.findIndex(function (x) { return x.type === chiCombo[c]; });
        if (idx !== -1) meldTiles.push(p.hand.splice(idx, 1)[0]);
      }
      sortTiles(meldTiles);
    }

    p.melds.push({ type: callType, tiles: meldTiles });
    sortTiles(p.hand);

    for (let s = 0; s < 4; s++) state.players[s].ippatsu = false;

    const labelKey = callType === 'pon' ? 'btn_pon' : callType === 'chi' ? 'btn_chi' : 'btn_kan';
    showCallBanner(t(labelKey));
    playCallSound();

    if (callType === 'kan') {
      if (state.doraIndicators.length < 5) {
        const nextIndIdx = 4 + state.doraIndicators.length * 2;
        if (state.deadWall[nextIndIdx]) {
          state.doraIndicators.push(state.deadWall[nextIndIdx]);
        }
      }
      state.turnSeat = callerSeat;
      renderAll();
      sleepCancellable(320, gen).then(function () {
        beginTurnDraw(callerSeat, true, gen);
      });
      return;
    }

    state.turnSeat = callerSeat;
    if (callerSeat === 0) {
      state.phase = 'player_discard';
      updatePlayerAiAdvice();
      renderAll();
    } else {
      state.phase = 'cpu_turn';
      renderAll();
      sleepCancellable(Math.min(500, state.cpuSpeedMs), gen).then(function () {
        if (gen !== state.roundGen || state.roundOver) return;
        const cands = evaluateDiscardCandidates(callerSeat, null);
        const chosen = cands.length > 0 ? cands[0].tile : p.hand[p.hand.length - 1];
        executeDiscard(callerSeat, chosen.id, false, gen);
      });
    }
  }

  function hideActionBars() {
    if (dom.actionBar) {
      dom.actionBar.classList.add('hidden');
      dom.actionBar.innerHTML = '';
    }
    if (dom.chiChoiceBar) {
      dom.chiChoiceBar.classList.add('hidden');
      dom.chiChoiceBar.innerHTML = '';
    }
  }

  // =========================================================================
  // Round Resolution & Match End
  // =========================================================================
  function finishRoundWithWin(winnerSeat, winTile, isTsumo, loserSeat, winEval) {
    state.roundOver = true;
    state.phase = 'round_over';
    hideActionBars();
    setSeatStageBadge(-1, '');

    const deltas = [0, 0, 0, 0];
    const honbaBonus = state.honba * 300;
    const kyotakuBonus = state.kyotaku * 1000;

    if (isTsumo) {
      for (let s = 0; s < 4; s++) {
        if (s === winnerSeat) continue;
        const pay = (s === state.dealerSeat ? winEval.points.fromDealer : winEval.points.fromNonDealer) + state.honba * 100;
        deltas[s] -= pay;
        deltas[winnerSeat] += pay;
      }
    } else {
      const pay = winEval.points.total + honbaBonus;
      deltas[loserSeat] -= pay;
      deltas[winnerSeat] += pay;
    }
    deltas[winnerSeat] += kyotakuBonus;

    for (let s = 0; s < 4; s++) {
      state.players[s].score += deltas[s];
    }

    const dealerContinues = winnerSeat === state.dealerSeat;
    state.kyotaku = 0;

    state.lastRoundSummary = {
      type: isTsumo ? 'tsumo' : 'ron',
      winnerSeat: winnerSeat,
      loserSeat: loserSeat,
      winTile: winTile,
      winEval: winEval,
      deltas: deltas,
      dealerContinues: dealerContinues
    };

    renderAll();
    showRoundModal();
  }

  function handleExhaustiveDraw() {
    state.roundOver = true;
    state.phase = 'round_over';
    hideActionBars();
    setSeatStageBadge(-1, '');

    const tenpaiSeats = [];
    for (let s = 0; s < 4; s++) {
      const p = state.players[s];
      const sh = calcShanten(handToCounts(p.hand), p.melds.length);
      if (sh === 0) tenpaiSeats.push(s);
    }

    const deltas = [0, 0, 0, 0];
    if (tenpaiSeats.length > 0 && tenpaiSeats.length < 4) {
      const gain = 3000 / tenpaiSeats.length;
      const loss = 3000 / (4 - tenpaiSeats.length);
      for (let s = 0; s < 4; s++) {
        if (tenpaiSeats.indexOf(s) !== -1) deltas[s] = gain;
        else deltas[s] = -loss;
        state.players[s].score += deltas[s];
      }
    }

    const dealerContinues = tenpaiSeats.indexOf(state.dealerSeat) !== -1;

    state.lastRoundSummary = {
      type: 'draw',
      tenpaiSeats: tenpaiSeats,
      deltas: deltas,
      dealerContinues: dealerContinues
    };

    renderAll();
    showRoundModal();
  }

  function isFinalRoundAfterCurrent(summary) {
    const anyBankrupt = state.players.some(function (p) { return p.score < 0; });
    if (anyBankrupt) return true;
    if (state.mode === 'onehand') return true;
    if (summary.dealerContinues) return false;
    if (state.mode === 'tonpu') {
      return state.roundWind === 0 && state.roundNumber >= 4;
    }
    return state.roundWind === 1 && state.roundNumber >= 4;
  }

  function showRoundModal() {
    const sum = state.lastRoundSummary;
    if (!sum || !dom.roundModal) return;

    dom.roundWinningHand.innerHTML = '';
    dom.roundYakuList.innerHTML = '';
    dom.roundStandings.innerHTML = '';

    if (sum.type === 'draw') {
      dom.roundModalTitle.textContent = t('round_title_draw');
      dom.roundModalBadge.textContent = getRoundTitleText();
      if (sum.tenpaiSeats.length > 0) {
        const names = sum.tenpaiSeats.map(getSeatDisplayName).join(', ');
        dom.roundModalSubtitle.textContent = t('round_sub_draw_tenpai', { names: names });
      } else {
        dom.roundModalSubtitle.textContent = t('round_sub_draw_none');
      }
      dom.roundWinningHand.classList.add('hidden');
      dom.roundYakuList.classList.add('hidden');
      dom.roundScoreSummary.classList.add('hidden');
    } else {
      const winner = state.players[sum.winnerSeat];
      dom.roundModalTitle.textContent = t(
        sum.type === 'tsumo' ? 'round_title_tsumo' : 'round_title_ron',
        { name: getSeatDisplayName(sum.winnerSeat) }
      );
      dom.roundModalBadge.textContent = sum.winEval.points.limitKey
        ? t(sum.winEval.points.limitKey)
        : sum.winEval.han + t('han_unit') + ' ' + sum.winEval.fu + t('fu_unit');
      dom.roundModalSubtitle.textContent =
        sum.type === 'tsumo'
          ? t('round_sub_tsumo')
          : t('round_sub_ron', { loser: getSeatDisplayName(sum.loserSeat) });

      // Winning hand tiles
      dom.roundWinningHand.classList.remove('hidden');
      const closed = winner.hand.slice();
      sortTiles(closed);
      for (let i = 0; i < closed.length; i++) {
        dom.roundWinningHand.appendChild(createTileEl(closed[i], { className: 'tile-meld', markDora: true }));
      }
      const sep = document.createElement('span');
      sep.style.width = '10px';
      dom.roundWinningHand.appendChild(sep);
      dom.roundWinningHand.appendChild(createTileEl(sum.winTile, { className: 'tile-meld is-ai-rec', markDora: true }));

      for (let m = 0; m < winner.melds.length; m++) {
        const mSep = document.createElement('span');
        mSep.style.width = '8px';
        dom.roundWinningHand.appendChild(mSep);
        const mt = winner.melds[m].tiles;
        for (let k = 0; k < mt.length; k++) {
          dom.roundWinningHand.appendChild(createTileEl(mt[k], { className: 'tile-meld', markDora: true }));
        }
      }

      // Yaku list
      dom.roundYakuList.classList.remove('hidden');
      for (let i = 0; i < sum.winEval.yaku.length; i++) {
        const y = sum.winEval.yaku[i];
        const row = document.createElement('div');
        row.className = 'yaku-row';
        const nameEl = document.createElement('span');
        nameEl.textContent = isEn() ? y.en : y.ja;
        const hanEl = document.createElement('span');
        hanEl.className = 'yaku-han';
        hanEl.textContent = y.han + t('han_unit');
        row.appendChild(nameEl);
        row.appendChild(hanEl);
        dom.roundYakuList.appendChild(row);
      }

      // Score summary
      dom.roundScoreSummary.classList.remove('hidden');
      const limitStr = sum.winEval.points.limitKey ? t(sum.winEval.points.limitKey) + ' — ' : '';
      dom.roundScoreSummary.textContent =
        limitStr +
        sum.winEval.han +
        t('han_unit') +
        ' ' +
        sum.winEval.fu +
        t('fu_unit') +
        ' / +' +
        sum.deltas[sum.winnerSeat] +
        t('pts_unit');
    }

    // Standings with deltas
    for (let s = 0; s < 4; s++) {
      const row = document.createElement('div');
      row.className = 'standing-row' + (s === 0 ? ' is-player' : '');
      const left = document.createElement('span');
      left.textContent = getSeatDisplayName(s);
      const right = document.createElement('span');
      const delta = sum.deltas[s];
      const deltaSpan = document.createElement('span');
      if (delta !== 0) {
        deltaSpan.className = delta > 0 ? 'delta-pos' : 'delta-neg';
        deltaSpan.textContent = ' (' + (delta > 0 ? '+' : '') + delta + ')';
      }
      right.textContent = String(state.players[s].score);
      right.appendChild(deltaSpan);
      row.appendChild(left);
      row.appendChild(right);
      dom.roundStandings.appendChild(row);
    }

    const willEndMatch = isFinalRoundAfterCurrent(sum);
    dom.nextRoundBtn.textContent = willEndMatch ? t('final_result_btn') : t('next_round_btn');
    dom.roundModal.classList.remove('hidden');
  }

  function advanceAfterRound() {
    const sum = state.lastRoundSummary;
    if (!sum) return;

    if (dom.roundModal) dom.roundModal.classList.add('hidden');

    if (isFinalRoundAfterCurrent(sum)) {
      finishMatch();
      return;
    }

    if (sum.dealerContinues) {
      state.honba += 1;
    } else {
      state.honba = sum.type === 'draw' ? state.honba + 1 : 0;
      state.dealerSeat = (state.dealerSeat + 1) % 4;
      state.roundNumber += 1;
      if (state.roundNumber > 4) {
        state.roundNumber = 1;
        state.roundWind += 1;
      }
    }

    startRound();
  }

  function finishMatch() {
    if (state.matchOver) return;
    state.matchOver = true;
    state.phase = 'match_over';

    const ranked = state.players
      .slice()
      .sort(function (a, b) { return b.score - a.score; });

    const playerRank = ranked.findIndex(function (p) { return p.seat === 0; }) + 1;
    const finalScore = Math.max(0, state.players[0].score);
    const didWin = playerRank === 1;

    state.totalGames += 1;
    if (didWin) state.totalWins += 1;

    if (store) {
      store.setNumber('total_games', state.totalGames);
      store.setNumber('total_wins', state.totalWins);
      const updated = store.updateBestHigh('best_score', finalScore);
      if (updated && updated.best !== null) {
        state.bestScore = updated.best;
      }
    }

    if (sound) {
      if (didWin) playWinSound();
      else sound.playTone({ freq: 320, endFreq: 220, duration: 0.2, type: 'sine' });
    }

    track('game_over', {
      score: finalScore,
      rank: playerRank,
      result: didWin ? 'win' : 'lose',
      mode: state.mode
    });

    if (window.ScoreAPI && typeof window.ScoreAPI.recordAndNotify === 'function') {
      window.ScoreAPI.recordAndNotify({
        gameId: GAME_ID,
        score: finalScore,
        order: SCORE_ORDER,
        meta: {
          mode: state.mode,
          rank: playerRank,
          result: didWin ? 'win' : 'lose'
        }
      });
    }

    renderFinalModal(ranked, playerRank, finalScore, didWin);
  }

  function renderFinalModal(ranked, playerRank, finalScore, didWin) {
    if (!dom.gameoverModal) return;
    dom.gameoverTitle.textContent = didWin
      ? t('gameover_win')
      : t('gameover_lose', { rank: playerRank });
    dom.gameoverSubtitle.textContent = t('gameover_sub');

    dom.finalRankings.innerHTML = '';
    for (let i = 0; i < ranked.length; i++) {
      const p = ranked[i];
      const row = document.createElement('div');
      row.className = 'standing-row' + (p.seat === 0 ? ' is-player' : '');
      const left = document.createElement('span');
      left.textContent = '#' + (i + 1) + ' ' + getSeatDisplayName(p.seat);
      const right = document.createElement('strong');
      right.textContent = p.score + t('pts_unit');
      row.appendChild(left);
      row.appendChild(right);
      dom.finalRankings.appendChild(row);
    }

    dom.finalScoreValue.textContent = String(finalScore);
    dom.finalBestValue.textContent = String(state.bestScore);
    dom.finalWinsValue.textContent = String(state.totalWins);
    dom.finalGamesValue.textContent = String(state.totalGames);
    if (dom.bestValue) dom.bestValue.textContent = String(state.bestScore);

    dom.gameoverModal.classList.remove('hidden');
  }

  // =========================================================================
  // UI Rendering
  // =========================================================================
  function getRoundTitleText() {
    const w = isEn() ? WIND_CHARS_EN[state.roundWind] : WIND_CHARS_JA[state.roundWind];
    return isEn() ? w + '-' + state.roundNumber : w + state.roundNumber + '局';
  }

  function renderTurnBanner() {
    if (!dom.turnBanner) return;
    if (state.phase === 'player_discard') {
      dom.turnBanner.textContent = t('turn_player');
    } else if (state.phase === 'player_riichi_select') {
      dom.turnBanner.textContent = t('turn_riichi_select');
    } else if (state.phase === 'player_call') {
      dom.turnBanner.textContent = t('turn_call_prompt');
    } else if (state.phase === 'cpu_turn') {
      dom.turnBanner.textContent = t('turn_cpu', { name: getSeatDisplayName(state.turnSeat) });
    } else {
      dom.turnBanner.textContent = '';
    }
  }

  function renderAiPanel() {
    if (!dom.aiPanel) return;
    dom.aiPanel.classList.toggle('is-off', !state.aiEnabled);

    const p0 = state.players[0];
    if (p0) {
      const all = p0.hand.slice();
      if (p0.drawnTile) all.push(p0.drawnTile);
      const sh = calcShanten(handToCounts(all), p0.melds.length);
      const shText =
        sh <= -1 ? t('shanten_win') : sh === 0 ? t('shanten_tenpai') : t('shanten_n', { n: sh });
      if (dom.aiShantenPill) dom.aiShantenPill.textContent = shText;
      if (dom.shantenBadge) {
        dom.shantenBadge.textContent = shText;
        dom.shantenBadge.classList.toggle('is-tenpai', sh <= 0);
      }
    }

    dom.aiRecTile.innerHTML = '';
    dom.aiRecMetrics.innerHTML = '';
    dom.aiAltList.innerHTML = '';

    if (!state.aiEnabled) {
      dom.aiRecHeadline.textContent = t('ai_support_off');
      dom.aiRecReason.textContent = t('ai_off_msg');
      return;
    }

    if (!state.aiAdvice) {
      dom.aiRecHeadline.textContent = getRoundTitleText();
      dom.aiRecReason.textContent = t('ai_wait_msg');
      return;
    }

    if (state.aiAdvice.riichiLocked) {
      dom.aiRecHeadline.textContent = t('riichi_badge');
      dom.aiRecReason.textContent = t('ai_riichi_locked');
      return;
    }

    const best = state.aiAdvice.best;
    dom.aiRecTile.appendChild(createTileEl(best.tile, { className: 'tile-meld is-ai-rec', markDora: true }));
    dom.aiRecHeadline.textContent = t('ai_rec_cut', { tile: tileLabel(best.tile.type, best.tile.isRed) });
    dom.aiRecReason.textContent = state.aiAdvice.reason;

    const m1 = document.createElement('span');
    m1.className = 'ai-metric-chip is-good';
    m1.textContent = t('ai_metric_ukeire', { n: best.ukeire });
    dom.aiRecMetrics.appendChild(m1);

    const m2 = document.createElement('span');
    m2.className = 'ai-metric-chip is-warn';
    m2.textContent = t('ai_metric_ev', { pts: best.expectedPts });
    dom.aiRecMetrics.appendChild(m2);

    const m3 = document.createElement('span');
    m3.className = 'ai-metric-chip';
    m3.textContent =
      best.danger < 14
        ? t('ai_metric_safe_high')
        : best.danger < 28
          ? t('ai_metric_safe_mid')
          : t('ai_metric_safe_low');
    dom.aiRecMetrics.appendChild(m3);

    if (best.doraCount > 0) {
      const m4 = document.createElement('span');
      m4.className = 'ai-metric-chip is-warn';
      m4.textContent = t('ai_metric_dora', { n: best.doraCount });
      dom.aiRecMetrics.appendChild(m4);
    }

    // Runner-up alternatives
    const alts = state.aiAdvice.alternatives || [];
    for (let i = 0; i < alts.length; i++) {
      const alt = alts[i];
      const card = document.createElement('div');
      card.className = 'ai-alt-card';
      card.appendChild(createTileEl(alt.tile, { className: 'tile-dora', markDora: true }));
      const txt = document.createElement('span');
      txt.textContent =
        t('ai_alt_prefix') +
        ' ' +
        tileLabel(alt.tile.type, alt.tile.isRed) +
        ' (' +
        alt.ukeire +
        '/' +
        alt.expectedPts +
        ')';
      card.appendChild(txt);
      dom.aiAltList.appendChild(card);
    }
  }

  function renderAll() {
    if (window.I18N && typeof window.I18N.applyDom === 'function') {
      window.I18N.applyDom(DICT);
    }

    if (dom.bestValue) dom.bestValue.textContent = String(state.bestScore);
    if (dom.modeSelect) dom.modeSelect.value = state.mode;
    if (dom.speedSlider) dom.speedSlider.value = String(state.cpuSpeedMs);
    if (dom.speedValue) dom.speedValue.textContent = state.cpuSpeedMs + 'ms';
    if (dom.aiToggleBtn) {
      dom.aiToggleBtn.classList.toggle('is-on', state.aiEnabled);
      dom.aiToggleBtn.setAttribute('aria-pressed', state.aiEnabled ? 'true' : 'false');
    }
    if (dom.aiToggleLabel) {
      dom.aiToggleLabel.textContent = t(state.aiEnabled ? 'ai_support_on' : 'ai_support_off');
    }
    if (dom.noCallToggleBtn) {
      dom.noCallToggleBtn.classList.toggle('is-on', state.noCall);
      dom.noCallToggleBtn.setAttribute('aria-pressed', state.noCall ? 'true' : 'false');
    }
    if (dom.noCallToggleLabel) {
      dom.noCallToggleLabel.textContent = t(state.noCall ? 'no_call_on' : 'no_call_off');
    }

    // Center hub
    if (dom.roundLabel) dom.roundLabel.textContent = getRoundTitleText();
    if (dom.honbaLabel) dom.honbaLabel.textContent = state.honba + t('honba_suffix');
    if (dom.wallCount) dom.wallCount.textContent = String(state.wall.length);
    if (dom.kyotakuCount) dom.kyotakuCount.textContent = String(state.kyotaku);

    if (dom.doraIndicators) {
      dom.doraIndicators.innerHTML = '';
      for (let i = 0; i < 5; i++) {
        if (i < state.doraIndicators.length) {
          dom.doraIndicators.appendChild(
            createTileEl(state.doraIndicators[i], { className: 'tile-dora' })
          );
        } else {
          dom.doraIndicators.appendChild(
            createTileEl({ id: -1, type: 0, isRed: false }, { faceDown: true, className: 'tile-dora' })
          );
        }
      }
    }

    renderTurnBanner();

    const recTileType =
      state.aiEnabled && state.aiAdvice && state.aiAdvice.best ? state.aiAdvice.best.tile.type : -1;
    const recTileRed =
      state.aiEnabled && state.aiAdvice && state.aiAdvice.best ? state.aiAdvice.best.tile.isRed : false;
    let recMarked = false;

    const canPlayerDiscard =
      !state.isAnimating &&
      !state.roundOver &&
      (state.phase === 'player_discard' || state.phase === 'player_riichi_select') &&
      state.turnSeat === 0 &&
      !state.players[0].riichi;

    for (let s = 0; s < 4; s++) {
      const p = state.players[s];
      const ui = dom.seats[s];
      if (!p || !ui) continue;

      const windIdx = (s - state.dealerSeat + 4) % 4;
      ui.wind.textContent = isEn() ? WIND_CHARS_EN[windIdx] : WIND_CHARS_JA[windIdx];
      ui.wind.classList.toggle('is-dealer', s === state.dealerSeat);
      ui.name.textContent = getSeatDisplayName(s);
      ui.score.textContent = String(p.score);
      ui.riichi.textContent = t('riichi_badge');
      ui.riichi.classList.toggle('hidden', !p.riichi);
      ui.root.classList.toggle('is-active-turn', state.turnSeat === s && !state.roundOver);

      // Melds
      ui.melds.innerHTML = '';
      for (let m = 0; m < p.melds.length; m++) {
        const grp = document.createElement('div');
        grp.className = 'meld-group';
        const mt = p.melds[m];
        for (let k = 0; k < mt.tiles.length; k++) {
          const faceDown = mt.type === 'ankan' && (k === 0 || k === 3);
          grp.appendChild(
            createTileEl(mt.tiles[k], {
              faceDown: faceDown,
              className: 'tile-meld',
              markDora: !faceDown
            })
          );
        }
        ui.melds.appendChild(grp);
      }

      // River (Authentic 6 tiles per row, expanding outward in 3 rows from center hub)
      ui.river.innerHTML = '';
      const riverRows = [
        document.createElement('div'),
        document.createElement('div'),
        document.createElement('div')
      ];
      for (let rowIdx = 0; rowIdx < 3; rowIdx++) {
        riverRows[rowIdx].className = 'river-row';
        ui.river.appendChild(riverRows[rowIdx]);
      }
      for (let r = 0; r < p.river.length; r++) {
        const entry = p.river[r];
        const rowIdx = Math.min(2, Math.floor(r / 6));
        const isLast =
          state.lastDiscard &&
          state.lastDiscard.seat === s &&
          state.lastDiscard.riverIndex === r;
        const cls =
          'tile-river' +
          (entry.isRiichiTile ? ' is-riichi-tile' : '') +
          (isLast ? ' is-last-discard' : '');
        const tileEl = createTileEl(entry.tile, { className: cls, markDora: true });
        tileEl.dataset.riverIndex = String(r);
        riverRows[rowIdx].appendChild(tileEl);
      }

      // Hands
      if (s === 0) {
        ui.hand.innerHTML = '';
        for (let i = 0; i < p.hand.length; i++) {
          const tile = p.hand[i];
          const isRiichiCand =
            state.phase === 'player_riichi_select' && state.riichiCandidates.has(tile.id);
          const isAllowed =
            canPlayerDiscard &&
            (state.phase !== 'player_riichi_select' || isRiichiCand);
          let isRec = false;
          if (!recMarked && recTileType === tile.type && recTileRed === tile.isRed && isAllowed) {
            isRec = true;
            recMarked = true;
          }
          const cls =
            (isAllowed ? 'is-playable' : 'is-disabled') +
            (isRec ? ' is-ai-rec' : '') +
            (isRiichiCand ? ' is-riichi-cand' : '');
          const el = createTileEl(tile, { button: true, className: cls, markDora: true });
          if (isAllowed) {
            bindAction(
              el,
              function () {
                const declareR = state.phase === 'player_riichi_select';
                executeDiscard(0, tile.id, declareR, state.roundGen);
              },
              180
            );
          } else {
            el.disabled = true;
          }
          ui.hand.appendChild(el);
        }

        // Rightmost Separated Tsumo Slot (ツモ枠)
        if (dom.tsumoSlot) {
          dom.tsumoSlot.innerHTML = '';
          dom.tsumoSlot.classList.toggle('has-tile', Boolean(p.drawnTile));
          if (p.drawnTile) {
            const tile = p.drawnTile;
            const isRiichiCand =
              state.phase === 'player_riichi_select' && state.riichiCandidates.has(tile.id);
            const isAllowed =
              canPlayerDiscard &&
              (state.phase !== 'player_riichi_select' || isRiichiCand);
            let isRec = false;
            if (!recMarked && recTileType === tile.type && recTileRed === tile.isRed && isAllowed) {
              isRec = true;
              recMarked = true;
            }
            const cls =
              (isAllowed ? 'is-playable' : 'is-disabled') +
              (isRec ? ' is-ai-rec' : '') +
              (isRiichiCand ? ' is-riichi-cand' : '');
            const el = createTileEl(tile, { button: true, className: cls, markDora: true });
            if (isAllowed) {
              bindAction(
                el,
                function () {
                  const declareR = state.phase === 'player_riichi_select';
                  executeDiscard(0, tile.id, declareR, state.roundGen);
                },
                180
              );
            } else {
              el.disabled = true;
            }
            dom.tsumoSlot.appendChild(el);
          }
        }
      } else {
        // CPU closed hand: authentic rail alignment with separated drawn tile
        // Seat 1 (Right / Shimocha): drawn tile at top (player's right)
        // Seat 2 (Top / Toimen): drawn tile at left (player's right)
        // Seat 3 (Left / Kamicha): drawn tile at bottom (player's right)
        ui.hand.innerHTML = '';
        const hasDrawn = Boolean(p.drawnTile);
        const tsumoAtStart = s === 1 || s === 2;
        const tsumoCls =
          s === 1
            ? 'is-cpu-tsumo is-cpu-tsumo-right'
            : s === 2
              ? 'is-cpu-tsumo is-cpu-tsumo-top'
              : 'is-cpu-tsumo is-cpu-tsumo-left';

        if (hasDrawn && tsumoAtStart) {
          ui.hand.appendChild(
            createTileEl({ id: -1, type: 0, isRed: false }, { faceDown: true, className: tsumoCls })
          );
        }
        for (let i = 0; i < p.hand.length; i++) {
          ui.hand.appendChild(createTileEl({ id: -1, type: 0, isRed: false }, { faceDown: true }));
        }
        if (hasDrawn && !tsumoAtStart) {
          ui.hand.appendChild(
            createTileEl({ id: -1, type: 0, isRed: false }, { faceDown: true, className: tsumoCls })
          );
        }
      }
    }

    renderAiPanel();
    syncSpeedPresetButtons();
  }

  function syncSpeedPresetButtons() {
    dom.speedPresetBtns.forEach(function (btn) {
      const preset = btn.dataset.speedPreset;
      const targetMs = SPEED_PRESETS[preset];
      btn.classList.toggle('is-active', Math.abs(state.cpuSpeedMs - targetMs) <= 60);
    });
    dom.aiModeBtns.forEach(function (btn) {
      const active = btn.dataset.aiMode === state.aiMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setCpuSpeedMs(ms) {
    state.cpuSpeedMs = clampNumber(ms, 300, 2500);
    if (store) store.setNumber('cpu_speed_ms', state.cpuSpeedMs);
    if (dom.speedSlider) dom.speedSlider.value = String(state.cpuSpeedMs);
    if (dom.speedValue) dom.speedValue.textContent = state.cpuSpeedMs + 'ms';
    syncSpeedPresetButtons();
  }

  function setRulesOpen(open) {
    if (!dom.rulesPanel || !dom.rulesToggleBtn) return;
    dom.rulesPanel.classList.toggle('hidden', !open);
    dom.rulesToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) track('rules_opened', { mode: state.mode });
  }

  // =========================================================================
  // Initialization
  // =========================================================================
  function init() {
    if (window.GaTracker && typeof window.GaTracker.init === 'function') {
      window.GaTracker.init({ gameName: TRACK_GAME_NAME });
    }

    if (window.PAudioUI) {
      window.PAudioUI.bindPortalBackLinks(TRACK_GAME_NAME);
    }

    if (sound) {
      sound.bindToggleButton('#sound-toggle-btn');
    }

    if (window.I18N) {
      window.I18N.mountToggle('#lang-toggle-slot', { compact: true });
      window.I18N.onChange(function () {
        if (state.aiAdvice && state.aiAdvice.best) {
          state.aiAdvice.reason = buildAiReason(
            state.aiAdvice.best,
            state.aiAdvice.alternatives && state.aiAdvice.alternatives[0]
          );
        }
        renderAll();
        if (state.roundOver && state.lastRoundSummary && !state.matchOver) {
          showRoundModal();
        }
      }, false);
    }

    if (dom.modeSelect) {
      dom.modeSelect.value = state.mode;
      dom.modeSelect.addEventListener('change', function (ev) {
        state.mode = ev.target.value;
        if (store) store.setString('mode', state.mode);
        track('mode_change', { mode: state.mode });
        startNewMatch('mode_change');
      });
    }

    if (dom.speedSlider) {
      dom.speedSlider.value = String(state.cpuSpeedMs);
      dom.speedSlider.addEventListener('input', function (ev) {
        setCpuSpeedMs(ev.target.value);
      });
    }

    dom.speedPresetBtns.forEach(function (btn) {
      bindAction(
        btn,
        function () {
          const preset = btn.dataset.speedPreset;
          if (SPEED_PRESETS[preset]) {
            setCpuSpeedMs(SPEED_PRESETS[preset]);
            track('cpu_speed_preset', { preset: preset, ms: state.cpuSpeedMs });
          }
        },
        120
      );
    });

    bindAction(dom.noCallToggleBtn, function () {
      state.noCall = !state.noCall;
      if (store) store.setBoolean('no_call', state.noCall);
      track('no_call_toggle', { enabled: state.noCall });
      // If currently prompted for a non-Ron call, auto-pass immediately
      if (
        state.noCall &&
        state.phase === 'player_call' &&
        state.pendingCallOptions &&
        !state.pendingCallOptions.opts.ron
      ) {
        const nextSeat = (state.pendingCallOptions.discardSeat + 1) % 4;
        hideActionBars();
        state.pendingCallOptions = null;
        renderAll();
        beginTurnDraw(nextSeat, false, state.roundGen);
        return;
      }
      renderAll();
    });

    bindAction(dom.aiToggleBtn, function () {
      state.aiEnabled = !state.aiEnabled;
      if (store) store.setBoolean('ai_enabled', state.aiEnabled);
      track('ai_hint_toggle', { enabled: state.aiEnabled, mode: state.aiMode });
      renderAll();
    });

    dom.aiModeBtns.forEach(function (btn) {
      bindAction(
        btn,
        function () {
          const nextMode = btn.dataset.aiMode;
          if (!AI_PROFILES[nextMode] || nextMode === state.aiMode) return;
          state.aiMode = nextMode;
          if (store) store.setString('ai_mode', state.aiMode);
          track('ai_mode_change', { mode: state.aiMode });
          updatePlayerAiAdvice();
          renderAll();
        },
        120
      );
    });

    bindAction(dom.resetBtn, function () {
      startNewMatch('reset');
    });

    bindAction(dom.rulesToggleBtn, function () {
      const isHidden = dom.rulesPanel ? dom.rulesPanel.classList.contains('hidden') : true;
      setRulesOpen(isHidden);
    });

    bindAction(dom.rulesCloseBtn, function () {
      setRulesOpen(false);
    });

    bindAction(dom.nextRoundBtn, function () {
      advanceAfterRound();
    });

    bindAction(dom.modalReplayBtn, function () {
      startNewMatch('replay');
    });

    bindAction(dom.modalCloseBtn, function () {
      if (dom.gameoverModal) dom.gameoverModal.classList.add('hidden');
    });

    if (dom.landscapeLockBtn) {
      const canLock =
        typeof document.documentElement.requestFullscreen === 'function' ||
        (window.screen && window.screen.orientation && typeof window.screen.orientation.lock === 'function');
      if (!canLock) {
        dom.landscapeLockBtn.classList.add('hidden');
      } else {
        bindAction(dom.landscapeLockBtn, async function () {
          try {
            if (!document.fullscreenElement && typeof document.documentElement.requestFullscreen === 'function') {
              await document.documentElement.requestFullscreen();
            }
          } catch (_err) {
            // Fullscreen may be blocked on some browsers
          }
          try {
            if (window.screen && window.screen.orientation && typeof window.screen.orientation.lock === 'function') {
              await window.screen.orientation.lock('landscape');
            }
          } catch (_err) {
            // Orientation lock is not supported on all browsers (e.g. iOS Safari)
          }
        });
      }
    }

    // Clear any floating animation clones safely on resize
    window.addEventListener('resize', function () {
      if (dom.animLayer && !state.isAnimating) {
        dom.animLayer.innerHTML = '';
      }
    });

    startNewMatch('init');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
