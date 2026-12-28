(() => {
  'use strict';
  if (window.GaTracker && typeof window.GaTracker.init === 'function') {
    GaTracker.init({
      gameName: 'neon_chaos_breaker',
      configPath: '../config.ini',
      config: {
        send_page_view: true,
        page_title: 'NEON CHAOS BREAKER',
        page_path: '/front/nbk/index.html',
        app_name: 'NeonChaosBreaker_Paddle'
      },
      defaultParams: {
        game_name: 'neon_chaos_breaker',
        language: window.I18N ? window.I18N.getLang() : 'ja'
      }
    });
  }
})();

(() => {
  'use strict';

  // =========================================================================
  // 1. 多言語辞書（日本語 / English）＆ 5段階難易度データ
  // =========================================================================
  const NBK_DICT = {
    ja: {
      _pageTitle: 'NEON CHAOS BREAKER | フレキシブル王道パドル型インフレ・ブロック崩し',
      _metaDesc: '5段階難易度（障害物0%〜画面半分50%）×自動脳汁強化（OVERDRIVE）×賢いAUTO追尾AI搭載！画面幅いっぱいに広がる王道パドル型ネオン・ブロック崩し。',
      brandTitle: '⚡ NEON CHAOS BREAKER',
      diffBtnTop: '🎚 難易度',
      autoOff: '🤖 AUTO: OFF',
      autoOn: '🤖 AUTO: ON',
      autoStageOff: '🤖 AUTO追尾 OFF',
      autoStageOn: '🤖 AUTO追尾 ON',
      topRetry: '↻ リトライ',
      titleKicker: 'FLEXIBLE FULL-WIDTH OVERDRIVE',
      titleMain: 'NEON CHAOS BREAKER',
      titleSub: '画面幅いっぱいの王道パドル操作 × 5段階の消せない障害物 × クリア毎の自動脳汁強化＆AUTO追尾AI！',
      diffSelectLabel: '▼ 難易度を選択（5段階）',
      fp1Title: '🕹️ フル画面パドル＆AUTO',
      fp1Desc: 'マウス/キー/相対スライド＋いつでもAUTO追尾ON/OFF',
      fp2Title: '🔥 自動OVERDRIVE',
      fp2Desc: 'クリア毎に増殖・貫通火球・衝撃波・ツインレーザーを自動獲得',
      fp3Title: '🎯 残り5個ホーミング',
      fp3Desc: 'ラスト5個以下で微弱磁力誘導！取りこぼしストレスゼロ',
      fp4Title: '🧱 消せない鋼鉄障害物',
      fp4Desc: 'Lv.1は0%、Lv.5は画面の半分(50%)が超高難度障害物！',
      startBtn: '⚡ PLAY START',
      gameoverTitle: 'GAME OVER',
      newRecord: '🏆 NEW BEST SCORE!',
      resStage: '到達 STAGE',
      resCombo: 'MAX COMBO',
      resBest: 'BEST SCORE',
      retryBtn: '↻ 同じ難易度でもう一度',
      backTitleBtn: '🎚 難易度を変更する'
    },
    en: {
      _pageTitle: 'NEON CHAOS BREAKER | Full-Width Overdrive Paddle Brick Breaker',
      _metaDesc: '5 difficulty tiers (0% to 50% indestructible steel obstacles), automatic OVERDRIVE upgrades, smart AUTO-track AI & full-width responsive canvas!',
      brandTitle: '⚡ NEON CHAOS BREAKER',
      diffBtnTop: '🎚 Diff',
      autoOff: '🤖 AUTO: OFF',
      autoOn: '🤖 AUTO: ON',
      autoStageOff: '🤖 AUTO AI: OFF',
      autoStageOn: '🤖 AUTO AI: ON',
      topRetry: '↻ Retry',
      titleKicker: 'FLEXIBLE FULL-WIDTH OVERDRIVE',
      titleMain: 'NEON CHAOS BREAKER',
      titleSub: 'Full-width paddle arcade × 5 difficulty tiers (0%–50% indestructible obstacles) × Auto OVERDRIVE & Smart AUTO AI!',
      diffSelectLabel: '▼ Select Difficulty (5 Tiers)',
      fp1Title: '🕹️ Full-Width & AUTO AI',
      fp1Desc: 'Mouse / Keys / Relative touch slide + 1-tap AUTO AI toggle',
      fp2Title: '🔥 Auto OVERDRIVE',
      fp2Desc: 'Auto-gain Multiball, Blaze Pierce, Shockwaves & Twin Lasers on clear',
      fp3Title: '🎯 Finish Homing',
      fp3Desc: 'Last 5 bricks trigger magnetic homing — zero tedious cleanup!',
      fp4Title: '🧱 Indestructible Steel',
      fp4Desc: 'Lv.1 has 0% obstacles; Lv.5 fills half the screen (50%) with steel!',
      startBtn: '⚡ PLAY START',
      gameoverTitle: 'GAME OVER',
      newRecord: '🏆 NEW BEST SCORE!',
      resStage: 'STAGE REACHED',
      resCombo: 'MAX COMBO',
      resBest: 'BEST SCORE',
      retryBtn: '↻ Play Same Difficulty',
      backTitleBtn: '🎚 Change Difficulty'
    }
  };

  const DIFFICULTIES = [
    {
      level: 1,
      id: 'lv1_easy',
      nameJa: '入門', nameEn: 'EASY',
      targetPct: 0,
      scoreMult: 1.0,
      color: '#4ade80',
      descJa: '消せない障害物なし（0%）！爽快にインフレを楽しむ王道モード',
      descEn: 'Zero indestructible obstacles (0%)! Pure classic neon chaos.'
    },
    {
      level: 2,
      id: 'lv2_normal',
      nameJa: '標準', nameEn: 'NORMAL',
      targetPct: 8,
      scoreMult: 1.25,
      color: '#22d3ee',
      descJa: '消せない障害物 約8% — 左右に鋼鉄バンパーが出現（スコア×1.25）',
      descEn: '~8% indestructible steel bumpers flanking mid-field (Score ×1.25).'
    },
    {
      level: 3,
      id: 'lv3_hard',
      nameJa: '上級', nameEn: 'HARD',
      targetPct: 18,
      scoreMult: 1.6,
      color: '#fbbf24',
      descJa: '消せない障害物 約18% — 鋼鉄要塞が出現！反射角が鍵（×1.6）',
      descEn: '~18% steel fortress pillars & center baffle — angle shots count (×1.6).'
    },
    {
      level: 4,
      id: 'lv4_expert',
      nameJa: '極', nameEn: 'EXPERT',
      targetPct: 30,
      scoreMult: 2.2,
      color: '#f97316',
      descJa: '消せない障害物 約30% — 入り組んだ鋼鉄回廊を貫き抜けろ！（×2.2）',
      descEn: '~30% dense obsidian-steel corridors & shields (Score ×2.2).'
    },
    {
      level: 5,
      id: 'lv5_hell',
      nameJa: '地獄', nameEn: 'CHAOS',
      targetPct: 50,
      scoreMult: 3.0,
      color: '#f43f5e',
      descJa: '最大難度：画面の半分（約50%）が消せない障害物！超絶反射カオス（×3.0）',
      descEn: 'MAX: Half the screen (~50%) is indestructible steel! Extreme ricochet (×3.0).'
    }
  ];

  const OVERDRIVE_META = {
    multiball:  { icon: '🟢', nameJa: 'マルチボール増殖',     nameEn: 'Multiball Swarm' },
    shockwave:  { icon: '💥', nameJa: 'ネオン衝撃波',         nameEn: 'Neon Shockwave' },
    twinLaser:  { icon: '⚡', nameJa: 'パドル・ツインレーザー', nameEn: 'Paddle Twin Lasers' },
    blaze:      { icon: '🔥', nameJa: '貫通ブレイズ弾',       nameEn: 'Blaze Pierce' },
    splitGate:  { icon: '🔮', nameJa: '分裂ゲートフィールド',   nameEn: 'Split Gate Field' },
    wideMagnet: { icon: '🧲', nameJa: 'ワイド＆マグネット',    nameEn: 'Wide & Magnet Paddle' }
  };

  const isEn = () => Boolean(window.I18N && window.I18N.isEn());
  const L = (ja, en) => (isEn() ? en : ja);

  // =========================================================================
  // 2. 音割れしない Web Audio エンジン（DynamicsCompressorNode 経由＋30msスロットル）
  // =========================================================================
  class NeonAudio {
    constructor() {
      this.controller =
        window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
          ? window.PAudioUI.createSoundManager({ gameId: 'nbk' })
          : null;
      this.ctx = null;
      this.master = null;
      this.comp = null;
      this._fallbackMuted = false;
      this.lastHitAt = 0;
      this.lastClangAt = 0;
      this.lastLaserAt = 0;
      this.lastBreakAt = 0;
      this.lastSplitAt = 0;
      this.penta = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
    }

    get muted() {
      return this.controller ? this.controller.isMuted() : this._fallbackMuted;
    }

    set muted(val) {
      const next = Boolean(val);
      if (this.controller) this.controller.setMuted(next);
      else this._fallbackMuted = next;
    }

    unlock() {
      try {
        if (!this.ctx) {
          const activeCtx = this.controller
            ? this.controller.unlock(true)
            : (() => {
                const AC = window.AudioContext || window.webkitAudioContext;
                return AC ? new AC() : null;
              })();
          if (!activeCtx) return;
          this.ctx = activeCtx;
          this.comp = this.ctx.createDynamicsCompressor();
          this.comp.threshold.value = -14;
          this.comp.knee.value = 18;
          this.comp.ratio.value = 10;
          this.comp.attack.value = 0.003;
          this.comp.release.value = 0.12;

          this.master = this.ctx.createGain();
          this.master.gain.value = 0.65;
          this.master.connect(this.comp);
          this.comp.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch (_) {}
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _now() {
      return this.ctx ? this.ctx.currentTime : 0;
    }

    _tone(f0, f1, dur, type, vol, delay = 0) {
      if (this.muted || !this.ctx || !this.master) return;
      const t = this._now() + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, f0), t);
      if (f1 && f1 !== f0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    }

    _noise(dur, vol, cutoff = 1200, delay = 0) {
      if (this.muted || !this.ctx || !this.master) return;
      const t = this._now() + delay;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(cutoff, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      src.start(t);
    }

    hit(combo = 0, blaze = false) {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastHitAt < 0.030) return;
      this.lastHitAt = t;
      const idx = Math.min(this.penta.length - 1, Math.floor(combo / 3));
      const freq = this.penta[idx];
      this._tone(freq, freq * (blaze ? 1.25 : 1.05), 0.065, blaze ? 'sawtooth' : 'triangle', blaze ? 0.095 : 0.085);
    }

    // 消せない鋼鉄障害物の金属反響音（35msスロットル）
    clang() {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastClangAt < 0.035) return;
      this.lastClangAt = t;
      this._tone(190, 130, 0.055, 'square', 0.05);
      this._tone(780, 520, 0.045, 'triangle', 0.04);
    }

    paddleBounce() {
      this._tone(310, 440, 0.055, 'triangle', 0.09);
    }

    brickBreak() {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastBreakAt < 0.030) return;
      this.lastBreakAt = t;
      this._tone(420, 180, 0.07, 'square', 0.05);
    }

    bomb() {
      this._tone(145, 34, 0.42, 'sine', 0.28);
      this._noise(0.36, 0.22, 1050);
    }

    capsule() {
      [659.25, 880, 1318.5].forEach((f, i) => {
        this._tone(f, f * 1.03, 0.11, 'sine', 0.1, i * 0.04);
      });
    }

    laser() {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastLaserAt < 0.08) return;
      this.lastLaserAt = t;
      this._tone(1320, 560, 0.07, 'sawtooth', 0.038);
    }

    split() {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastSplitAt < 0.045) return;
      this.lastSplitAt = t;
      this._tone(920, 1760, 0.07, 'sine', 0.065);
    }

    overdrive() {
      this._tone(130, 55, 0.45, 'sine', 0.22);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this._tone(f, f * 1.04, 0.22, 'triangle', 0.095, i * 0.055);
      });
    }

    lifeLost() {
      this._tone(320, 95, 0.32, 'sawtooth', 0.14);
      this._noise(0.24, 0.14, 900);
    }

    gameOver() {
      [392, 349.23, 293.66, 220].forEach((f, i) => {
        this._tone(f, f * 0.9, 0.28, 'sawtooth', 0.09, i * 0.11);
      });
    }
  }

  const sfx = new NeonAudio();

  // =========================================================================
  // 3. 実行環境の画面幅・高さに自動適応するフレキシブル・ジオメトリ管理
  // =========================================================================
  const BALL_R = 6.2;
  const MINI_R = 4.8;
  const PADDLE_H = 14;
  const MAX_BALLS = 120;
  const FIXED_DT = 1 / 60;
  const SUBSTEPS = 4; // 4サブステップ物理（すり抜け完全防止）
  const STORAGE_KEY = 'nbk_paddle_flex_records_v2';

  const stageContainer = document.getElementById('stageContainer');
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const titleOverlay = document.getElementById('titleOverlay');
  const gameoverOverlay = document.getElementById('gameoverOverlay');
  const btnAutoTop = document.getElementById('btnAutoTop');
  const btnAutoStage = document.getElementById('btnAutoStage');
  const btnSound = document.getElementById('btnSound');

  // 動的ビューポート定数（リサイズ時に自動再計算）
  let W = 900;
  let H = 680;
  let WALL_L = 10;
  let WALL_R = W - 10;
  let PLAY_W = WALL_R - WALL_L;
  let WALL_T = 58;
  let PADDLE_Y = H - 48;

  const nbkStore = window.PStorage ? window.PStorage.namespace('nbk') : null;

  function loadRecords() {
    const fallback = { overall: { bestScore: 0, maxStage: 0, maxCombo: 0 }, byDiff: {} };
    if (nbkStore) {
      const p = nbkStore.getJSON('records', null, { legacyKeys: [STORAGE_KEY] });
      if (p && typeof p === 'object') {
        return {
          overall: p.overall || fallback.overall,
          byDiff: p.byDiff || {}
        };
      }
      return fallback;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          return {
            overall: p.overall || fallback.overall,
            byDiff: p.byDiff || {}
          };
        }
      }
    } catch (_) {}
    return fallback;
  }

  function saveRecords(rec) {
    if (nbkStore) {
      nbkStore.setJSON('records', rec);
      return;
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rec)); } catch (_) {}
  }

  let records = loadRecords();

  function getDiffRecord(diffId) {
    return records.byDiff[diffId] || { bestScore: 0, maxStage: 0, maxCombo: 0 };
  }

  function trackGA(ev, params = {}) {
    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track(ev, Object.assign({
        game_name: 'neon_chaos_breaker',
        language: window.I18N ? window.I18N.getLang() : 'ja'
      }, params));
    }
  }

  // =========================================================================
  // 4. ゲームステート管理
  // =========================================================================
  let nextId = 1;

  const state = {
    screen: 'TITLE', // 'TITLE' | 'PLAYING' | 'GAMEOVER'
    difficultyIdx: 0, // 0..4 (Lv.1..Lv.5)
    obstaclePct: 0,
    time: 0,
    stage: 1,
    score: 0,
    lives: 4,
    combo: 0,
    maxCombo: 0,
    comboGlow: 0,
    hitstopTimer: 0,
    screenShake: 0,
    autoPilot: false,
    autoUsedThisRun: false,
    autoBounceParity: 1,
    autoLaunchDelay: 0,
    lastAutoTarget: null,    // 前回AUTOで打ち返した着弾座標 { x, y }
    lastAutoAngle: null,     // 前回AUTOの打ち返し角度
    lastAutoRel: null,       // 前回AUTOのパドル相対位置
    recentAutoTargets: [],   // 直近数回の打ち返し座標履歴（多重ループも防止）
    autoPlan: null,          // 現在の最優先落下球に対する狙いプラン
    laserCooldown: 0,
    overdriveBanner: null,
    paddle: {
      x: W / 2,
      y: PADDLE_Y,
      w: 120,
      h: PADDLE_H,
      flash: 0
    },
    upgrades: {
      multiball: 0,
      shockwave: 0,
      twinLaser: 0,
      blaze: 0,
      splitGate: 0,
      wideMagnet: 0
    },
    bricks: [],
    obstacles: [], // 消せない鋼鉄障害物
    balls: [],
    capsules: [],
    lasers: [],
    gates: [],
    particles: [],
    shockwaves: [],
    floatTexts: [],
    input: {
      keys: {},
      pointerActive: false,
      pointerId: null,
      pointerType: 'mouse',
      lastClientX: 0
    }
  };

  function currentDiff() {
    return DIFFICULTIES[state.difficultyIdx] || DIFFICULTIES[0];
  }

  function computePaddleWidth() {
    const base = Math.max(104, Math.min(240, PLAY_W * 0.19));
    const bonus = state.upgrades.wideMagnet * Math.max(22, PLAY_W * 0.034);
    return Math.min(PLAY_W * 0.44, base + bonus);
  }

  function getBaseBallSpeed() {
    const diagFactor = Math.hypot(W, H) * 0.36;
    const base = Math.max(350, Math.min(480, diagFactor));
    const diffBonus = state.difficultyIdx * 10;
    return Math.min(580, base + (state.stage - 1) * 12 + diffBonus);
  }

  function resizeStage() {
    const rect = stageContainer.getBoundingClientRect();
    const newW = Math.max(320, Math.round(rect.width || window.innerWidth || 900));
    const newH = Math.max(440, Math.round(rect.height || (window.innerHeight - 60) || 680));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const prevW = W;
    const prevH = H;
    const prevPlayW = PLAY_W;
    const prevArenaH = Math.max(100, PADDLE_Y - WALL_T);

    W = newW;
    H = newH;
    WALL_L = 10;
    WALL_R = W - 10;
    PLAY_W = WALL_R - WALL_L;
    WALL_T = 58;
    PADDLE_Y = H - 48;

    const targetW = Math.round(W * dpr);
    const targetH = Math.round(H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // プレイ中リサイズ時：盤面・障害物・ボール・パドルを新サイズへ滑らかに比例追従
    if (prevW > 0 && prevH > 0 && (Math.abs(newW - prevW) > 2 || Math.abs(newH - prevH) > 2)) {
      const sx = PLAY_W / Math.max(1, prevPlayW);
      const newArenaH = Math.max(100, PADDLE_Y - WALL_T);
      const sy = newArenaH / prevArenaH;

      const scaleRectObj = (obj) => {
        obj.x = WALL_L + (obj.x - 10) * sx;
        obj.y = WALL_T + (obj.y - WALL_T) * sy;
        obj.w *= sx;
        obj.h *= sy;
        if (obj.shape === 'circle') {
          obj.cx = obj.x + obj.w * 0.5;
          obj.cy = obj.y + obj.h * 0.5;
          obj.r = Math.min(obj.w, obj.h) * 0.44;
        }
      };
      state.bricks.forEach(scaleRectObj);
      state.obstacles.forEach(scaleRectObj);
      state.gates.forEach(g => {
        g.baseX = WALL_L + (g.baseX - 10) * sx;
        g.x = WALL_L + (g.x - 10) * sx;
        g.y = WALL_T + (g.y - WALL_T) * sy;
      });
      state.balls.forEach(b => {
        b.x = Math.max(WALL_L + b.r, Math.min(WALL_R - b.r, WALL_L + (b.x - 10) * sx));
        b.y = Math.max(WALL_T + b.r, Math.min(PADDLE_Y - b.r, WALL_T + (b.y - WALL_T) * sy));
      });
      state.capsules.forEach(cap => {
        cap.x = Math.max(WALL_L + 16, Math.min(WALL_R - 16, WALL_L + (cap.x - 10) * sx));
        cap.y = WALL_T + (cap.y - WALL_T) * sy;
      });
      state.paddle.x = WALL_L + (state.paddle.x - 10) * sx;
    }

    state.paddle.y = PADDLE_Y;
    state.paddle.w = computePaddleWidth();
    const halfW = state.paddle.w * 0.5;
    state.paddle.x = Math.max(WALL_L + halfW, Math.min(WALL_R - halfW, state.paddle.x));
  }

  resizeStage();
  window.addEventListener('resize', resizeStage);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', resizeStage);
  }

  // =========================================================================
  // 5. エフェクト＆ボール生成ヘルパー
  // =========================================================================
  function addParticle(x, y, vx, vy, color, size, life) {
    if (state.particles.length > 360) return;
    state.particles.push({ x, y, vx, vy, color, size, life, maxLife: life });
  }

  function addBurst(x, y, color, count = 10, spMin = 50, spMax = 210, size = 3.2) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = spMin + Math.random() * (spMax - spMin);
      addParticle(x, y, Math.cos(a) * sp, Math.sin(a) * sp, color, size * (0.65 + Math.random() * 0.6), 0.24 + Math.random() * 0.26);
    }
  }

  function addShockwave(x, y, maxR, color, lineW = 4.5) {
    if (state.shockwaves.length > 40) return;
    state.shockwaves.push({ x, y, r: 8, maxR, color, lineW, life: 0.26, maxLife: 0.26 });
  }

  function addFloatText(x, y, text, color = '#fde047', size = 13) {
    if (state.floatTexts.length > 30) state.floatTexts.shift();
    state.floatTexts.push({ x, y, text, color, size, life: 0.72, maxLife: 0.72, vy: -42 });
  }

  function createBall(x, y, vx, vy, opts = {}) {
    const spd = opts.speed || getBaseBallSpeed();
    const len = Math.hypot(vx, vy) || 1;
    return {
      id: nextId++,
      x, y,
      vx: (vx / len) * spd,
      vy: (vy / len) * spd,
      speed: spd,
      r: opts.mini ? MINI_R : BALL_R,
      mini: Boolean(opts.mini),
      docked: Boolean(opts.docked),
      blazeTimer: opts.blazeTimer || 0,
      trail: [],
      gateCooldown: opts.gateCooldown || 0
    };
  }

  function spawnDockedBall() {
    state.balls = [
      createBall(state.paddle.x, PADDLE_Y - PADDLE_H * 0.5 - BALL_R - 1, 0.35, -1, { docked: true })
    ];
    state.autoLaunchDelay = 0.35;
  }

  function multiplyActiveBalls(factor = 3, maxAdd = 45) {
    const current = state.balls.filter(b => !b.docked);
    const source = current.length > 0 ? current : state.balls;
    if (source.length === 0) return;

    let added = 0;
    const copiesPerBall = Math.max(1, factor - 1);
    for (let i = 0; i < source.length && state.balls.length < MAX_BALLS && added < maxAdd; i++) {
      const src = source[i];
      src.docked = false;
      const baseA = Math.atan2(src.vy, src.vx);
      for (let k = 0; k < copiesPerBall && state.balls.length < MAX_BALLS && added < maxAdd; k++) {
        const offset = (k % 2 === 0 ? 1 : -1) * (0.24 + k * 0.11);
        const ang = baseA + offset;
        let vx = Math.cos(ang);
        let vy = Math.sin(ang);
        if (Math.abs(vy) < 0.28) vy = vy < 0 ? -0.35 : 0.35;
        const isBlaze = state.upgrades.blaze > 0 && Math.random() < Math.min(0.55, state.upgrades.blaze * 0.18);
        state.balls.push(createBall(src.x, src.y, vx, vy, {
          speed: src.speed,
          blazeTimer: isBlaze ? 2.4 : 0
        }));
        added++;
      }
    }
    if (added > 0) {
      addBurst(state.paddle.x, state.paddle.y - 14, '#4ade80', 16, 60, 220, 3.6);
    }
  }

  // =========================================================================
  // 6. 5段階難易度のランダム形状「消せない障害物」プロシージャル生成
  //    ・L字 / T字 / Z字 / 十字 / U字アーチ / 階段 / 円形ピンボールバンパー / 八角柱
  //    ・BFS連結チェックにより「密閉空間ゼロ・全ブロック到達可能」を数学的に保証
  //    ・Lv.1=0% ～ Lv.5=画面の半分(50%)を毎ステージ異なるランダム形状で構築
  // =========================================================================
  function rectsOverlap(a, b, pad = 0) {
    return !(
      a.x + a.w + pad <= b.x ||
      b.x + b.w + pad <= a.x ||
      a.y + a.h + pad <= b.y ||
      b.y + b.h + pad <= a.y
    );
  }

  const POLY_SHAPES = [
    [[0, 0], [0, 1], [0, 2], [1, 2]],         // L字
    [[0, 0], [1, 0], [2, 0], [1, 1]],         // T字
    [[0, 0], [1, 0], [1, 1], [2, 1]],         // Z字
    [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], // 十字(+)
    [[0, 0], [0, 1], [1, 1], [2, 1], [2, 0]], // U字アーチ
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]], // 斜め階段
    [[0, 0], [1, 0], [0, 1], [1, 1]],         // 2×2要塞塊
    [[0, 0], [1, 0], [2, 0]],                 // 3連バー
    [[0, 0], [1, 0]],                         // 2連ドミノ
    [[0, 0]]                                  // 単独島（円形バンパー／八角柱）
  ];

  function transformPoly(coords, rotCount, flipX) {
    let pts = coords.map(([x, y]) => [flipX ? -x : x, y]);
    for (let r = 0; r < rotCount; r++) {
      pts = pts.map(([x, y]) => [-y, x]);
    }
    let minX = Infinity;
    let minY = Infinity;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
    }
    return pts.map(([x, y]) => [x - minX, y - minY]);
  }

  function buildObstaclesForDifficulty(diffIdx, stageNum) {
    const obs = [];
    const arenaT = WALL_T;
    const paddleMargin = Math.min(120, Math.max(76, (PADDLE_Y - arenaT) * 0.2));
    const arenaB = PADDLE_Y - paddleMargin;
    const arenaH = Math.max(200, arenaB - arenaT);
    const arenaArea = PLAY_W * arenaH;

    if (diffIdx === 0) {
      state.obstaclePct = 0;
      return obs;
    }

    const targetPct = DIFFICULTIES[diffIdx].targetPct;
    // 各セルが >=44px 以上になる解像度（1マス幅の通路でもボールが確実に通過可能）
    const gCols = Math.max(8, Math.min(16, Math.floor(PLAY_W / 54)));
    const gRows = Math.max(8, Math.min(10, Math.floor(arenaH / 54)));
    const cellW = PLAY_W / gCols;
    const cellH = arenaH / gRows;
    const totalCells = gCols * gRows;
    const targetCells = Math.max(1, Math.round(totalCells * (targetPct / 100)));

    const grid = Array.from({ length: gRows }, () => Array(gCols).fill(0));
    let filledCount = 0;

    // 最下段（パドル側入口）から全空きマスが4方向連結かを高速BFS検証
    const isValidConnected = () => {
      const minBottomOpen = Math.max(3, Math.ceil(gCols * 0.45));
      const queue = [];
      const visited = Array.from({ length: gRows }, () => Array(gCols).fill(false));
      let bottomOpen = 0;
      for (let c = 0; c < gCols; c++) {
        if (grid[gRows - 1][c] === 0) {
          bottomOpen++;
          visited[gRows - 1][c] = true;
          queue.push([gRows - 1, c]);
        }
      }
      if (bottomOpen < minBottomOpen) return false;

      let totalEmpty = 0;
      for (let r = 0; r < gRows; r++) {
        for (let c = 0; c < gCols; c++) {
          if (grid[r][c] === 0) totalEmpty++;
        }
      }

      let head = 0;
      let seen = queue.length;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      while (head < queue.length) {
        const [cr, cc] = queue[head++];
        for (let d = 0; d < 4; d++) {
          const nr = cr + dirs[d][0];
          const nc = cc + dirs[d][1];
          if (nr >= 0 && nr < gRows && nc >= 0 && nc < gCols && !visited[nr][nc] && grid[nr][nc] === 0) {
            visited[nr][nc] = true;
            seen++;
            queue.push([nr, nc]);
          }
        }
      }
      return seen === totalEmpty;
    };

    const tryStampCells = (cellList, markVal = 1) => {
      const toAdd = [];
      const seenKey = {};
      for (const [r, c] of cellList) {
        if (r < 0 || r >= gRows || c < 0 || c >= gCols) return false;
        if (grid[r][c] !== 0) return false;
        const key = r * 100 + c;
        if (seenKey[key]) continue;
        seenKey[key] = true;
        toAdd.push([r, c]);
      }
      if (toAdd.length === 0) return false;
      if (filledCount + toAdd.length > targetCells) return false;

      for (const [r, c] of toAdd) grid[r][c] = markVal;
      if (isValidConnected()) {
        filledCount += toAdd.length;
        return true;
      }
      for (const [r, c] of toAdd) grid[r][c] = 0;
      return false;
    };

    // ステージごとにランダムな設計スタイルを抽選（非対称カオス / 左右対称要塞 / ピンボール混在）
    const mirrorMode = Math.random() < 0.35;
    const bumperGoal = diffIdx <= 3
      ? Math.min(Math.floor(targetCells * 0.3), 2 + Math.floor(Math.random() * 4))
      : Math.min(4, 1 + Math.floor(Math.random() * 3));

    // フェーズ0：独立した円形ピンボールバンパー（mark=2）をランダムに点在配置
    let bumpersPlaced = 0;
    for (let t = 0; t < 60 && bumpersPlaced < bumperGoal && filledCount < targetCells; t++) {
      const br = 1 + Math.floor(Math.random() * Math.max(1, gRows - 2));
      const bc = Math.floor(Math.random() * gCols);
      // 他のバンパーと隣接しすぎない位置に配置
      const nearBumper =
        (br > 0 && grid[br - 1][bc] === 2) ||
        (br < gRows - 1 && grid[br + 1][bc] === 2) ||
        (bc > 0 && grid[br][bc - 1] === 2) ||
        (bc < gCols - 1 && grid[br][bc + 1] === 2);
      if (nearBumper) continue;
      if (tryStampCells([[br, bc]], 2)) {
        bumpersPlaced++;
      }
    }

    // フェーズ1：ランダムなポリオミノ形状（L / T / Z / 十字 / U字 / 階段 / 塊）をスタンプ！
    let attempts = 0;
    const maxAttempts = 420;
    while (filledCount < targetCells && attempts < maxAttempts) {
      attempts++;
      const rem = targetCells - filledCount;
      const fitIndices = [];
      for (let si = 0; si < POLY_SHAPES.length; si++) {
        const needed = POLY_SHAPES[si].length * (mirrorMode ? 2 : 1);
        if (needed <= rem || (!mirrorMode && POLY_SHAPES[si].length <= rem)) {
          fitIndices.push(si);
        }
      }
      const shapeIdx = fitIndices.length > 0
        ? fitIndices[Math.floor(Math.random() * fitIndices.length)]
        : POLY_SHAPES.length - 1;

      const poly = transformPoly(
        POLY_SHAPES[shapeIdx],
        Math.floor(Math.random() * 4),
        Math.random() < 0.5
      );
      const baseR = Math.floor(Math.random() * gRows);
      const baseC = Math.floor(Math.random() * gCols);

      const cells = poly.map(([dx, dy]) => [baseR + dy, baseC + dx]);
      if (mirrorMode) {
        const mirrored = cells.concat(cells.map(([r, c]) => [r, gCols - 1 - c]));
        if (!tryStampCells(mirrored, 1)) {
          tryStampCells(cells, 1);
        }
      } else {
        tryStampCells(cells, 1);
      }
    }

    // フェーズ2：目標割合にわずかに届かない場合、既存障害物の隣接セル優先で自然に肉付けし厳密達成
    if (filledCount < targetCells) {
      const allCoords = [];
      for (let r = 0; r < gRows; r++) {
        for (let c = 0; c < gCols; c++) {
          if (grid[r][c] === 0) allCoords.push([r, c]);
        }
      }
      for (let i = allCoords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = allCoords[i]; allCoords[i] = allCoords[j]; allCoords[j] = tmp;
      }
      if (diffIdx >= 4) {
        allCoords.sort((a, b) => {
          const adj = ([r, c]) =>
            (r > 0 && grid[r - 1][c] === 1 ? 1 : 0) +
            (r < gRows - 1 && grid[r + 1][c] === 1 ? 1 : 0) +
            (c > 0 && grid[r][c - 1] === 1 ? 1 : 0) +
            (c < gCols - 1 && grid[r][c + 1] === 1 ? 1 : 0);
          return adj(b) - adj(a);
        });
      }
      for (const [r, c] of allCoords) {
        if (filledCount >= targetCells) break;
        tryStampCells([[r, c]], 1);
      }
    }

    // フェーズ3：グリッドから障害物オブジェクトを構築（mark=2は円形バンパー、mark=1は溶接ポリオミノ/八角柱）
    let obsArea = 0;
    for (let r = 0; r < gRows; r++) {
      for (let c = 0; c < gCols; c++) {
        const val = grid[r][c];
        if (val === 0) continue;

        const x = WALL_L + c * cellW;
        const y = arenaT + r * cellH;
        const w = cellW;
        const h = cellH;

        if (val === 2) {
          const rad = Math.min(w, h) * 0.45;
          obs.push({
            id: nextId++,
            shape: 'circle',
            x, y, w, h,
            cx: x + w * 0.5,
            cy: y + h * 0.5,
            r: rad,
            hitFlash: 0
          });
          obsArea += Math.PI * rad * rad;
          continue;
        }

        const nTop = r > 0 && grid[r - 1][c] === 1;
        const nBot = r < gRows - 1 && grid[r + 1][c] === 1;
        const nLeft = c > 0 && grid[r][c - 1] === 1;
        const nRight = c < gCols - 1 && grid[r][c + 1] === 1;
        const isolated = !nTop && !nBot && !nLeft && !nRight;

        if (isolated) {
          obs.push({
            id: nextId++,
            shape: 'octagon',
            x: x + 1, y: y + 1, w: w - 2, h: h - 2,
            hitFlash: 0
          });
          obsArea += (w - 2) * (h - 2) * 0.92;
        } else {
          obs.push({
            id: nextId++,
            shape: 'welded',
            x, y, w, h,
            neighbors: { top: nTop, right: nRight, bottom: nBot, left: nLeft },
            hitFlash: 0
          });
          obsArea += w * h;
        }
      }
    }

    state.obstaclePct = arenaArea > 0 ? Math.round((obsArea / arenaArea) * 100) : 0;
    return obs;
  }

  // =========================================================================
  // 7. ステージ生成（画面幅に連動する可変列数＋障害物を避けた100%攻略可能配置）
  // =========================================================================
  function getBrickHueColor(brick) {
    if (brick.kind === 'bomb') return { outer: '#ff1e42', border: '#ff5c77', fill: 'rgba(60, 10, 24, 0.92)', core: '#ffe4e6' };
    if (brick.kind === 'multi') return { outer: '#22c55e', border: '#4ade80', fill: 'rgba(10, 42, 26, 0.92)', core: '#dcfce7' };
    if (brick.kind === 'armor') {
      if (brick.hp >= 4) return { outer: '#fbbf24', border: '#fde047', fill: 'rgba(54, 34, 8, 0.92)', core: '#fef9c3' };
      if (brick.hp === 3) return { outer: '#d946ef', border: '#e879f9', fill: 'rgba(46, 12, 58, 0.92)', core: '#fae8ff' };
      if (brick.hp === 2) return { outer: '#f97316', border: '#fb923c', fill: 'rgba(56, 22, 8, 0.92)', core: '#ffedd5' };
      return { outer: '#22d3ee', border: '#67e8f9', fill: 'rgba(10, 32, 54, 0.92)', core: '#ecfeff' };
    }
    const rowPalette = [
      { outer: '#f43f5e', border: '#fb7185', fill: 'rgba(42, 12, 30, 0.88)', core: '#ffe4e6' },
      { outer: '#f97316', border: '#fbbf24', fill: 'rgba(44, 24, 10, 0.88)', core: '#fef3c7' },
      { outer: '#22d3ee', border: '#38bdf8', fill: 'rgba(10, 28, 48, 0.88)', core: '#e0f2fe' },
      { outer: '#4ade80', border: '#86efac', fill: 'rgba(10, 36, 24, 0.88)', core: '#dcfce7' },
      { outer: '#a855f7', border: '#c084fc', fill: 'rgba(30, 14, 52, 0.88)', core: '#f3e8ff' }
    ];
    return rowPalette[brick.row % rowPalette.length];
  }

  function buildStage(stageNum) {
    resizeStage();
    state.bricks = [];
    state.obstacles = buildObstaclesForDifficulty(state.difficultyIdx, stageNum);
    state.capsules = [];
    state.lasers = [];
    state.gates = [];
    state.combo = 0;
    state.lastAutoTarget = null;
    state.lastAutoAngle = null;
    state.lastAutoRel = null;
    state.recentAutoTargets = [];
    state.autoPlan = null;

    // 画面幅に応じたフレキシブル列数＆行数
    const cols = Math.max(7, Math.min(22, Math.floor(PLAY_W / 54)));
    const arenaH = Math.max(220, PADDLE_Y - 34 - WALL_T);
    const cellW = PLAY_W / cols;
    const cellH = Math.max(20, Math.min(28, Math.floor((arenaH * 0.56) / 8)));
    const pad = 2.5;
    // 難易度が高い時は障害物回廊の奥〜中段まで広めに配置して爽快な破壊対象をしっかり確保
    const maxRowCoverage = state.difficultyIdx >= 3 ? 0.88 : 0.58;
    const rows = Math.max(6, Math.min(14, Math.floor((arenaH * maxRowCoverage) / cellH)));
    const startY = WALL_T + (state.difficultyIdx >= 4 ? 10 : 34);
    const pattern = (stageNum - 1) % 5;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // 高難度時は障害物で既に多くが埋まるため、空きスペースを活かして配置
        if (state.difficultyIdx <= 1) {
          const centerC = (cols - 1) * 0.5;
          let place = true;
          if (pattern === 1) {
            place = (Math.abs(c - centerC) / (cols * 0.5) + Math.abs(r - rows * 0.45) / (rows * 0.55)) <= 1.25;
          } else if (pattern === 2) {
            place = !(Math.abs(c - centerC) < 0.8 && r >= 1 && r <= rows - 2);
          } else if (pattern === 3) {
            place = ((r + c) % 2 === 0) || r === 0 || r === rows - 1;
          } else if (pattern === 4) {
            place = Math.abs(c - centerC) <= (cols * 0.5) * (1 - r * 0.08);
          }
          if (!place) continue;
        }

        const cand = {
          x: WALL_L + c * cellW + pad,
          y: startY + r * cellH + pad,
          w: cellW - pad * 2,
          h: cellH - pad * 2
        };

        // 消せない障害物と重なるマスは除外（必ずクリアランスを確保）
        let blocked = false;
        for (let oi = 0; oi < state.obstacles.length; oi++) {
          if (rectsOverlap(cand, state.obstacles[oi], 4)) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        if (cand.y + cand.h > PADDLE_Y - 84) continue;

        let kind = 'normal';
        let hp = 1;
        const roll = Math.random();
        const bombRate = stageNum <= 2 ? 0.12 : 0.105;
        const multiRate = stageNum <= 2 ? 0.13 : 0.115;
        if (roll < bombRate) {
          kind = 'bomb';
        } else if (roll < bombRate + multiRate) {
          kind = 'multi';
        } else {
          const armorMaxRow = stageNum === 1 ? 0 : 1 + Math.floor(stageNum / 3);
          const armorChance = stageNum === 1 ? 0.14 : Math.min(0.58, 0.16 + stageNum * 0.06);
          if (r <= armorMaxRow && Math.random() < armorChance) {
            kind = 'armor';
            hp = stageNum === 1 ? 2 : Math.min(4, 2 + Math.floor((stageNum + (r === 0 ? 1 : 0)) / 2));
          }
        }

        state.bricks.push({
          id: nextId++,
          col: c,
          row: r,
          x: cand.x,
          y: cand.y,
          w: cand.w,
          h: cand.h,
          hp,
          maxHp: hp,
          kind,
          hitFlash: 0
        });
      }
    }

    // 分裂ゲートフィールド（強化解放済みなら障害物と重ならない空き回廊に配置）
    const gateCount = Math.min(3, state.upgrades.splitGate);
    if (gateCount > 0) {
      const gateY = WALL_T + arenaH * 0.56;
      for (let i = 0; i < gateCount; i++) {
        const candidatesX = [
          WALL_L + PLAY_W * ((i + 1) / (gateCount + 1)),
          WALL_L + PLAY_W * 0.29,
          WALL_L + PLAY_W * 0.71,
          WALL_L + PLAY_W * 0.5
        ];
        let gx = candidatesX[0];
        for (const cx of candidatesX) {
          const box = { x: cx - 22, y: gateY - 22, w: 44, h: 44 };
          if (!state.obstacles.some(o => rectsOverlap(box, o, 4))) {
            gx = cx;
            break;
          }
        }
        state.gates.push({
          id: nextId++,
          x: gx,
          y: gateY,
          r: 20,
          baseX: gx,
          amp: state.difficultyIdx >= 3 ? 10 : 26,
          phase: i * 2.1
        });
      }
    }

    // パドル幅反映
    state.paddle.w = computePaddleWidth();
    state.paddle.y = PADDLE_Y;
    state.paddle.x = Math.max(WALL_L + state.paddle.w * 0.5, Math.min(WALL_R - state.paddle.w * 0.5, state.paddle.x));

    // ステージ開始ボール配置
    spawnDockedBall();
    if (state.upgrades.multiball > 0) {
      const launchCount = Math.min(1 + state.upgrades.multiball * 2, 12);
      state.balls = [];
      for (let i = 0; i < launchCount; i++) {
        const spread = (i - (launchCount - 1) / 2) * 0.14;
        const isBlaze = state.upgrades.blaze > 0 && i % 2 === 0;
        state.balls.push(createBall(
          state.paddle.x,
          PADDLE_Y - PADDLE_H * 0.5 - BALL_R - 2,
          Math.sin(spread),
          -Math.cos(spread),
          { blazeTimer: isBlaze ? 3.0 : 0 }
        ));
      }
    }
    syncHUD();
  }

  // =========================================================================
  // 8. クリア時の自動・脳汁強化（OVERDRIVE UPGRADE）
  // =========================================================================
  function applyAutoOverdriveUpgrade(clearedStage) {
    const order = [
      {
        keys: ['multiball'],
        hJa: 'OVERDRIVE! >> ボール増殖 ×2 解放！',
        hEn: 'OVERDRIVE! >> MULTIBALL SWARM ×2!',
        sJa: '次ステージから開幕マルチボール＋分裂強化！',
        sEn: 'Starts every stage with multi-ball swarms!'
      },
      {
        keys: ['shockwave'],
        hJa: 'OVERDRIVE! >> ネオン衝撃波（連鎖爆発）！',
        hEn: 'OVERDRIVE! >> NEON SHOCKWAVE BLAST!',
        sJa: 'ブロック破壊時に周囲8マスへ連鎖衝撃波ダメージ！',
        sEn: 'Brick breaks trigger 8-neighbor AoE shockwaves!'
      },
      {
        keys: ['twinLaser'],
        hJa: 'OVERDRIVE! >> パドル・ツインレーザー搭載！',
        hEn: 'OVERDRIVE! >> PADDLE TWIN LASERS!',
        sJa: 'パドル両端から自動でネオンレーザーを連射！',
        sEn: 'Paddle tips auto-fire dual piercing lasers upward!'
      },
      {
        keys: ['blaze'],
        hJa: 'OVERDRIVE! >> 貫通ブレイズ火球化！',
        hEn: 'OVERDRIVE! >> BLAZE PIERCE FIREBALLS!',
        sJa: '破壊可能ブロックを一直線に貫通溶解！（障害物は反射）',
        sEn: 'Balls ignite and melt straight through bricks (bounces off steel)!'
      },
      {
        keys: ['splitGate'],
        hJa: 'OVERDRIVE! >> 分裂ゲートフィールド展開！',
        hEn: 'OVERDRIVE! >> SPLIT GATE FIELD!',
        sJa: '回廊に紫ネオンゲート出現！通過でミニボール増殖！',
        sEn: 'Mid-field neon portals duplicate every passing ball!'
      },
      {
        keys: ['wideMagnet'],
        hJa: 'OVERDRIVE! >> パドルワイド＆マグネット！',
        hEn: 'OVERDRIVE! >> WIDE & MAGNET PADDLE!',
        sJa: 'パドル幅拡大＋落下カプセルを自動吸引！',
        sEn: 'Wider neon paddle + automatic capsule magnetism!'
      }
    ];

    let chosen;
    if (clearedStage <= order.length) {
      chosen = order[clearedStage - 1];
    } else {
      const pool = [
        {
          keys: ['multiball', 'blaze'],
          hJa: 'MAX OVERDRIVE! >> ボール増殖 ＆ 貫通ブレイズUP！',
          hEn: 'MAX OVERDRIVE! >> SWARM & BLAZE UP!',
          sJa: '開幕ボール増加＋貫通火球の発生率さらに上昇！',
          sEn: 'Even bigger ball swarms + higher Blaze Pierce chance!'
        },
        {
          keys: ['twinLaser', 'shockwave'],
          hJa: 'MAX OVERDRIVE! >> ツインレーザー連射 ＆ 衝撃波拡大！',
          hEn: 'MAX OVERDRIVE! >> LASER RATE & SHOCKWAVE UP!',
          sJa: 'レーザー連射速度UP＋破壊時の連鎖爆発が激化！',
          sEn: 'Faster twin lasers + stronger chain shockwaves!'
        },
        {
          keys: ['splitGate', 'wideMagnet'],
          hJa: 'MAX OVERDRIVE! >> 分裂ゲート増設 ＆ パドル強化！',
          hEn: 'MAX OVERDRIVE! >> EXTRA SPLIT GATE & PADDLE!',
          sJa: '分裂ゲート増設＋ワイド＆吸引性能UP！',
          sEn: 'More split portals + wider magnetic paddle!'
        }
      ];
      chosen = pool[(clearedStage - 1) % pool.length];
    }

    chosen.keys.forEach(k => {
      state.upgrades[k] = (state.upgrades[k] || 0) + 1;
    });
    return chosen;
  }

  function handleStageClear() {
    const clearedStage = state.stage;
    const diff = currentDiff();
    state.hitstopTimer = 0.14;
    state.screenShake = 14;
    sfx.overdrive();

    let surviveBonus = 0;
    for (const b of state.balls) {
      const pt = Math.round(500 * diff.scoreMult);
      surviveBonus += pt;
      addBurst(b.x, b.y, '#fde047', 10, 60, 210, 3.6);
      addFloatText(b.x, b.y - 8, `+${pt}`, '#fde047', 12);
    }
    const stageBonus = Math.round((2500 + clearedStage * 1000) * diff.scoreMult);
    state.score += surviveBonus + stageBonus;
    state.balls = [];
    state.lasers = [];

    const granted = applyAutoOverdriveUpgrade(clearedStage);
    state.overdriveBanner = {
      timer: 1.25,
      maxTimer: 1.25,
      headlineJa: granted.hJa,
      headlineEn: granted.hEn,
      subJa: granted.sJa,
      subEn: granted.sEn,
      bonusText: `+${(surviveBonus + stageBonus).toLocaleString()} PTS`
    };

    trackGA('stage_clear', {
      stage: clearedStage,
      difficulty: diff.id,
      obstacle_pct: state.obstaclePct,
      score: state.score,
      auto_pilot: state.autoPilot,
      upgrades: granted.keys.join(',')
    });

    syncHUD();
  }

  function proceedToNextStage() {
    state.overdriveBanner = null;
    state.stage += 1;
    buildStage(state.stage);
  }

  // =========================================================================
  // 9. ブロック破壊・ボム誘爆・衝撃波・カプセル落下
  // =========================================================================
  function damageBrick(brk, dmg = 1, opts = {}) {
    if (!brk || brk.hp <= 0) return;
    brk.hp -= dmg;
    brk.hitFlash = 1;
    state.combo += 1;
    state.comboGlow = Math.min(1, state.comboGlow + 0.16);
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;

    const cx = brk.x + brk.w * 0.5;
    const cy = brk.y + brk.h * 0.5;
    const diffMult = currentDiff().scoreMult;
    state.score += Math.round((50 + Math.min(200, state.combo * 4)) * dmg * diffMult);

    if (opts.playSound !== false) {
      sfx.hit(state.combo, Boolean(opts.blaze));
    }

    if (brk.hp <= 0) {
      onBrickDestroyed(brk, opts);
    } else {
      addBurst(cx, cy, '#ffffff', 4, 40, 130, 2.4);
    }
  }

  function onBrickDestroyed(brk, opts = {}) {
    const cx = brk.x + brk.w * 0.5;
    const cy = brk.y + brk.h * 0.5;
    const col = getBrickHueColor(brk);

    if (brk.kind === 'bomb') {
      sfx.bomb();
      state.screenShake = Math.max(state.screenShake, 12);
      addBurst(cx, cy, '#ff1e42', 26, 70, 280, 4.4);
      addBurst(cx, cy, '#fde047', 16, 45, 210, 3.6);
      addShockwave(cx, cy, 118, '#ff1e42', 6);
      addFloatText(cx, cy, '💥 CHAIN BOOM!', '#fda4af', 14);

      for (let i = 0; i < state.bricks.length; i++) {
        const other = state.bricks[i];
        if (other === brk || other.hp <= 0) continue;
        const ox = other.x + other.w * 0.5;
        const oy = other.y + other.h * 0.5;
        if (Math.hypot(ox - cx, oy - cy) <= 104) {
          damageBrick(other, 3, { playSound: false, fromSplash: true });
        }
      }
    } else if (brk.kind === 'multi') {
      sfx.brickBreak();
      addBurst(cx, cy, '#4ade80', 14, 50, 190, 3.4);
      state.capsules.push({
        id: nextId++,
        x: cx,
        y: cy,
        vy: 155,
        type: 'multi',
        w: 30,
        h: 15
      });
    } else {
      sfx.brickBreak();
      addBurst(cx, cy, col.border, 10, 45, 185, 3.0);
    }

    if (!opts.fromSplash && state.upgrades.shockwave > 0) {
      const radius = 68 + state.upgrades.shockwave * 10;
      const splashDmg = state.upgrades.shockwave;
      addShockwave(cx, cy, radius, '#22d3ee', 3.2);
      state.screenShake = Math.max(state.screenShake, 4.5);
      for (let i = 0; i < state.bricks.length; i++) {
        const other = state.bricks[i];
        if (other === brk || other.hp <= 0) continue;
        const ox = other.x + other.w * 0.5;
        const oy = other.y + other.h * 0.5;
        if (Math.hypot(ox - cx, oy - cy) <= radius) {
          damageBrick(other, splashDmg, { playSound: false, fromSplash: true });
        }
      }
    }
  }

  // =========================================================================
  // 10. 賢い AUTO追尾 AI ロジック（前回と同一座標への打ち返し禁止・無限ループ完全防止）
  // =========================================================================
  function predictLandingX(ball) {
    if (ball.vy <= 1) return ball.x;
    const t = (PADDLE_Y - PADDLE_H * 0.5 - ball.r - ball.y) / ball.vy;
    if (t <= 0) return ball.x;
    let px = ball.x + ball.vx * t;
    const minX = WALL_L + ball.r;
    const maxX = WALL_R - ball.r;
    const span = Math.max(10, maxX - minX);
    let rel = px - minX;
    const cycles = Math.floor(rel / span);
    rel = rel - cycles * span;
    if (Math.abs(cycles) % 2 === 1) {
      return maxX - rel;
    }
    return minX + rel;
  }

  // 打ち返し角度から最初に衝突する座標（ブロック・障害物・壁）を高速レイキャスト
  function traceAutoReturnTarget(ox, oy, angle) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let bestT = Infinity;
    let hitType = 'wall';
    const r = BALL_R;

    if (dx < -1e-6) {
      const t = (WALL_L + r - ox) / dx;
      if (t > 1 && t < bestT) { bestT = t; hitType = 'wall'; }
    } else if (dx > 1e-6) {
      const t = (WALL_R - r - ox) / dx;
      if (t > 1 && t < bestT) { bestT = t; hitType = 'wall'; }
    }
    if (dy < -1e-6) {
      const t = (WALL_T + r - oy) / dy;
      if (t > 1 && t < bestT) { bestT = t; hitType = 'wall'; }
    }

    const testRects = (list, type) => {
      for (let i = 0; i < list.length; i++) {
        const rect = list[i];
        if (rect.shape === 'circle') {
          const cr = rect.r + r;
          const fx = ox - rect.cx;
          const fy = oy - rect.cy;
          const b = 2 * (fx * dx + fy * dy);
          const c = fx * fx + fy * fy - cr * cr;
          const disc = b * b - 4 * c;
          if (disc >= 0) {
            const t = (-b - Math.sqrt(disc)) * 0.5;
            if (t > 1 && t < bestT) {
              bestT = t;
              hitType = type;
            }
          }
          continue;
        }
        const minX = rect.x - r;
        const maxX = rect.x + rect.w + r;
        const minY = rect.y - r;
        const maxY = rect.y + rect.h + r;
        let tmin = -Infinity;
        let tmax = Infinity;

        if (Math.abs(dx) < 1e-8) {
          if (ox < minX || ox > maxX) continue;
        } else {
          let tx1 = (minX - ox) / dx;
          let tx2 = (maxX - ox) / dx;
          if (tx1 > tx2) { const tmp = tx1; tx1 = tx2; tx2 = tmp; }
          if (tx1 > tmin) tmin = tx1;
          if (tx2 < tmax) tmax = tx2;
          if (tmin > tmax) continue;
        }

        if (Math.abs(dy) < 1e-8) {
          if (oy < minY || oy > maxY) continue;
        } else {
          let ty1 = (minY - oy) / dy;
          let ty2 = (maxY - oy) / dy;
          if (ty1 > ty2) { const tmp = ty1; ty1 = ty2; ty2 = tmp; }
          if (ty1 > tmin) tmin = ty1;
          if (ty2 < tmax) tmax = ty2;
          if (tmin > tmax) continue;
        }

        if (tmin > 1 && tmin < bestT) {
          bestT = tmin;
          hitType = type;
        }
      }
    };

    testRects(state.obstacles, 'obstacle');
    testRects(state.bricks, 'brick');

    if (!isFinite(bestT)) bestT = 400;
    return {
      x: ox + dx * bestT,
      y: oy + dy * bestT,
      dist: bestT,
      hitType
    };
  }

  // 前回打ち返した箇所と同じ座標への打ち返しを禁止する判定
  function isForbiddenRepeatTarget(hit, angle) {
    const forbidR = Math.max(38, PLAY_W * 0.065);
    if (state.lastAutoTarget) {
      const dPrev = Math.hypot(hit.x - state.lastAutoTarget.x, hit.y - state.lastAutoTarget.y);
      if (dPrev < forbidR) return true;
    }
    if (state.lastAutoAngle !== null && Math.abs(angle - state.lastAutoAngle) < 0.14) {
      return true;
    }
    return false;
  }

  // 候補角度の中から「前回と同一座標を禁止」しつつ最適な打ち返し位置(rel)を選出
  function chooseNonRepeatingAutoShot(landX, requireReachablePaddle = true) {
    const pad = state.paddle;
    const halfW = pad.w * 0.5;
    const padTop = PADDLE_Y - PADDLE_H * 0.5 - BALL_R;
    const forbidR = Math.max(38, PLAY_W * 0.065);
    const candidates = [-0.92, -0.80, -0.66, -0.52, -0.38, -0.24, -0.10, 0.10, 0.24, 0.38, 0.52, 0.66, 0.80, 0.92];

    let bestAllowed = null;
    let farthestFromLast = null;
    let maxDistFromLast = -1;

    for (let i = 0; i < candidates.length; i++) {
      const rel = candidates[i];
      if (requireReachablePaddle) {
        const desiredPadX = landX - rel * halfW;
        if (desiredPadX < WALL_L + halfW - 2 || desiredPadX > WALL_R - halfW + 2) continue;
      }
      const angle = -Math.PI / 2 + rel * 1.14;
      const hit = traceAutoReturnTarget(landX, padTop, angle);
      const forbidden = isForbiddenRepeatTarget(hit, angle);

      let score = 0;
      if (hit.hitType === 'brick') score += 1000;
      else if (hit.hitType === 'wall') score += 320;
      else score += 90;

      score += Math.min(280, hit.dist * 0.45);

      let dLast = 9999;
      if (state.lastAutoTarget) {
        dLast = Math.hypot(hit.x - state.lastAutoTarget.x, hit.y - state.lastAutoTarget.y);
        score += Math.min(240, dLast * 0.6);
      }

      for (let h = 0; h < state.recentAutoTargets.length; h++) {
        const rt = state.recentAutoTargets[h];
        const dHist = Math.hypot(hit.x - rt.x, hit.y - rt.y);
        if (dHist < forbidR) {
          score -= (520 - h * 65);
        }
      }

      score += (Math.sin((state.time * 13 + i * 3.7)) * 12);

      const entry = { rel, angle, hit, score };
      if (!forbidden && (!bestAllowed || entry.score > bestAllowed.score)) {
        bestAllowed = entry;
      }
      if (dLast > maxDistFromLast) {
        maxDistFromLast = dLast;
        farthestFromLast = entry;
      }
    }

    return bestAllowed || farthestFromLast || {
      rel: state.autoBounceParity * 0.65,
      angle: -Math.PI / 2 + state.autoBounceParity * 0.65 * 1.14,
      hit: traceAutoReturnTarget(landX, padTop, -Math.PI / 2 + state.autoBounceParity * 0.74)
    };
  }

  function recordAutoReturn(hit, angle, rel) {
    state.lastAutoTarget = { x: hit.x, y: hit.y };
    state.lastAutoAngle = angle;
    state.lastAutoRel = rel;
    state.recentAutoTargets.unshift({ x: hit.x, y: hit.y });
    if (state.recentAutoTargets.length > 5) state.recentAutoTargets.length = 5;
    state.autoPlan = null;
  }

  function updateAutoPilot(dt) {
    const pad = state.paddle;

    const docked = state.balls.find(b => b.docked);
    if (docked) {
      state.autoLaunchDelay -= dt;
      if (state.autoLaunchDelay <= 0) {
        docked.docked = false;
        const plan = chooseNonRepeatingAutoShot(docked.x, false);
        docked.vx = Math.cos(plan.angle) * docked.speed;
        docked.vy = Math.sin(plan.angle) * docked.speed;
        recordAutoReturn(plan.hit, plan.angle, plan.rel);
        sfx.paddleBounce();
      }
      return;
    }

    let urgentBall = null;
    let bestTTI = Infinity;
    for (let i = 0; i < state.balls.length; i++) {
      const b = state.balls[i];
      if (b.vy > 0) {
        const tti = (PADDLE_Y - b.y) / Math.max(30, b.vy);
        if (tti >= -0.05 && tti < bestTTI) {
          bestTTI = tti;
          urgentBall = b;
        }
      }
    }

    let targetX = pad.x;
    let targetCapsule = null;
    if (state.capsules.length > 0 && bestTTI > 0.38) {
      let lowestY = -1;
      for (const cap of state.capsules) {
        if (cap.y > lowestY && cap.y < PADDLE_Y + 8) {
          lowestY = cap.y;
          targetCapsule = cap;
        }
      }
    }

    if (targetCapsule) {
      targetX = targetCapsule.x;
    } else if (urgentBall) {
      const landX = predictLandingX(urgentBall);
      // 同じ落下球に対しては1度選んだ非重複プランを維持してブレを防ぐ
      if (
        !state.autoPlan ||
        state.autoPlan.ballId !== urgentBall.id ||
        Math.abs(state.autoPlan.landX - landX) > 22
      ) {
        const chosen = chooseNonRepeatingAutoShot(landX, true);
        state.autoPlan = {
          ballId: urgentBall.id,
          landX,
          rel: chosen.rel
        };
      }
      targetX = landX - state.autoPlan.rel * (pad.w * 0.5);
    } else if (state.balls.length > 0) {
      state.autoPlan = null;
      let lowest = state.balls[0];
      for (const b of state.balls) if (b.y > lowest.y) lowest = b;
      targetX = lowest.x;
    }

    const halfW = pad.w * 0.5;
    targetX = Math.max(WALL_L + halfW, Math.min(WALL_R - halfW, targetX));
    const diff = targetX - pad.x;
    const aiMaxSpeed = Math.max(960, PLAY_W * 1.45);
    const maxStep = aiMaxSpeed * dt;
    if (Math.abs(diff) <= maxStep) pad.x = targetX;
    else pad.x += Math.sign(diff) * maxStep;
  }

  // =========================================================================
  // 11. 4サブステップ物理演算（円 vs 矩形・消せない障害物反射・残り3個ホーミング）
  // =========================================================================
  function enforceMinVerticalVelocity(b) {
    const minVy = b.speed * 0.22;
    if (Math.abs(b.vy) < minVy) {
      b.vy = (b.vy >= 0 ? 1 : -1) * b.speed * 0.26;
      const len = Math.hypot(b.vx, b.vy) || 1;
      b.vx = (b.vx / len) * b.speed;
      b.vy = (b.vy / len) * b.speed;
    }
  }

  function resolveCircleRectBounce(b, rect) {
    const cx = Math.max(rect.x, Math.min(b.x, rect.x + rect.w));
    const cy = Math.max(rect.y, Math.min(b.y, rect.y + rect.h));
    const dx = b.x - cx;
    const dy = b.y - cy;
    const dist2 = dx * dx + dy * dy;
    if (dist2 >= b.r * b.r) return false;

    const dist = Math.sqrt(dist2);
    let nx = 0;
    let ny = 0;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
      const pen = b.r - dist;
      b.x += nx * pen;
      b.y += ny * pen;
    } else {
      const dL = Math.abs(b.x - rect.x);
      const dR = Math.abs(rect.x + rect.w - b.x);
      const dT = Math.abs(b.y - rect.y);
      const dB = Math.abs(rect.y + rect.h - b.y);
      const m = Math.min(dL, dR, dT, dB);
      if (m === dL) { nx = -1; b.x = rect.x - b.r; }
      else if (m === dR) { nx = 1; b.x = rect.x + rect.w + b.r; }
      else if (m === dT) { ny = -1; b.y = rect.y - b.r; }
      else { ny = 1; b.y = rect.y + rect.h + b.r; }
    }

    const dot = b.vx * nx + b.vy * ny;
    if (dot < 0) {
      b.vx -= 2 * dot * nx;
      b.vy -= 2 * dot * ny;
      const len = Math.hypot(b.vx, b.vy) || 1;
      b.vx = (b.vx / len) * b.speed;
      b.vy = (b.vy / len) * b.speed;
      enforceMinVerticalVelocity(b);
    }
    return true;
  }

  function resolveObstacleBounce(b, obs) {
    if (obs.shape === 'circle') {
      const dx = b.x - obs.cx;
      const dy = b.y - obs.cy;
      const minDist = b.r + obs.r;
      const dist2 = dx * dx + dy * dy;
      if (dist2 >= minDist * minDist) return false;
      const dist = Math.sqrt(dist2) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const pen = minDist - dist;
      b.x += nx * pen;
      b.y += ny * pen;
      const dot = b.vx * nx + b.vy * ny;
      if (dot < 0) {
        b.vx -= 2 * dot * nx;
        b.vy -= 2 * dot * ny;
        const len = Math.hypot(b.vx, b.vy) || 1;
        b.vx = (b.vx / len) * b.speed;
        b.vy = (b.vy / len) * b.speed;
        enforceMinVerticalVelocity(b);
      }
      return true;
    }
    return resolveCircleRectBounce(b, obs);
  }

  function stepPhysicsSubstep(subDt) {
    const pad = state.paddle;
    const padLeft = pad.x - pad.w * 0.5;
    const padRight = pad.x + pad.w * 0.5;
    const padTop = pad.y - pad.h * 0.5;
    const padBottom = pad.y + pad.h * 0.5;

    const finishHoming = state.bricks.length > 0 && state.bricks.length <= 5;

    for (let i = state.balls.length - 1; i >= 0; i--) {
      const b = state.balls[i];
      if (b.docked) {
        b.x = pad.x;
        b.y = padTop - b.r - 1;
        continue;
      }

      if (b.blazeTimer > 0) b.blazeTimer = Math.max(0, b.blazeTimer - subDt);
      if (b.gateCooldown > 0) b.gateCooldown = Math.max(0, b.gateCooldown - subDt);

      if (finishHoming) {
        let nearest = state.bricks[0];
        let bestD2 = Infinity;
        for (let k = 0; k < state.bricks.length; k++) {
          const br = state.bricks[k];
          const d2 = (br.x + br.w * 0.5 - b.x) ** 2 + (br.y + br.h * 0.5 - b.y) ** 2;
          if (d2 < bestD2) { bestD2 = d2; nearest = br; }
        }
        if (nearest) {
          const tx = nearest.x + nearest.w * 0.5;
          const ty = nearest.y + nearest.h * 0.5;
          const desiredA = Math.atan2(ty - b.y, tx - b.x);
          const curA = Math.atan2(b.vy, b.vx);
          let diffA = desiredA - curA;
          while (diffA > Math.PI) diffA -= Math.PI * 2;
          while (diffA < -Math.PI) diffA += Math.PI * 2;
          const maxTurn = 2.5 * subDt;
          const nextA = curA + Math.max(-maxTurn, Math.min(maxTurn, diffA));
          b.vx = Math.cos(nextA) * b.speed;
          b.vy = Math.sin(nextA) * b.speed;
        }
      }

      b.x += b.vx * subDt;
      b.y += b.vy * subDt;

      // 外壁反射
      let bouncedWall = false;
      if (b.x - b.r < WALL_L) {
        b.x = WALL_L + b.r;
        b.vx = Math.abs(b.vx);
        bouncedWall = true;
      } else if (b.x + b.r > WALL_R) {
        b.x = WALL_R - b.r;
        b.vx = -Math.abs(b.vx);
        bouncedWall = true;
      }
      if (b.y - b.r < WALL_T) {
        b.y = WALL_T + b.r;
        b.vy = Math.abs(b.vy);
        bouncedWall = true;
      }
      if (bouncedWall) enforceMinVerticalVelocity(b);

      // 画面下へ落下
      if (b.y - b.r > H + 12) {
        state.balls.splice(i, 1);
        continue;
      }

      // パドル反射
      if (b.vy > 0 && b.y + b.r >= padTop && b.y - b.r <= padBottom && b.x + b.r >= padLeft && b.x - b.r <= padRight) {
        let rel = Math.max(-1, Math.min(1, (b.x - pad.x) / (pad.w * 0.5)));
        let bounceAngle = -Math.PI / 2 + rel * 1.12;
        b.x = Math.max(WALL_L + b.r, Math.min(WALL_R - b.r, b.x));
        b.y = padTop - b.r - 0.5;

        // AUTO追尾ON時：前回打ち返した箇所と同一座標への打ち返しを厳格に禁止！
        if (state.autoPilot) {
          let hit = traceAutoReturnTarget(b.x, b.y, bounceAngle);
          if (isForbiddenRepeatTarget(hit, bounceAngle)) {
            const alt = chooseNonRepeatingAutoShot(b.x, false);
            bounceAngle = alt.angle;
            rel = alt.rel;
            hit = alt.hit;
          }
          recordAutoReturn(hit, bounceAngle, rel);
        }

        b.vx = Math.cos(bounceAngle) * b.speed;
        b.vy = Math.sin(bounceAngle) * b.speed;
        pad.flash = 1;
        state.combo = 0;
        state.autoBounceParity *= -1;
        sfx.paddleBounce();
        addBurst(b.x, padTop, '#22d3ee', 6, 40, 140, 2.5);

        if (state.upgrades.blaze > 0) {
          const blazeProb = Math.min(0.85, 0.25 + state.upgrades.blaze * 0.22);
          if (Math.random() < blazeProb) {
            b.blazeTimer = Math.max(b.blazeTimer, 2.2 + state.upgrades.blaze * 0.6);
            addBurst(b.x, padTop, '#fb923c', 8, 50, 170, 3.0);
          }
        }
      }

      // 消せない鋼鉄障害物との反射（貫通火球でも確実に跳ね返る！）
      for (let oi = 0; oi < state.obstacles.length; oi++) {
        const obs = state.obstacles[oi];
        if (resolveObstacleBounce(b, obs)) {
          obs.hitFlash = 1;
          sfx.clang();
          addBurst(b.x, b.y, obs.shape === 'circle' ? '#67e8f9' : '#94a3b8', 5, 40, 150, 2.3);
          break;
        }
      }

      // 分裂ゲート通過判定
      for (let gIdx = 0; gIdx < state.gates.length; gIdx++) {
        const g = state.gates[gIdx];
        if (b.gateCooldown <= 0 && Math.hypot(b.x - g.x, b.y - g.y) < g.r + b.r) {
          b.gateCooldown = 0.65;
          if (state.balls.length < MAX_BALLS) {
            const a = Math.atan2(b.vy, b.vx) + (Math.random() < 0.5 ? 0.28 : -0.28);
            state.balls.push(createBall(g.x, g.y, Math.cos(a), Math.sin(a), {
              speed: b.speed,
              mini: true,
              gateCooldown: 0.75,
              blazeTimer: b.blazeTimer > 0 ? 1.5 : 0
            }));
            sfx.split();
            addBurst(g.x, g.y, '#c084fc', 8, 45, 160, 2.8);
          }
        }
      }

      // 破壊可能ブロックとの衝突判定
      for (let j = state.bricks.length - 1; j >= 0; j--) {
        const brk = state.bricks[j];
        if (brk.hp <= 0) continue;

        if (b.blazeTimer > 0) {
          const cx = Math.max(brk.x, Math.min(b.x, brk.x + brk.w));
          const cy = Math.max(brk.y, Math.min(b.y, brk.y + brk.h));
          const dx = b.x - cx;
          const dy = b.y - cy;
          if (dx * dx + dy * dy < b.r * b.r) {
            damageBrick(brk, 3, { blaze: true });
            addBurst(b.x, b.y, '#fb923c', 6, 40, 150, 3.0);
          }
        } else if (resolveCircleRectBounce(b, brk)) {
          damageBrick(brk, 1, { blaze: false });
          break;
        }
      }
    }

    state.bricks = state.bricks.filter(b => b.hp > 0);
  }

  function updateFixed(dt) {
    state.time += dt;
    if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 36);
    if (state.comboGlow > 0) state.comboGlow = Math.max(0, state.comboGlow - dt * 0.45);
    if (state.paddle.flash > 0) state.paddle.flash = Math.max(0, state.paddle.flash - dt * 6);

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      const p = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.r = 8 + (sw.maxR - 8) * (1 - Math.pow(1 - p, 2));
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const ft = state.floatTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatTexts.splice(i, 1);
    }
    for (const brk of state.bricks) {
      if (brk.hitFlash > 0) brk.hitFlash = Math.max(0, brk.hitFlash - dt * 9);
    }
    for (const obs of state.obstacles) {
      if (obs.hitFlash > 0) obs.hitFlash = Math.max(0, obs.hitFlash - dt * 9);
    }

    if (state.screen !== 'PLAYING') return;

    if (state.hitstopTimer > 0) {
      state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
      return;
    }

    if (state.overdriveBanner) {
      state.overdriveBanner.timer -= dt;
      if (state.overdriveBanner.timer <= 0) {
        proceedToNextStage();
      }
      return;
    }

    for (const g of state.gates) {
      g.x = g.baseX + Math.sin(state.time * 1.8 + g.phase) * (g.amp || 22);
    }

    const pad = state.paddle;
    if (state.autoPilot) {
      updateAutoPilot(dt);
    } else {
      const keys = state.input.keys;
      let dir = 0;
      if (keys['ArrowLeft'] || keys['KeyA']) dir -= 1;
      if (keys['ArrowRight'] || keys['KeyD']) dir += 1;
      if (dir !== 0) {
        const halfW = pad.w * 0.5;
        const keySpd = Math.max(580, PLAY_W * 0.9);
        pad.x = Math.max(WALL_L + halfW, Math.min(WALL_R - halfW, pad.x + dir * keySpd * dt));
      }
    }

    // パドル・ツインレーザー自動発射
    const hasLiveBall = state.balls.some(b => !b.docked);
    if (state.upgrades.twinLaser > 0 && hasLiveBall && state.bricks.length > 0) {
      state.laserCooldown -= dt;
      if (state.laserCooldown <= 0) {
        state.laserCooldown = Math.max(0.18, 0.54 - (state.upgrades.twinLaser - 1) * 0.1);
        const halfW = pad.w * 0.5 - 6;
        state.lasers.push({ x: pad.x - halfW, y: pad.y - 10, vy: -780 });
        state.lasers.push({ x: pad.x + halfW, y: pad.y - 10, vy: -780 });
        sfx.laser();
      }
    }

    // レーザー更新（障害物に当たると火花を散らして止まる！）
    for (let i = state.lasers.length - 1; i >= 0; i--) {
      const lz = state.lasers[i];
      lz.y += lz.vy * dt;
      if (lz.y < WALL_T) {
        state.lasers.splice(i, 1);
        continue;
      }
      let stopped = false;
      for (let oi = 0; oi < state.obstacles.length; oi++) {
        const obs = state.obstacles[oi];
        const hitObs = obs.shape === 'circle'
          ? (Math.hypot(lz.x - obs.cx, (lz.y + 8) - obs.cy) <= obs.r + 3)
          : (lz.x >= obs.x && lz.x <= obs.x + obs.w && lz.y <= obs.y + obs.h && lz.y + 18 >= obs.y);
        if (hitObs) {
          obs.hitFlash = 0.7;
          addBurst(lz.x, lz.y + 6, '#94a3b8', 3, 25, 90, 2.0);
          stopped = true;
          break;
        }
      }
      if (stopped) {
        state.lasers.splice(i, 1);
        continue;
      }
      for (let j = state.bricks.length - 1; j >= 0; j--) {
        const brk = state.bricks[j];
        if (brk.hp > 0 && lz.x >= brk.x && lz.x <= brk.x + brk.w && lz.y <= brk.y + brk.h && lz.y + 18 >= brk.y) {
          damageBrick(brk, 1, { playSound: false });
          addBurst(lz.x, lz.y, '#22d3ee', 4, 30, 120, 2.4);
          stopped = true;
          break;
        }
      }
      if (stopped) state.lasers.splice(i, 1);
    }

    // 落下カプセル更新
    for (let i = state.capsules.length - 1; i >= 0; i--) {
      const cap = state.capsules[i];
      if (state.upgrades.wideMagnet > 0) {
        const dist = Math.hypot(pad.x - cap.x, pad.y - cap.y);
        const magRange = 150 + state.upgrades.wideMagnet * 50;
        if (dist < magRange && dist > 1) {
          const pull = 360 * dt;
          cap.x += ((pad.x - cap.x) / dist) * pull;
          cap.y += ((pad.y - cap.y) / dist) * pull;
        }
      }
      cap.y += cap.vy * dt;

      const padLeft = pad.x - pad.w * 0.5 - 8;
      const padRight = pad.x + pad.w * 0.5 + 8;
      if (cap.y + cap.h * 0.5 >= pad.y - pad.h * 0.5 && cap.y - cap.h * 0.5 <= pad.y + pad.h * 0.5 && cap.x >= padLeft && cap.x <= padRight) {
        sfx.capsule();
        state.score += Math.round(600 * currentDiff().scoreMult);
        multiplyActiveBalls(3, 45);
        addFloatText(pad.x, pad.y - 26, L('🟢 ボール ×3 分裂！', '🟢 MULTI ×3 SPLIT!'), '#86efac', 14);
        trackGA('capsule_catch', { stage: state.stage, difficulty: currentDiff().id, balls_after: state.balls.length });
        state.capsules.splice(i, 1);
        continue;
      }
      if (cap.y > H + 20) state.capsules.splice(i, 1);
    }

    // 4サブステップ物理更新
    const subDt = dt / SUBSTEPS;
    for (let s = 0; s < SUBSTEPS; s++) {
      stepPhysicsSubstep(subDt);
    }

    // トレイル記録
    for (let i = 0; i < state.balls.length; i++) {
      const b = state.balls[i];
      if (!b.docked) {
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 6) b.trail.shift();
      }
    }

    // 全破壊可能ブロック消滅でクリア！
    if (state.bricks.length === 0) {
      handleStageClear();
      return;
    }

    // 全ボール落下時のみライフ消費
    if (state.balls.length === 0) {
      state.lives -= 1;
      state.combo = 0;
      state.screenShake = 11;
      if (state.lives <= 0) {
        enterGameOver();
      } else {
        sfx.lifeLost();
        addFloatText(W / 2, PADDLE_Y - 56, L(`♥ 残りライフ ${state.lives}`, `♥ LIVES LEFT: ${state.lives}`), '#fda4af', 15);
        spawnDockedBall();
      }
      syncHUD();
    }
  }

  // =========================================================================
  // 12. 軽量・高輝度ネオン描画エンジン（消せない鋼鉄障害物＋加算合成）
  // =========================================================================
  function roundRectPath(x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawBackground() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#040715');
    bg.addColorStop(0.55, '#070e26');
    bg.addColorStop(1, '#100824');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (state.comboGlow > 0.03) {
      const pulse = 0.65 + 0.35 * Math.sin(state.time * 9);
      const rad = Math.max(W, H) * 0.48;
      const g = ctx.createRadialGradient(W / 2, H * 0.45, 24, W / 2, H * 0.45, rad);
      g.addColorStop(0, `rgba(244, 63, 94, ${state.comboGlow * 0.16 * pulse})`);
      g.addColorStop(0.55, `rgba(34, 211, 238, ${state.comboGlow * 0.1 * pulse})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, WALL_T, W, H - WALL_T);
    }

    // サイバーグリッド線
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.065 + state.comboGlow * 0.055})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = WALL_L; x <= WALL_R; x += 42) {
      ctx.moveTo(x, WALL_T);
      ctx.lineTo(x, H);
    }
    const gridOff = (state.time * 18) % 42;
    for (let y = WALL_T + gridOff; y < H; y += 42) {
      ctx.moveTo(WALL_L, y);
      ctx.lineTo(WALL_R, y);
    }
    ctx.stroke();

    // 外枠ネオン壁
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(WALL_L, H);
    ctx.lineTo(WALL_L, WALL_T);
    ctx.lineTo(WALL_R, WALL_T);
    ctx.lineTo(WALL_R, H);
    ctx.stroke();
  }

  function drawObstacles() {
    // 消せない鋼鉄障害物：溶接ポリオミノ(L/T/Z/十字/階段/アーチ)・八角柱・円形ピンボールバンパー
    for (let i = 0; i < state.obstacles.length; i++) {
      const o = state.obstacles[i];
      const fl = o.hitFlash || 0;

      if (o.shape === 'circle') {
        // 円形鋼鉄ピンボールバンパー（曲線反射で軌道が劇的に変化）
        ctx.save();
        ctx.beginPath();
        ctx.arc(o.cx, o.cy, o.r, 0, Math.PI * 2);
        const cg = ctx.createRadialGradient(o.cx - o.r * 0.25, o.cy - o.r * 0.25, 2, o.cx, o.cy, o.r);
        cg.addColorStop(0, fl > 0.25 ? '#94a3b8' : '#334155');
        cg.addColorStop(0.7, '#0f172a');
        cg.addColorStop(1, '#1e293b');
        ctx.fillStyle = cg;
        ctx.fill();

        ctx.strokeStyle = fl > 0.25 ? '#ffffff' : '#94a3b8';
        ctx.lineWidth = fl > 0.25 ? 3.0 : 2.4;
        ctx.stroke();

        // 内周リング＆コア
        ctx.strokeStyle = fl > 0.25 ? '#67e8f9' : 'rgba(103, 232, 249, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(o.cx, o.cy, o.r * 0.62, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = fl > 0.25 ? '#e0f2fe' : '#64748b';
        ctx.beginPath();
        ctx.arc(o.cx, o.cy, Math.max(3, o.r * 0.22), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (o.shape === 'octagon') {
        // 面取り八角鋼鉄柱
        const cut = Math.min(o.w, o.h) * 0.22;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(o.x + cut, o.y);
        ctx.lineTo(o.x + o.w - cut, o.y);
        ctx.lineTo(o.x + o.w, o.y + cut);
        ctx.lineTo(o.x + o.w, o.y + o.h - cut);
        ctx.lineTo(o.x + o.w - cut, o.y + o.h);
        ctx.lineTo(o.x + cut, o.y + o.h);
        ctx.lineTo(o.x, o.y + o.h - cut);
        ctx.lineTo(o.x, o.y + cut);
        ctx.closePath();

        ctx.fillStyle = fl > 0.3 ? '#334155' : '#111a30';
        ctx.fill();

        ctx.save();
        ctx.clip();
        ctx.strokeStyle = fl > 0.3 ? 'rgba(226, 232, 240, 0.24)' : 'rgba(148, 163, 184, 0.12)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        const span = o.w + o.h;
        for (let d = -o.h; d < span; d += 18) {
          ctx.moveTo(o.x + d, o.y);
          ctx.lineTo(o.x + d - o.h, o.y + o.h);
        }
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = fl > 0.25 ? '#e0f2fe' : '#94a3b8';
        ctx.lineWidth = fl > 0.25 ? 2.6 : 2.1;
        ctx.stroke();
        ctx.restore();
        continue;
      }

      // 連結溶接ポリオミノ装甲（隣接辺の継ぎ目をなくして一体化した巨大形状に見せる！）
      const nb = o.neighbors || {};
      ctx.save();
      ctx.fillStyle = fl > 0.3 ? '#334155' : '#11192e';
      // 1pxだけ重なるように塗ってサブピクセル隙間を完全排除
      ctx.fillRect(o.x - 0.5, o.y - 0.5, o.w + 1, o.h + 1);

      // グローバル座標揃いの連続斜線ハッチング（L/T/Z/十字の継ぎ目で線が綺麗につながる！）
      ctx.save();
      ctx.beginPath();
      ctx.rect(o.x, o.y, o.w, o.h);
      ctx.clip();
      ctx.strokeStyle = fl > 0.3 ? 'rgba(226, 232, 240, 0.24)' : 'rgba(148, 163, 184, 0.11)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      const step = 20;
      const startDiag = Math.floor((o.x + o.y) / step) * step - o.h - step;
      const endDiag = o.x + o.w + o.y + o.h + step;
      for (let s = startDiag; s <= endDiag; s += step) {
        const x0 = s - o.y;
        const x1 = s - (o.y + o.h);
        ctx.moveTo(x0, o.y);
        ctx.lineTo(x1, o.y + o.h);
      }
      ctx.stroke();
      ctx.restore();

      // 露出した外周エッジのみに明るい鋼鉄レールを描画（内側ジョイント線は描かない！）
      ctx.strokeStyle = fl > 0.25 ? '#e0f2fe' : '#94a3b8';
      ctx.lineWidth = fl > 0.25 ? 2.8 : 2.2;
      ctx.beginPath();
      if (!nb.top)    { ctx.moveTo(o.x, o.y + 1); ctx.lineTo(o.x + o.w, o.y + 1); }
      if (!nb.bottom) { ctx.moveTo(o.x, o.y + o.h - 1); ctx.lineTo(o.x + o.w, o.y + o.h - 1); }
      if (!nb.left)   { ctx.moveTo(o.x + 1, o.y); ctx.lineTo(o.x + 1, o.y + o.h); }
      if (!nb.right)  { ctx.moveTo(o.x + o.w - 1, o.y); ctx.lineTo(o.x + o.w - 1, o.y + o.h); }
      ctx.stroke();

      // 外角のみに金属リベット鋲を打つ
      ctx.fillStyle = fl > 0.3 ? '#ffffff' : '#cbd5e1';
      const rp = 7;
      if (!nb.top && !nb.left)     { ctx.beginPath(); ctx.arc(o.x + rp, o.y + rp, 2.0, 0, Math.PI * 2); ctx.fill(); }
      if (!nb.top && !nb.right)    { ctx.beginPath(); ctx.arc(o.x + o.w - rp, o.y + rp, 2.0, 0, Math.PI * 2); ctx.fill(); }
      if (!nb.bottom && !nb.left)  { ctx.beginPath(); ctx.arc(o.x + rp, o.y + o.h - rp, 2.0, 0, Math.PI * 2); ctx.fill(); }
      if (!nb.bottom && !nb.right) { ctx.beginPath(); ctx.arc(o.x + o.w - rp, o.y + o.h - rp, 2.0, 0, Math.PI * 2); ctx.fill(); }

      ctx.restore();
    }
  }

  function drawBricks() {
    for (let i = 0; i < state.bricks.length; i++) {
      const b = state.bricks[i];
      const col = getBrickHueColor(b);
      const cx = b.x + b.w * 0.5;
      const cy = b.y + b.h * 0.5;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = col.outer;
      ctx.globalAlpha = b.hitFlash > 0 ? 0.48 : 0.18;
      roundRectPath(b.x - 1.5, b.y - 1.5, b.w + 3, b.h + 3, 6);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = b.hitFlash > 0.35 ? 'rgba(255, 255, 255, 0.42)' : col.fill;
      roundRectPath(b.x, b.y, b.w, b.h, 5);
      ctx.fill();

      ctx.strokeStyle = b.hitFlash > 0.35 ? '#ffffff' : col.border;
      ctx.lineWidth = b.kind === 'armor' ? 2.2 : 1.8;
      roundRectPath(b.x + 0.8, b.y + 0.8, b.w - 1.6, b.h - 1.6, 5);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(b.x + 4, b.y + 2.5, Math.max(2, b.w - 8), 2.5);

      if (b.kind === 'bomb') {
        const p = 0.55 + 0.45 * Math.sin(state.time * 11);
        ctx.fillStyle = `rgba(255, 180, 195, ${p})`;
        ctx.font = '900 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💣', cx, cy + 0.5);
      } else if (b.kind === 'multi') {
        ctx.fillStyle = '#dcfce7';
        ctx.font = '900 11px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('×3', cx, cy + 0.5);
      } else if (b.kind === 'armor') {
        if (b.hp < b.maxHp) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(b.x + 7, b.y + 4);
          ctx.lineTo(cx - 3, cy);
          ctx.lineTo(cx + 6, b.y + b.h - 4);
          if (b.maxHp - b.hp >= 2) {
            ctx.moveTo(b.x + b.w - 8, b.y + 5);
            ctx.lineTo(cx + 2, cy + 1);
          }
          ctx.stroke();
        }
        ctx.fillStyle = col.core;
        ctx.font = '900 11px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(b.hp), cx, cy + 0.5);
      }
    }
  }

  function drawGatesAndCapsules() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < state.gates.length; i++) {
      const g = state.gates[i];
      const pulse = 1 + Math.sin(state.time * 6 + g.phase) * 0.08;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(state.time * 2.1);

      ctx.fillStyle = 'rgba(168, 85, 247, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, g.r * 1.25 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -g.r);
      ctx.lineTo(g.r, 0);
      ctx.lineTo(0, g.r);
      ctx.lineTo(-g.r, 0);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-5, 0, 2.8, 0, Math.PI * 2);
      ctx.arc(5, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < state.capsules.length; i++) {
      const cap = state.capsules[i];
      ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
      roundRectPath(cap.x - cap.w * 0.5 - 3, cap.y - cap.h * 0.5 - 3, cap.w + 6, cap.h + 6, 10);
      ctx.fill();

      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      roundRectPath(cap.x - cap.w * 0.5, cap.y - cap.h * 0.5, cap.w, cap.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('×3', cap.x, cap.y + 0.5);
    }

    ctx.restore();
  }

  function drawPaddle() {
    const pad = state.paddle;
    const x = pad.x - pad.w * 0.5;
    const y = pad.y - pad.h * 0.5;

    if (state.upgrades.wideMagnet > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(74, 222, 128, ${0.22 + 0.14 * Math.sin(state.time * 7)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(pad.x, pad.y, pad.w * 0.65, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = state.autoPilot ? 'rgba(74, 222, 128, 0.35)' : 'rgba(34, 211, 238, 0.34)';
    roundRectPath(x - 4, y - 4, pad.w + 8, pad.h + 8, 10);
    ctx.fill();
    ctx.restore();

    const pg = ctx.createLinearGradient(x, y, x + pad.w, y);
    if (state.autoPilot) {
      pg.addColorStop(0, '#22c55e');
      pg.addColorStop(0.5, '#67e8f9');
      pg.addColorStop(1, '#22c55e');
    } else {
      pg.addColorStop(0, '#0284c7');
      pg.addColorStop(0.5, '#67e8f9');
      pg.addColorStop(1, '#0284c7');
    }
    ctx.fillStyle = pad.flash > 0.35 ? '#ffffff' : pg;
    roundRectPath(x, y, pad.w, pad.h, 7);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 12, y + 3, Math.max(8, pad.w - 24), 3);

    if (state.upgrades.twinLaser > 0) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x + 4, y - 5, 5, 7);
      ctx.fillRect(x + pad.w - 9, y - 5, 5, 7);
    }

    if (state.autoPilot) {
      ctx.fillStyle = '#86efac';
      ctx.font = '900 9px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('▲ AUTO AI TRACKING ▲', pad.x, pad.y + 19);
    } else if (state.balls.some(b => b.docked) && state.screen === 'PLAYING') {
      const pulse = 0.55 + 0.45 * Math.sin(state.time * 5);
      ctx.fillStyle = `rgba(103, 232, 249, ${pulse})`;
      ctx.font = '800 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(L('タップ / クリック / Space で発射！', 'Tap / Click / Space to Launch!'), pad.x, pad.y + 21);
    }
  }

  function drawBallsLasersVFX() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < state.lasers.length; i++) {
      const lz = state.lasers[i];
      ctx.fillStyle = 'rgba(34, 211, 238, 0.48)';
      ctx.fillRect(lz.x - 4, lz.y, 8, 22);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lz.x - 1.5, lz.y + 2, 3, 18);
    }

    for (let i = 0; i < state.shockwaves.length; i++) {
      const sw = state.shockwaves[i];
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.85;
      ctx.lineWidth = sw.lineW * a;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < state.balls.length; i++) {
      const b = state.balls[i];
      const isBlaze = b.blazeTimer > 0;
      const trailColor = isBlaze ? 'rgba(251, 146, 60, ' : (b.mini ? 'rgba(192, 132, 252, ' : 'rgba(34, 211, 238, ');

      for (let t = 0; t < b.trail.length; t++) {
        const frac = (t + 1) / (b.trail.length + 1);
        ctx.globalAlpha = frac * 0.36;
        ctx.fillStyle = trailColor + '0.9)';
        ctx.beginPath();
        ctx.arc(b.trail[t].x, b.trail[t].y, b.r * (0.45 + frac * 0.65), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = trailColor + (isBlaze ? '0.58)' : '0.42)');
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * (isBlaze ? 2.3 : 1.95), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isBlaze ? '#fef08a' : '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < state.particles.length; i++) {
      const pt = state.particles[i];
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * a + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    for (let i = 0; i < state.floatTexts.length; i++) {
      const ft = state.floatTexts[i];
      const a = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${ft.size}px ui-monospace, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawOverdriveCutIn() {
    const ob = state.overdriveBanner;
    if (!ob) return;
    const prog = 1 - ob.timer / ob.maxTimer;
    let alpha = 1;
    let slideX = 0;
    if (prog < 0.16) {
      slideX = (1 - prog / 0.16) * -180;
      alpha = prog / 0.16;
    } else if (prog > 0.82) {
      const out = (prog - 0.82) / 0.18;
      slideX = out * 180;
      alpha = 1 - out;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);

    ctx.save();
    ctx.translate(0, H * 0.44);
    ctx.rotate(-0.04);
    const grad = ctx.createLinearGradient(0, -56, W, 56);
    grad.addColorStop(0, 'rgba(10, 14, 38, 0.96)');
    grad.addColorStop(0.5, 'rgba(136, 19, 55, 0.92)');
    grad.addColorStop(1, 'rgba(14, 24, 62, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(-40, -56, W + 80, 112);

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-40, -56); ctx.lineTo(W + 40, -56);
    ctx.moveTo(-40, 56); ctx.lineTo(W + 40, 56);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(slideX, 0);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#67e8f9';
    ctx.font = '900 12px ui-monospace, monospace';
    ctx.fillText(`STAGE ${state.stage} CLEAR!  ${ob.bonusText}`, W / 2, H * 0.44 - 28);

    ctx.fillStyle = '#fde047';
    ctx.font = W < 440 ? '900 15px sans-serif' : '900 20px sans-serif';
    ctx.fillText(L(ob.headlineJa, ob.headlineEn), W / 2, H * 0.44 + 2);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(L(ob.subJa, ob.subEn), W / 2, H * 0.44 + 26);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.fillText(L('タップ / クリックで即時スキップ >>', 'Tap / Click to Skip >>'), W / 2, H * 0.44 + 46);
    ctx.restore();

    ctx.restore();
  }

  function drawTopCanvasHUD() {
    const diff = currentDiff();
    const diffRec = getDiffRecord(diff.id);
    const wide = W >= 640;

    ctx.save();
    ctx.fillStyle = 'rgba(5, 9, 24, 0.88)';
    ctx.fillRect(0, 0, W, WALL_T);

    ctx.textBaseline = 'middle';

    // 左ブロック：STAGE・難易度（障害物%）・LIFE
    ctx.textAlign = 'left';
    ctx.font = '800 9px ui-monospace, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('STAGE', 16, 15);
    ctx.font = '900 18px ui-monospace, monospace';
    ctx.fillStyle = '#67e8f9';
    ctx.fillText(String(state.stage), 16, 36);

    const diffX = wide ? 86 : 64;
    ctx.font = '800 9px ui-monospace, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(L('難易度 / 障害物', 'DIFF / WALLS'), diffX, 15);
    ctx.font = wide ? '900 14px ui-monospace, sans-serif' : '900 12px ui-monospace, sans-serif';
    ctx.fillStyle = diff.color;
    ctx.fillText(`Lv.${diff.level} ${L(diff.nameJa, diff.nameEn)} (${state.obstaclePct}%)`, diffX, 36);

    const lifeX = wide ? 265 : Math.max(194, W * 0.48);
    if (wide) {
      ctx.font = '800 9px ui-monospace, monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('LIFE', lifeX, 15);
      ctx.font = '900 16px ui-monospace, monospace';
      ctx.fillStyle = '#fb7185';
      ctx.fillText('♥'.repeat(Math.max(0, state.lives)) || '—', lifeX, 36);

      ctx.font = '800 9px ui-monospace, monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('BALLS', lifeX + 76, 15);
      ctx.font = '900 16px ui-monospace, monospace';
      ctx.fillStyle = '#86efac';
      ctx.fillText(String(state.balls.length), lifeX + 76, 36);
    } else {
      ctx.textAlign = 'center';
      ctx.font = '900 13px ui-monospace, monospace';
      ctx.fillStyle = '#fb7185';
      ctx.fillText('♥'.repeat(Math.max(0, state.lives)) || '—', W * 0.56, 36);
      ctx.font = '800 9px ui-monospace, monospace';
      ctx.fillStyle = '#86efac';
      ctx.fillText(`●${state.balls.length}`, W * 0.56, 15);
    }

    // 右ブロック：SCORE & BEST
    ctx.textAlign = 'right';
    const scoreX = wide ? W - 148 : W - 14;
    ctx.font = '800 9px ui-monospace, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('SCORE', scoreX, 15);
    ctx.font = wide ? '900 19px ui-monospace, monospace' : '900 16px ui-monospace, monospace';
    ctx.fillStyle = '#fde68a';
    ctx.fillText(state.score.toLocaleString(), scoreX, 36);

    if (wide) {
      ctx.font = '800 9px ui-monospace, monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('BEST', W - 16, 15);
      ctx.font = '900 16px ui-monospace, monospace';
      ctx.fillStyle = '#86efac';
      ctx.fillText(Math.max(diffRec.bestScore, state.score).toLocaleString(), W - 16, 36);
    }

    // 残り5個以下フィニッシュ誘導バッジ
    if (state.screen === 'PLAYING' && !state.overdriveBanner && state.bricks.length > 0 && state.bricks.length <= 5) {
      const pulse = 0.65 + 0.35 * Math.sin(state.time * 12);
      ctx.textAlign = 'center';
      ctx.font = '900 11px ui-monospace, monospace';
      ctx.fillStyle = `rgba(253, 224, 71, ${pulse})`;
      ctx.fillText(L(`🎯 フィニッシュ誘導 ON (残り${state.bricks.length}個)`, `🎯 FINISH HOMING ACTIVE (${state.bricks.length} LEFT)`), W / 2, PADDLE_Y - 32);
    }

    // コンボ表示
    if (state.combo >= 8 && state.screen === 'PLAYING') {
      ctx.textAlign = 'left';
      ctx.font = '900 12px ui-monospace, monospace';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`🔥 ${state.combo} COMBO`, WALL_L + 8, PADDLE_Y - 32);
    }

    ctx.restore();
  }

  function render() {
    ctx.save();
    if (state.screenShake > 0.25) {
      ctx.translate((Math.random() - 0.5) * state.screenShake, (Math.random() - 0.5) * state.screenShake);
    }

    drawBackground();
    drawObstacles();
    drawBricks();
    drawGatesAndCapsules();
    drawPaddle();
    drawBallsLasersVFX();
    drawOverdriveCutIn();
    drawTopCanvasHUD();

    ctx.restore();
  }

  // =========================================================================
  // 13. 5段階難易度セレクター・HUD同期・入力イベント
  // =========================================================================
  function buildDiffSelector() {
    const grid = document.getElementById('diffGrid');
    grid.innerHTML = '';
    DIFFICULTIES.forEach((d, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'diff-btn' + (idx === state.difficultyIdx ? ' selected' : '');
      btn.dataset.diff = String(idx);
      btn.innerHTML = `
        <span class="d-lv">Lv.${d.level}</span>
        <span class="d-name">${L(d.nameJa, d.nameEn)}</span>
        <span class="d-pct">${d.targetPct}%</span>
      `;
      btn.addEventListener('click', () => {
        sfx.unlock();
        state.difficultyIdx = idx;
        sfx.paddleBounce();
        updateDiffSelectorUI();
        // 背景に該当難易度の障害物プレビューを即反映！
        state.obstacles = buildObstaclesForDifficulty(state.difficultyIdx, 1);
        syncHUD();
      });
      grid.appendChild(btn);
    });
    updateDiffSelectorUI();
  }

  function updateDiffSelectorUI() {
    const d = currentDiff();
    document.querySelectorAll('#diffGrid .diff-btn').forEach((el, idx) => {
      el.classList.toggle('selected', idx === state.difficultyIdx);
      const nameEl = el.querySelector('.d-name');
      if (nameEl) nameEl.textContent = L(DIFFICULTIES[idx].nameJa, DIFFICULTIES[idx].nameEn);
    });
    document.getElementById('diffHeaderPct').textContent = L(`消せない障害物 ${d.targetPct}%`, `Obstacles ${d.targetPct}%`);
    document.getElementById('diffDescText').textContent = L(d.descJa, d.descEn);
    document.getElementById('diffMeter').textContent = `🧱 ${d.targetPct}% | ×${d.scoreMult}`;

    const rec = getDiffRecord(d.id);
    document.getElementById('titleBestLine').textContent =
      `[Lv.${d.level} ${L(d.nameJa, d.nameEn)}] BEST: ${rec.bestScore.toLocaleString()} | MAX STAGE: ${rec.maxStage} | MAX COMBO: ${rec.maxCombo}`;
  }

  function syncAutoButtons() {
    const on = state.autoPilot;
    btnAutoTop.classList.toggle('auto-on', on);
    btnAutoTop.textContent = on
      ? L(NBK_DICT.ja.autoOn, NBK_DICT.en.autoOn)
      : L(NBK_DICT.ja.autoOff, NBK_DICT.en.autoOff);

    btnAutoStage.classList.toggle('is-on', on);
    btnAutoStage.textContent = on
      ? L(NBK_DICT.ja.autoStageOn, NBK_DICT.en.autoStageOn)
      : L(NBK_DICT.ja.autoStageOff, NBK_DICT.en.autoStageOff);
  }

  function toggleAutoPilot() {
    sfx.unlock();
    state.autoPilot = !state.autoPilot;
    if (state.autoPilot) state.autoUsedThisRun = true;
    syncAutoButtons();
    addFloatText(state.paddle.x, PADDLE_Y - 26, state.autoPilot ? '🤖 AUTO AI ON!' : '🕹️ MANUAL MODE', state.autoPilot ? '#86efac' : '#67e8f9', 13);
    trackGA('auto_mode_toggle', { enabled: state.autoPilot, stage: state.stage, difficulty: currentDiff().id });
  }

  function syncHUD() {
    const stageStrip = document.getElementById('stageUpgStrip');
    const activeEntries = Object.entries(state.upgrades).filter(([, lv]) => lv > 0);
    stageStrip.innerHTML = '';
    activeEntries.forEach(([key, lv]) => {
      const meta = OVERDRIVE_META[key];
      if (!meta) return;
      const tag = document.createElement('span');
      tag.className = 'stage-upg-tag';
      tag.textContent = `${meta.icon} ${L(meta.nameJa, meta.nameEn)} Lv.${lv}`;
      stageStrip.appendChild(tag);
    });
    syncAutoButtons();
    updateDiffSelectorUI();
  }

  function launchOrSkip() {
    if (state.screen !== 'PLAYING') return;
    if (state.overdriveBanner) {
      proceedToNextStage();
      return;
    }
    let launched = false;
    for (const b of state.balls) {
      if (b.docked) {
        b.docked = false;
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
        b.vx = Math.cos(ang) * b.speed;
        b.vy = Math.sin(ang) * b.speed;
        launched = true;
      }
    }
    if (launched) sfx.paddleBounce();
  }

  function startNewGame() {
    sfx.unlock();
    resizeStage();
    state.screen = 'PLAYING';
    state.stage = 1;
    state.score = 0;
    state.lives = 4;
    state.combo = 0;
    state.maxCombo = 0;
    state.comboGlow = 0;
    state.hitstopTimer = 0;
    state.screenShake = 0;
    state.autoUsedThisRun = state.autoPilot;
    state.laserCooldown = 0;
    state.overdriveBanner = null;
    state.paddle.x = W / 2;
    state.upgrades = { multiball: 0, shockwave: 0, twinLaser: 0, blaze: 0, splitGate: 0, wideMagnet: 0 };
    state.particles = [];
    state.shockwaves = [];
    state.floatTexts = [];

    titleOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');

    buildStage(1);
    trackGA('game_start', {
      difficulty: currentDiff().id,
      difficulty_level: currentDiff().level,
      obstacle_pct: state.obstaclePct,
      auto_pilot: state.autoPilot
    });
  }

  function openTitleSelect() {
    state.screen = 'TITLE';
    gameoverOverlay.classList.add('hidden');
    titleOverlay.classList.remove('hidden');
    state.obstacles = buildObstaclesForDifficulty(state.difficultyIdx, 1);
    syncHUD();
  }

  function enterGameOver() {
    state.screen = 'GAMEOVER';
    sfx.gameOver();

    const d = currentDiff();
    const prevDiff = getDiffRecord(d.id);
    const isNewBest = state.score > prevDiff.bestScore;

    records.byDiff[d.id] = {
      bestScore: Math.max(prevDiff.bestScore, state.score),
      maxStage: Math.max(prevDiff.maxStage, state.stage),
      maxCombo: Math.max(prevDiff.maxCombo, state.maxCombo)
    };
    records.overall = {
      bestScore: Math.max(records.overall.bestScore, state.score),
      maxStage: Math.max(records.overall.maxStage, state.stage),
      maxCombo: Math.max(records.overall.maxCombo, state.maxCombo)
    };
    saveRecords(records);

    document.getElementById('newRecordPill').classList.toggle('hidden', !isNewBest);
    document.getElementById('resDiffLine').textContent =
      `Lv.${d.level} ${L(d.nameJa, d.nameEn)}（${L(`障害物 ${state.obstaclePct}%`, `Obstacles ${state.obstaclePct}%`)}）`;
    document.getElementById('resScore').textContent = state.score.toLocaleString();
    document.getElementById('resStage').textContent = `STAGE ${state.stage}`;
    document.getElementById('resCombo').textContent = state.maxCombo.toLocaleString();
    document.getElementById('resBest').textContent = records.byDiff[d.id].bestScore.toLocaleString();

    gameoverOverlay.classList.remove('hidden');
    syncHUD();

    trackGA('game_over', {
      difficulty: d.id,
      difficulty_level: d.level,
      obstacle_pct: state.obstaclePct,
      stage: state.stage,
      score: state.score,
      max_combo: state.maxCombo,
      auto_used: state.autoUsedThisRun,
      is_new_best: isNewBest
    });
    if (window.ScoreAPI && state.score > 0) {
      window.ScoreAPI.recordAndNotify({
        gameId: 'nbk',
        score: state.score,
        order: 'desc',
        meta: {
          difficulty: d.id,
          stage: state.stage,
          maxCombo: state.maxCombo
        }
      });
    }
  }

  // PCキーボード操作
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && state.screen === 'PLAYING') {
      e.preventDefault();
    }
    state.input.keys[e.code] = true;
    if (e.repeat) return;
    if (e.code === 'Space') {
      sfx.unlock();
      launchOrSkip();
    } else if (e.code === 'KeyQ') {
      toggleAutoPilot();
    }
  });

  window.addEventListener('keyup', (e) => {
    state.input.keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    state.input.keys = {};
    state.input.pointerActive = false;
  });

  // PCマウス追従 ＆ スマホ相対スライド移動（画面幅に完全対応）
  canvas.addEventListener('pointerdown', (e) => {
    if (state.screen !== 'PLAYING') return;
    sfx.unlock();
    state.input.pointerActive = true;
    state.input.pointerId = e.pointerId;
    state.input.pointerType = e.pointerType || 'touch';
    state.input.lastClientX = e.clientX;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    launchOrSkip();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (state.screen !== 'PLAYING' || state.autoPilot) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;

    const halfW = state.paddle.w * 0.5;
    if (e.pointerType === 'mouse' && !state.input.pointerActive) {
      const lx = ((e.clientX - rect.left) / rect.width) * W;
      state.paddle.x = Math.max(WALL_L + halfW, Math.min(WALL_R - halfW, lx));
    } else if (state.input.pointerActive && e.pointerId === state.input.pointerId) {
      if (e.pointerType === 'mouse') {
        const lx = ((e.clientX - rect.left) / rect.width) * W;
        state.paddle.x = Math.max(WALL_L + halfW, Math.min(WALL_R - halfW, lx));
      } else {
        const dx = ((e.clientX - state.input.lastClientX) / rect.width) * W;
        state.input.lastClientX = e.clientX;
        state.paddle.x = Math.max(WALL_L + halfW, Math.min(WALL_R - halfW, state.paddle.x + dx * 1.15));
      }
    }
  });

  function releasePointer(e) {
    if (e.pointerId === state.input.pointerId) {
      state.input.pointerActive = false;
      state.input.pointerId = null;
    }
  }
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);

  // ボタンイベント
  document.getElementById('btnDiffTop').addEventListener('click', openTitleSelect);
  btnAutoTop.addEventListener('click', toggleAutoPilot);
  btnAutoStage.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleAutoPilot();
  });
  const bindNbkAction =
    window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
      ? window.PAudioUI.bindAction
      : (el, fn) => el && el.addEventListener('click', fn);

  function syncSoundBtnUI() {
    const m = sfx.muted;
    btnSound.textContent = m ? '🔇' : '🔊';
    btnSound.classList.toggle('active', !m);
    btnSound.setAttribute('aria-pressed', m ? 'false' : 'true');
  }
  syncSoundBtnUI();
  bindNbkAction(btnSound, () => {
    const muted = sfx.toggleMute();
    if (!muted) sfx.unlock();
    syncSoundBtnUI();
  }, { cooldownMs: 180 });
  bindNbkAction(document.getElementById('btnTopRetry'), startNewGame);
  bindNbkAction(document.getElementById('btnStart'), startNewGame);
  bindNbkAction(document.getElementById('btnRetry'), startNewGame);
  bindNbkAction(document.getElementById('btnBackTitle'), openTitleSelect);
  if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
    window.PAudioUI.bindPortalBackLinks('neon_chaos_breaker');
  }

  // =========================================================================
  // 14. 多言語切替の即時反映 ＆ 60fps固定ステップループ
  // =========================================================================
  function applyLanguage() {
    if (window.I18N) {
      window.I18N.applyDom(NBK_DICT);
    }
    syncHUD();
  }

  buildDiffSelector();
  if (window.I18N) {
    window.I18N.mountToggle('#langHost', { compact: true });
    window.I18N.onChange(applyLanguage, true);
  } else {
    applyLanguage();
  }

  let lastTs = 0;
  let accum = 0;
  let hudTick = 0;
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    accum += rawDt;

    let steps = 0;
    while (accum >= FIXED_DT && steps < 4) {
      updateFixed(FIXED_DT);
      accum -= FIXED_DT;
      steps++;
    }

    render();

    hudTick += rawDt;
    if (hudTick >= 0.12 && state.screen === 'PLAYING') {
      hudTick = 0;
      syncHUD();
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
