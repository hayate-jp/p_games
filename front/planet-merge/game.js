(() => {
  'use strict';

  /* ==========================================================================
     1. 共通基盤連携（PStorage / GaTracker / PAudioUI / I18N）
     ========================================================================== */

  const GAME_ID = 'planet_merge';

  const store =
    window.PStorage && typeof window.PStorage.namespace === 'function'
      ? window.PStorage.namespace(GAME_ID)
      : null;

  const Analytics = {
    init() {
      if (window.GaTracker && typeof window.GaTracker.init === 'function') {
        window.GaTracker.init({
          gameName: GAME_ID,
          configPaths: ['../config.ini'],
          config: {
            page_title: 'Planet Merge Puzzle',
            page_path: '/front/planet-merge/index.html'
          },
          defaultParams: {
            game_name: GAME_ID
          }
        });
      }
    },
    track(eventName, params) {
      if (window.GaTracker && typeof window.GaTracker.track === 'function') {
        window.GaTracker.track(
          eventName,
          Object.assign({ game_name: GAME_ID }, params || {})
        );
      }
    }
  };

  const soundManager =
    window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
      ? window.PAudioUI.createSoundManager({ gameId: GAME_ID })
      : null;

  const bindAction =
    window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
      ? window.PAudioUI.bindAction
      : (el, fn) => {
          if (el) el.addEventListener('click', fn);
        };

  /* ==========================================================================
     2. 多言語辞書（日英対応）
     ========================================================================== */

  const DICT = {
    ja: {
      _pageTitle: '惑星マージパズル | ブラックホール吸引 × Gravityシェイク',
      _metaDesc: '隕石から太陽まで10段階の天体を合体させる物理マージパズル！太陽同士の合体でブラックホール吸引、Gravityシェイクで連鎖を狙おう。時間制限なし。',
      back_top: 'TOP',
      app_title: '惑星マージパズル',
      app_sub: 'PLANET MERGE • BLACK HOLE × GRAVITY SHAKE',
      btn_restart: '↻ やり直す',
      panel_score: 'SCORE & RECORD',
      badge_no_limit: '時間制限なし',
      lbl_max_chain: 'MAX CHAIN',
      lbl_max_tier: '到達天体',
      lbl_blackhole: 'BH発生',
      lbl_gravity_shake: 'GRAVITY SHAKE',
      btn_shake_ready: 'Gravityシェイク発動',
      btn_shake_charging: 'チャージ中...',
      shake_desc: '合体＆連鎖でゲージ蓄積！盤面を揺さぶり、引っかかった天体を落として連鎖を狙えます。',
      title_kicker: 'PHYSICS PLANET MERGE • NO TIME LIMIT',
      title_heading: '惑星マージパズル',
      title_desc: '同じ天体をぶつけて進化させよう！制限時間は一切なし。自分のペースで宇宙最大の天体「太陽」とその先を目指そう。',
      feat_bh_title: '🕳️ ブラックホール吸引',
      feat_bh_desc: '太陽×太陽の合体で発生！周囲の天体を吸い込み高得点＆大逆転',
      feat_shake_title: '🌌 Gravityシェイク',
      feat_shake_desc: 'ゲージ満タンでコンテナを揺さぶり、詰まった天体から連鎖を誘発',
      btn_start: '🪐 プレイ開始',
      over_title: 'GAME OVER',
      new_record: '🏆 NEW BEST SCORE!',
      btn_retry: '↻ もう一度プレイ',
      panel_evo: 'EVOLUTION CHAIN',
      bh_formula: '太陽 + 太陽 → ブラックホール吸引発動！',
      panel_controls: 'CONTROLS',
      ctrl_pointer: 'マウス / タッチ',
      ctrl_pointer_val: '移動して離すと投下',
      ctrl_move: '左右移動',
      ctrl_drop: '天体を投下',
      ctrl_shake: 'Gravityシェイク',
      ctrl_mute: 'サウンド切替',
      toast_blackhole: 'ブラックホール発生！',
      toast_shake: 'GRAVITY SHAKE!',
      danger_label: 'OVERFLOW WARNING'
    },
    en: {
      _pageTitle: 'Planet Merge Puzzle | Black Hole Suction × Gravity Shake',
      _metaDesc: 'Relaxed physics planet merge puzzle with no time limit! Merge 10 celestial tiers up to the Sun, unleash Black Hole suction, and trigger Gravity Shake chains.',
      back_top: 'TOP',
      app_title: 'Planet Merge Puzzle',
      app_sub: 'PLANET MERGE • BLACK HOLE × GRAVITY SHAKE',
      btn_restart: '↻ Restart',
      panel_score: 'SCORE & RECORD',
      badge_no_limit: 'No Time Limit',
      lbl_max_chain: 'MAX CHAIN',
      lbl_max_tier: 'BEST TIER',
      lbl_blackhole: 'BLACK HOLES',
      lbl_gravity_shake: 'GRAVITY SHAKE',
      btn_shake_ready: 'Activate Gravity Shake',
      btn_shake_charging: 'Charging...',
      shake_desc: 'Charges via merges & chains! Shake the container to unjam planets and spark chain merges.',
      title_kicker: 'PHYSICS PLANET MERGE • NO TIME LIMIT',
      title_heading: 'Planet Merge Puzzle',
      title_desc: 'Drop and merge matching celestial bodies at your own pace — no timer! Evolve from Meteorite all the way to the Sun and beyond.',
      feat_bh_title: '🕳️ Black Hole Suction',
      feat_bh_desc: 'Merge two Suns to spawn a Black Hole that pulls in nearby planets for huge comeback points!',
      feat_shake_title: '🌌 Gravity Shake',
      feat_shake_desc: 'Unleash a gravity pulse when charged to dislodge stuck planets and trigger chain reactions.',
      btn_start: '🪐 Start Game',
      over_title: 'GAME OVER',
      new_record: '🏆 NEW BEST SCORE!',
      btn_retry: '↻ Play Again',
      panel_evo: 'EVOLUTION CHAIN',
      bh_formula: 'Sun + Sun → Triggers Black Hole Suction!',
      panel_controls: 'CONTROLS',
      ctrl_pointer: 'Mouse / Touch',
      ctrl_pointer_val: 'Move & release to drop',
      ctrl_move: 'Aim Left / Right',
      ctrl_drop: 'Drop Planet',
      ctrl_shake: 'Gravity Shake',
      ctrl_mute: 'Toggle Sound',
      toast_blackhole: 'BLACK HOLE SINGULARITY!',
      toast_shake: 'GRAVITY SHAKE!',
      danger_label: 'OVERFLOW WARNING'
    }
  };

  function tr(ja, en) {
    return window.I18N && typeof window.I18N.tr === 'function' ? window.I18N.tr(ja, en) : ja;
  }

  function tKey(key) {
    return window.I18N && typeof window.I18N.t === 'function' ? window.I18N.t(DICT, key) : DICT.ja[key] || key;
  }

  /* ==========================================================================
     3. 天体定義（全10段階: 0 隕石 → 9 太陽）
     ========================================================================== */

  const PLANETS = [
    { tier: 0, ja: '隕石',   en: 'Meteorite', r: 15, mass: 1.0,  score: 10,   color: '#94a3b8', swatch: 'radial-gradient(circle at 35% 30%, #cbd5e1, #64748b 70%, #334155)' },
    { tier: 1, ja: '月',     en: 'Moon',      r: 21, mass: 1.6,  score: 25,   color: '#e2e8f0', swatch: 'radial-gradient(circle at 35% 30%, #f8fafc, #cbd5e1 68%, #64748b)' },
    { tier: 2, ja: '水星',   en: 'Mercury',   r: 27, mass: 2.5,  score: 55,   color: '#d6a27a', swatch: 'radial-gradient(circle at 35% 30%, #f1ccb0, #b8845f 68%, #6b4c35)' },
    { tier: 3, ja: '火星',   en: 'Mars',      r: 34, mass: 3.8,  score: 110,  color: '#ef5350', swatch: 'radial-gradient(circle at 35% 30%, #ff8a65, #d84315 68%, #7f1d1d)' },
    { tier: 4, ja: '金星',   en: 'Venus',     r: 41, mass: 5.4,  score: 220,  color: '#f5b95b', swatch: 'radial-gradient(circle at 35% 30%, #fef08a, #eab308 65%, #a16207)' },
    { tier: 5, ja: '地球',   en: 'Earth',     r: 49, mass: 7.5,  score: 420,  color: '#38bdf8', swatch: 'radial-gradient(circle at 35% 30%, #7dd3fc, #0284c7 62%, #1e3a8a)' },
    { tier: 6, ja: '海王星', en: 'Neptune',   r: 57, mass: 10.2, score: 800,  color: '#3b82f6', swatch: 'radial-gradient(circle at 35% 30%, #60a5fa, #2563eb 64%, #1e1b4b)' },
    { tier: 7, ja: '土星',   en: 'Saturn',    r: 66, mass: 13.5, score: 1500, color: '#eab676', swatch: 'radial-gradient(circle at 35% 30%, #fde68a, #d99b52 65%, #784c20)' },
    { tier: 8, ja: '木星',   en: 'Jupiter',   r: 76, mass: 18.0, score: 2800, color: '#e08b55', swatch: 'radial-gradient(circle at 35% 30%, #fed7aa, #c96f3b 65%, #7c2d12)' },
    { tier: 9, ja: '太陽',   en: 'Sun',       r: 88, mass: 24.0, score: 5500, color: '#fbbf24', swatch: 'radial-gradient(circle at 35% 30%, #fffbeb, #fbbf24 58%, #ea580c)' }
  ];

  function planetName(tier) {
    const p = PLANETS[Math.max(0, Math.min(PLANETS.length - 1, tier))];
    return tr(p.ja, p.en);
  }

  /* ==========================================================================
     4. Web Audio API 効果音シンセ（共通 PAudioUI バックエンド利用）
     ========================================================================== */

  const SFX = {
    drop() {
      if (!soundManager) return;
      soundManager.playTone({ freq: 320, endFreq: 170, duration: 0.08, gain: 0.06, type: 'sine' });
    },
    bump(intensity) {
      if (!soundManager || intensity < 0.22) return;
      const g = Math.min(0.055, intensity * 0.045);
      soundManager.playTone({ freq: 115 + intensity * 60, endFreq: 72, duration: 0.05, gain: g, type: 'triangle' });
    },
    merge(newTier, chain) {
      if (!soundManager) return;
      const baseFreq = 240 * Math.pow(1.12, newTier) * Math.pow(1.06, Math.min(chain - 1, 8));
      soundManager.playTone({ freq: baseFreq, endFreq: baseFreq * 1.38, duration: 0.14, gain: 0.09, type: 'triangle' });
      soundManager.playTone({ freq: baseFreq * 1.5, endFreq: baseFreq * 2.0, duration: 0.16, delay: 0.045, gain: 0.065, type: 'sine' });
    },
    blackHoleStart() {
      if (!soundManager) return;
      const ctx = soundManager.getContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        // 重厚な重力降下ドローン
        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        sub.type = 'sine';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.9);
        sub.frequency.setValueAtTime(95, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + 1.1);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(720, now);
        filter.frequency.exponentialRampToValueAtTime(140, now + 1.0);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        sub.start(now);
        osc.stop(now + 1.3);
        sub.stop(now + 1.3);
      } catch (_err) {
        // Safe ignore
      }
    },
    blackHoleAbsorb(chain) {
      if (!soundManager) return;
      const f = 360 * Math.pow(1.08, Math.min(chain, 10));
      soundManager.playTone({ freq: f * 1.4, endFreq: f * 0.65, duration: 0.12, gain: 0.075, type: 'sine' });
      soundManager.playTone({ freq: f * 2.0, endFreq: f * 2.5, duration: 0.14, delay: 0.03, gain: 0.05, type: 'triangle' });
    },
    blackHoleEnd() {
      if (!soundManager) return;
      soundManager.playTone({ freq: 220, endFreq: 520, duration: 0.24, gain: 0.07, type: 'sine' });
    },
    gravityShake() {
      if (!soundManager) return;
      const ctx = soundManager.getContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const buf = soundManager.getNoiseBuffer(0.65);
        if (buf) {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(140, now);
          filter.frequency.exponentialRampToValueAtTime(320, now + 0.25);
          filter.frequency.exponentialRampToValueAtTime(95, now + 0.62);
          filter.Q.value = 1.6;

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

          src.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          src.start(now);
          src.stop(now + 0.66);
        }
        soundManager.playTone({ freq: 110, endFreq: 56, duration: 0.45, gain: 0.11, type: 'triangle' });
      } catch (_err) {
        // Safe ignore
      }
    },
    gameOver() {
      if (!soundManager) return;
      soundManager.playTone({ freq: 330, endFreq: 260, duration: 0.18, delay: 0, gain: 0.08, type: 'triangle' });
      soundManager.playTone({ freq: 260, endFreq: 196, duration: 0.22, delay: 0.16, gain: 0.08, type: 'triangle' });
      soundManager.playTone({ freq: 196, endFreq: 130, duration: 0.34, delay: 0.34, gain: 0.09, type: 'sine' });
    }
  };

  /* ==========================================================================
     5. ステージ・物理定数
     ========================================================================== */

  const CANVAS_W = 420;
  const CANVAS_H = 620;

  const CONTAINER = {
    left: 20,
    right: 400,
    top: 94,
    bottom: 598,
    width: 380,
    height: 504
  };

  const SPAWN_Y = 52;
  const DEADLINE_Y = 122;
  const OVERFLOW_LIMIT_SEC = 2.6;

  const FIXED_DT = 1 / 60;
  const SUBSTEPS = 6;
  const RELAX_ITERS = 2;
  const GRAVITY = 1280;
  const RESTITUTION = 0.16;
  const WALL_RESTITUTION = 0.18;
  const AIR_DAMP = 0.9991;
  const MAX_SPEED = 1120;
  const DROP_COOLDOWN = 0.36;
  const CHAIN_WINDOW = 1.75;

  const SHAKE_DURATION = 0.78;
  const BH_DURATION = 4.8;

  /* ==========================================================================
     6. DOM要素参照
     ========================================================================== */

  const dom = {
    canvas: document.getElementById('gameCanvas'),
    nextCanvas: document.getElementById('nextCanvas'),
    mobileNextCanvas: document.getElementById('mobileNextCanvas'),
    soundBtn: document.getElementById('soundBtn'),
    restartBtn: document.getElementById('restartBtn'),
    startBtn: document.getElementById('startBtn'),
    retryBtn: document.getElementById('retryBtn'),
    shakeBtn: document.getElementById('shakeBtn'),
    mobileShakeBtn: document.getElementById('mobileShakeBtn'),
    mobileShakeLabel: document.getElementById('mobileShakeLabel'),
    mobileShakePct: document.getElementById('mobileShakePct'),
    shakePctVal: document.getElementById('shakePctVal'),
    shakeGaugeFill: document.getElementById('shakeGaugeFill'),
    scoreVal: document.getElementById('scoreVal'),
    bestVal: document.getElementById('bestVal'),
    maxChainVal: document.getElementById('maxChainVal'),
    maxTierVal: document.getElementById('maxTierVal'),
    bhCountVal: document.getElementById('bhCountVal'),
    nextNameVal: document.getElementById('nextNameVal'),
    mScoreVal: document.getElementById('mScoreVal'),
    mBestVal: document.getElementById('mBestVal'),
    mChainVal: document.getElementById('mChainVal'),
    titleOverlay: document.getElementById('titleOverlay'),
    gameOverOverlay: document.getElementById('gameOverOverlay'),
    titleBestStrip: document.getElementById('titleBestStrip'),
    newRecordBadge: document.getElementById('newRecordBadge'),
    finalScoreVal: document.getElementById('finalScoreVal'),
    finalBestVal: document.getElementById('finalBestVal'),
    finalChainVal: document.getElementById('finalChainVal'),
    finalTierVal: document.getElementById('finalTierVal'),
    evoList: document.getElementById('evoList')
  };

  const ctx = dom.canvas.getContext('2d');
  const nextCtx = dom.nextCanvas ? dom.nextCanvas.getContext('2d') : null;
  const mobileNextCtx = dom.mobileNextCanvas ? dom.mobileNextCanvas.getContext('2d') : null;

  /* ==========================================================================
     7. ゲーム状態＆背景星屑
     ========================================================================== */

  const STARS = Array.from({ length: 68 }, () => ({
    x: Math.random() * CANVAS_W,
    y: Math.random() * CANVAS_H,
    r: 0.6 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
    speed: 0.8 + Math.random() * 1.8
  }));

  let nextBodyId = 1;
  let nextBhId = 1;

  const state = {
    mode: 'title', // 'title' | 'playing' | 'gameover'
    score: 0,
    bestScore: store ? store.getNumber('best_score', 0) : 0,
    bestChainEver: store ? store.getNumber('best_chain', 0) : 0,
    bestTierEver: store ? store.getNumber('best_tier', 0) : 0,
    chain: 0,
    maxChain: 0,
    chainTimer: 0,
    maxTier: 0,
    discoveredTiers: new Set([0]),
    blackHoleCount: 0,
    shakeCount: 0,
    dropCount: 0,
    aimX: CANVAS_W / 2,
    currentTier: 0,
    nextTier: 1,
    dropCooldown: 0,
    overflowTimer: 0,
    overflowDanger: false,
    shakeGauge: 100, // 0..100（初期100%でいつでも体感可能）
    shakeActiveTimer: 0,
    cameraShake: 0,
    bodies: [],
    blackHoles: [],
    particles: [],
    rings: [],
    popups: [],
    bannerText: '',
    bannerTimer: 0,
    bannerColor: '#38bdf8',
    elapsed: 0,
    keys: { left: false, right: false },
    pointerDown: false,
    pointerId: null
  };

  /* ==========================================================================
     8. ユーティリティ・スポーン抽選・UI同期
     ========================================================================== */

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function pickDropTier() {
    // 進行に応じて最大 tier 4（金星）まで自然に出現
    const maxSpawn = state.maxTier >= 5 ? 4 : state.maxTier >= 3 ? 3 : 2;
    const weights = [34, 28, 20, 12, 6].slice(0, maxSpawn + 1);
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }
    return 0;
  }

  function clampAimX(x, tier) {
    const rad = PLANETS[tier].r;
    return clamp(x, CONTAINER.left + rad + 2, CONTAINER.right - rad - 2);
  }

  function formatNum(n) {
    return Math.floor(n).toLocaleString();
  }

  function buildEvolutionList() {
    if (!dom.evoList) return;
    dom.evoList.innerHTML = '';
    for (let i = 0; i < PLANETS.length; i++) {
      const p = PLANETS[i];
      const item = document.createElement('div');
      item.className = 'evo-item' + (state.discoveredTiers.has(i) ? ' discovered' : '');
      item.dataset.tier = String(i);
      item.innerHTML =
        '<span class="evo-swatch" style="background:' + p.swatch + '"></span>' +
        '<span class="evo-idx">' + i + '</span>' +
        '<span class="evo-name">' + planetName(i) + '</span>';
      dom.evoList.appendChild(item);
    }
  }

  function refreshEvolutionList() {
    if (!dom.evoList) return;
    const items = dom.evoList.querySelectorAll('.evo-item');
    items.forEach((item) => {
      const tier = Number(item.dataset.tier);
      item.classList.toggle('discovered', state.discoveredTiers.has(tier));
      const nameEl = item.querySelector('.evo-name');
      if (nameEl) nameEl.textContent = planetName(tier);
    });
  }

  function syncHud() {
    const scoreStr = formatNum(state.score);
    const bestStr = formatNum(state.bestScore);

    if (dom.scoreVal) dom.scoreVal.textContent = scoreStr;
    if (dom.bestVal) dom.bestVal.textContent = bestStr;
    if (dom.maxChainVal) dom.maxChainVal.textContent = String(state.maxChain);
    if (dom.maxTierVal) dom.maxTierVal.textContent = planetName(state.maxTier);
    if (dom.bhCountVal) dom.bhCountVal.textContent = String(state.blackHoleCount);
    if (dom.nextNameVal) dom.nextNameVal.textContent = planetName(state.nextTier);

    if (dom.mScoreVal) dom.mScoreVal.textContent = scoreStr;
    if (dom.mBestVal) dom.mBestVal.textContent = bestStr;
    if (dom.mChainVal) dom.mChainVal.textContent = String(state.chain > 0 ? state.chain : state.maxChain);

    if (dom.titleBestStrip) {
      dom.titleBestStrip.textContent =
        'BEST: ' + bestStr + '  |  MAX CHAIN: ' + state.bestChainEver + '  |  ' + planetName(state.bestTierEver);
    }

    // Gravityシェイクゲージ同期
    const pct = Math.floor(clamp(state.shakeGauge, 0, 100));
    const isReady = pct >= 100 && state.mode === 'playing' && state.shakeActiveTimer <= 0;
    if (dom.shakePctVal) dom.shakePctVal.textContent = pct + '%';
    if (dom.shakeGaugeFill) dom.shakeGaugeFill.style.width = pct + '%';
    if (dom.mobileShakePct) dom.mobileShakePct.textContent = pct + '%';

    const readyText = tKey('btn_shake_ready');
    const chargeText = tKey('btn_shake_charging');

    if (dom.shakeBtn) {
      dom.shakeBtn.classList.toggle('ready', isReady);
      dom.shakeBtn.disabled = !isReady;
      const lbl = dom.shakeBtn.querySelector('[data-i18n]');
      if (lbl) lbl.textContent = isReady ? readyText : chargeText;
    }
    if (dom.mobileShakeBtn) {
      dom.mobileShakeBtn.classList.toggle('ready', isReady);
      dom.mobileShakeBtn.disabled = !isReady;
      if (dom.mobileShakeLabel) dom.mobileShakeLabel.textContent = isReady ? readyText : chargeText;
    }

    drawNextPreviews();
  }

  function addScore(points, x, y, color, label) {
    state.score += points;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      if (store) store.updateBestHigh('best_score', state.bestScore);
    }
    state.popups.push({
      x,
      y,
      vy: -56,
      text: label || '+' + formatNum(points),
      color: color || '#fef08a',
      life: 1.05,
      maxLife: 1.05,
      scale: label ? 1.15 : 1.0
    });
  }

  function addShakeGauge(amount) {
    state.shakeGauge = clamp(state.shakeGauge + amount, 0, 100);
  }

  function showBanner(text, color) {
    state.bannerText = text;
    state.bannerColor = color || '#38bdf8';
    state.bannerTimer = 2.0;
  }

  function spawnParticles(x, y, color, count, speedMin, speedMax) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.8 + Math.random() * 3.2,
        color,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9
      });
    }
  }

  function spawnRing(x, y, startR, endR, color, width) {
    state.rings.push({
      x,
      y,
      startR,
      endR,
      color,
      width: width || 3,
      life: 0.48,
      maxLife: 0.48
    });
  }

  /* ==========================================================================
     9. ゲーム開始・投下・Gravityシェイク・ブラックホール生成
     ========================================================================== */

  function startNewGame(trigger) {
    state.mode = 'playing';
    state.score = 0;
    state.chain = 0;
    state.maxChain = 0;
    state.chainTimer = 0;
    state.maxTier = 0;
    state.discoveredTiers = new Set([0]);
    state.blackHoleCount = 0;
    state.shakeCount = 0;
    state.dropCount = 0;
    state.bodies = [];
    state.blackHoles = [];
    state.particles = [];
    state.rings = [];
    state.popups = [];
    state.overflowTimer = 0;
    state.overflowDanger = false;
    state.dropCooldown = 0.12;
    state.shakeGauge = 100;
    state.shakeActiveTimer = 0;
    state.cameraShake = 0;
    state.bannerTimer = 0;

    state.currentTier = 0;
    state.nextTier = 1;
    state.discoveredTiers.add(state.currentTier);
    state.aimX = clampAimX(CANVAS_W / 2, state.currentTier);

    if (dom.titleOverlay) dom.titleOverlay.classList.add('hidden');
    if (dom.gameOverOverlay) dom.gameOverOverlay.classList.add('hidden');

    refreshEvolutionList();
    syncHud();

    Analytics.track('game_start', {
      trigger: trigger || 'start'
    });
  }

  function dropCurrentPlanet() {
    if (state.mode !== 'playing' || state.dropCooldown > 0) return;

    const tier = state.currentTier;
    const spec = PLANETS[tier];
    const x = clampAimX(state.aimX, tier);

    state.bodies.push({
      id: nextBodyId++,
      tier,
      x,
      y: SPAWN_Y,
      vx: (Math.random() - 0.5) * 6,
      vy: 40,
      r: spec.r,
      mass: spec.mass,
      angle: Math.random() * Math.PI * 2,
      angVel: (Math.random() - 0.5) * 0.6,
      age: 0,
      scaleAnim: 0.72,
      absorbing: false,
      absorbBhId: null,
      absorbScale: 1
    });

    state.dropCount++;
    state.dropCooldown = DROP_COOLDOWN;
    state.currentTier = state.nextTier;
    state.nextTier = pickDropTier();
    state.discoveredTiers.add(state.currentTier);
    state.aimX = clampAimX(state.aimX, state.currentTier);

    SFX.drop();
    refreshEvolutionList();
    syncHud();
  }

  function triggerGravityShake() {
    if (state.mode !== 'playing') return;
    if (state.shakeGauge < 100 || state.shakeActiveTimer > 0) return;

    state.shakeGauge = 0;
    state.shakeActiveTimer = SHAKE_DURATION;
    state.cameraShake = 1.0;
    state.shakeCount++;

    // 初期パルスで引っかかった天体を少し浮かせて崩す
    for (let i = 0; i < state.bodies.length; i++) {
      const b = state.bodies[i];
      if (b.absorbing) continue;
      const dir = i % 2 === 0 ? 1 : -1;
      b.vx += dir * (150 + Math.random() * 110);
      b.vy -= 140 + Math.random() * 90;
      b.angVel += dir * (2.5 + Math.random() * 2.0);
    }

    spawnRing(CANVAS_W / 2, CONTAINER.top + CONTAINER.height * 0.55, 30, 250, '#38bdf8', 4);
    spawnRing(CANVAS_W / 2, CONTAINER.top + CONTAINER.height * 0.55, 16, 200, '#a855f7', 3);
    showBanner(tKey('toast_shake'), '#38bdf8');
    SFX.gravityShake();
    syncHud();

    Analytics.track('gravity_shake_used', {
      score: state.score,
      body_count: state.bodies.length,
      shake_count: state.shakeCount
    });
  }

  function spawnBlackHole(x, y) {
    const cx = clamp(x, CONTAINER.left + 72, CONTAINER.right - 72);
    const cy = clamp(y, CONTAINER.top + 100, CONTAINER.bottom - 88);

    state.blackHoleCount++;
    state.blackHoles.push({
      id: nextBhId++,
      x: cx,
      y: cy,
      age: 0,
      duration: BH_DURATION,
      eventHorizon: 32,
      pullRadius: 340,
      absorbedCount: 0,
      spin: 0
    });

    state.cameraShake = 1.15;
    spawnRing(cx, cy, 24, 240, '#a855f7', 5);
    spawnRing(cx, cy, 14, 175, '#fbbf24', 3.5);
    spawnParticles(cx, cy, '#c084fc', 36, 90, 320);
    spawnParticles(cx, cy, '#fbbf24', 24, 60, 240);
    showBanner(tKey('toast_blackhole'), '#c084fc');
    SFX.blackHoleStart();

    Analytics.track('black_hole_triggered', {
      score: state.score,
      black_hole_count: state.blackHoleCount,
      body_count: state.bodies.length
    });
  }

  function triggerGameOver() {
    if (state.mode === 'gameover') return;
    state.mode = 'gameover';

    let isNewRecord = false;
    if (store) {
      const scoreRes = store.updateBestHigh('best_score', state.score);
      state.bestScore = scoreRes.best;
      isNewRecord = scoreRes.updated && state.score > 0;

      const chainRes = store.updateBestHigh('best_chain', state.maxChain);
      state.bestChainEver = chainRes.best;

      const tierRes = store.updateBestHigh('best_tier', state.maxTier);
      state.bestTierEver = tierRes.best;
    }

    if (dom.finalScoreVal) dom.finalScoreVal.textContent = formatNum(state.score);
    if (dom.finalBestVal) dom.finalBestVal.textContent = formatNum(state.bestScore);
    if (dom.finalChainVal) dom.finalChainVal.textContent = String(state.maxChain);
    if (dom.finalTierVal) dom.finalTierVal.textContent = planetName(state.maxTier);
    if (dom.newRecordBadge) dom.newRecordBadge.classList.toggle('hidden', !isNewRecord);
    if (dom.gameOverOverlay) dom.gameOverOverlay.classList.remove('hidden');

    SFX.gameOver();
    syncHud();

    Analytics.track('game_over', {
      score: state.score,
      best_score: state.bestScore,
      max_chain: state.maxChain,
      max_tier: state.maxTier,
      max_planet: PLANETS[state.maxTier].en,
      black_holes: state.blackHoleCount,
      shakes_used: state.shakeCount,
      drops: state.dropCount,
      is_new_record: isNewRecord
    });
    if (window.ScoreAPI && state.score > 0) {
      window.ScoreAPI.recordAndNotify({
        gameId: 'planet_merge',
        score: state.score,
        order: 'desc',
        meta: {
          maxChain: state.maxChain,
          maxTier: state.maxTier,
          blackHoles: state.blackHoleCount
        }
      });
    }
  }

  /* ==========================================================================
     10. 物理演算ステップ（6サブステップ + 2パス位置補正 + ブラックホール + シェイク）
     ========================================================================== */

  function stepPhysics(dt) {
    state.elapsed += dt;

    if (state.dropCooldown > 0) {
      state.dropCooldown = Math.max(0, state.dropCooldown - dt);
    }

    if (state.chainTimer > 0) {
      state.chainTimer -= dt;
      if (state.chainTimer <= 0) {
        state.chain = 0;
        syncHud();
      }
    }

    if (state.bannerTimer > 0) {
      state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    }

    if (state.cameraShake > 0) {
      state.cameraShake = Math.max(0, state.cameraShake - dt * 1.9);
    }

    // キーボード左右移動
    if (state.mode === 'playing') {
      const moveSpeed = 310;
      if (state.keys.left) {
        state.aimX = clampAimX(state.aimX - moveSpeed * dt, state.currentTier);
      }
      if (state.keys.right) {
        state.aimX = clampAimX(state.aimX + moveSpeed * dt, state.currentTier);
      }
    }

    // Gravityシェイクタイマー更新
    let shakeAccelX = 0;
    let shakeAccelY = 0;
    if (state.shakeActiveTimer > 0) {
      state.shakeActiveTimer = Math.max(0, state.shakeActiveTimer - dt);
      const t = SHAKE_DURATION - state.shakeActiveTimer;
      const decay = state.shakeActiveTimer / SHAKE_DURATION;
      shakeAccelX = Math.sin(t * 36) * 2900 * decay;
      shakeAccelY = Math.cos(t * 24) * 520 * decay;
      state.cameraShake = Math.max(state.cameraShake, 0.55 * decay);
      if (state.shakeActiveTimer === 0) {
        syncHud();
      }
    }

    // ブラックホール更新
    for (let i = state.blackHoles.length - 1; i >= 0; i--) {
      const bh = state.blackHoles[i];
      bh.age += dt;
      bh.spin += dt * 5.2;

      // 吸い込みパーティクル生成
      if (bh.age < bh.duration - 0.5 && Math.random() < 0.72) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 95 + Math.random() * 145;
        state.particles.push({
          x: bh.x + Math.cos(ang) * dist,
          y: bh.y + Math.sin(ang) * dist,
          vx: -Math.cos(ang) * 160 - Math.sin(ang) * 90,
          vy: -Math.sin(ang) * 160 + Math.cos(ang) * 90,
          r: 1.5 + Math.random() * 2.2,
          color: Math.random() < 0.5 ? '#c084fc' : '#fbbf24',
          life: 0.45,
          maxLife: 0.45
        });
      }

      if (bh.age >= bh.duration) {
        spawnRing(bh.x, bh.y, 12, 130, '#38bdf8', 3);
        SFX.blackHoleEnd();
        state.blackHoles.splice(i, 1);
      }
    }

    // サブステップ物理更新
    const subDt = dt / SUBSTEPS;
    let hudDirty = false;

    for (let step = 0; step < SUBSTEPS; step++) {
      const bodies = state.bodies;

      // 1) 外力（重力・Gravityシェイク・ブラックホール吸引）と位置積分
      for (let i = bodies.length - 1; i >= 0; i--) {
        const b = bodies[i];
        b.age += subDt;
        if (b.scaleAnim < 1) {
          b.scaleAnim = Math.min(1, b.scaleAnim + subDt * 6.5);
        }

        // ブラックホールに吸収中の圧縮アニメーション
        if (b.absorbing) {
          const bh = state.blackHoles.find((h) => h.id === b.absorbBhId);
          if (bh) {
            b.x += (bh.x - b.x) * Math.min(1, subDt * 18);
            b.y += (bh.y - b.y) * Math.min(1, subDt * 18);
          }
          b.angle += subDt * 18;
          b.absorbScale -= subDt * 4.4;
          if (b.absorbScale <= 0.08) {
            state.chain = Math.max(1, state.chain + 1);
            state.chainTimer = CHAIN_WINDOW;
            if (state.chain > state.maxChain) state.maxChain = state.chain;

            const mult = 1 + (state.chain - 1) * 0.3;
            const bonus = Math.round(PLANETS[b.tier].score * 2.5 * mult);
            addScore(bonus, b.x, b.y, '#e879f9', '+' + formatNum(bonus) + ' BH!');
            addShakeGauge(8);
            spawnParticles(b.x, b.y, PLANETS[b.tier].color, 14, 70, 220);
            spawnRing(b.x, b.y, 6, 48, '#fbbf24', 2.2);
            SFX.blackHoleAbsorb(state.chain);

            bodies.splice(i, 1);
            hudDirty = true;
          }
          continue;
        }

        // 通常重力 + Gravityシェイク加速度
        b.vx += shakeAccelX * subDt;
        b.vy += (GRAVITY + shakeAccelY) * subDt;

        // ブラックホール引力＆渦巻き吸引
        for (let h = 0; h < state.blackHoles.length; h++) {
          const bh = state.blackHoles[h];
          const openRatio = clamp(bh.age / 0.45, 0, 1);
          const closeRatio = clamp((bh.duration - bh.age) / 0.7, 0, 1);
          const strength = openRatio * closeRatio;
          if (strength <= 0.02) continue;

          const dx = bh.x - b.x;
          const dy = bh.y - b.y;
          const dist = Math.hypot(dx, dy) || 0.001;

          if (dist < bh.eventHorizon + b.r * 0.34 && bh.age < bh.duration - 0.35) {
            b.absorbing = true;
            b.absorbBhId = bh.id;
            b.absorbScale = 1;
            bh.absorbedCount++;
            break;
          }

          if (dist < bh.pullRadius) {
            const nx = dx / dist;
            const ny = dy / dist;
            // 近いほど強い重力井戸＋渦巻き接線力
            const pull = (3400 * strength) / (0.32 + dist / 145);
            const swirl = (980 * strength) / (0.5 + dist / 160);
            b.vx += (nx * pull - ny * swirl) * subDt;
            b.vy += (ny * pull + nx * swirl) * subDt;
            b.angVel += 5.5 * strength * subDt;
          }
        }

        if (b.absorbing) continue;

        // 減衰＆速度制限
        b.vx *= AIR_DAMP;
        b.vy *= AIR_DAMP;
        const speed = Math.hypot(b.vx, b.vy);
        if (speed > MAX_SPEED) {
          const s = MAX_SPEED / speed;
          b.vx *= s;
          b.vy *= s;
        }

        b.x += b.vx * subDt;
        b.y += b.vy * subDt;
        b.angle += b.angVel * subDt;
        b.angVel *= 0.996;
      }

      // 2) コンテナ壁・床との衝突＆天体同士の衝突解決（反復緩和）
      const mergePairs = [];
      const mergeSeen = new Set();

      for (let iter = 0; iter < RELAX_ITERS; iter++) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          if (b.absorbing) continue;

          // 左壁
          if (b.x - b.r < CONTAINER.left) {
            b.x = CONTAINER.left + b.r;
            if (b.vx < 0) b.vx = -b.vx * WALL_RESTITUTION;
            b.angVel += (b.vy / Math.max(12, b.r)) * 0.04;
          }
          // 右壁
          if (b.x + b.r > CONTAINER.right) {
            b.x = CONTAINER.right - b.r;
            if (b.vx > 0) b.vx = -b.vx * WALL_RESTITUTION;
            b.angVel -= (b.vy / Math.max(12, b.r)) * 0.04;
          }
          // 底面
          if (b.y + b.r > CONTAINER.bottom) {
            b.y = CONTAINER.bottom - b.r;
            if (b.vy > 0) {
              if (iter === 0 && step === 0 && b.vy > 210) {
                SFX.bump(b.vy / 650);
              }
              b.vy = -b.vy * WALL_RESTITUTION;
              if (Math.abs(b.vy) < 16) b.vy = 0;
            }
            // 床摩擦による自然な転がり
            b.vx *= 0.985;
            b.angVel = b.vx / Math.max(14, b.r);
          }
        }

        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          if (a.absorbing) continue;

          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            if (b.absorbing) continue;

            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.r + b.r;
            const distSq = dx * dx + dy * dy;

            if (distSq >= minDist * minDist) continue;

            // 同段階の合体判定（初回イテレーションで1回だけ登録）
            if (
              iter === 0 &&
              a.tier === b.tier &&
              !mergeSeen.has(a.id) &&
              !mergeSeen.has(b.id)
            ) {
              mergeSeen.add(a.id);
              mergeSeen.add(b.id);
              mergePairs.push([a.id, b.id]);
              continue;
            }

            const dist = Math.sqrt(distSq) || 0.0001;
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            const invMassA = 1 / a.mass;
            const invMassB = 1 / b.mass;
            const invMassSum = invMassA + invMassB;

            // 位置押し戻し（食い込み防止）
            const slop = 0.08;
            const percent = 0.78;
            const corr = (Math.max(overlap - slop, 0) / invMassSum) * percent;
            a.x -= nx * corr * invMassA;
            a.y -= ny * corr * invMassA;
            b.x += nx * corr * invMassB;
            b.y += ny * corr * invMassB;

            // 速度インパルス（反発＋接線摩擦）
            if (iter === 0) {
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;

              if (velAlongNormal < 0) {
                const jImpulse = (-(1 + RESTITUTION) * velAlongNormal) / invMassSum;
                const ix = jImpulse * nx;
                const iy = jImpulse * ny;

                a.vx -= ix * invMassA;
                a.vy -= iy * invMassA;
                b.vx += ix * invMassB;
                b.vy += iy * invMassB;

                // 接線方向の軽い摩擦＆スピン伝達
                const tx = -ny;
                const ty = nx;
                const velAlongTan = rvx * tx + rvy * ty;
                const jt = (-velAlongTan * 0.14) / invMassSum;
                a.vx -= jt * tx * invMassA;
                a.vy -= jt * ty * invMassA;
                b.vx += jt * tx * invMassB;
                b.vy += jt * ty * invMassB;

                a.angVel -= (velAlongTan / Math.max(18, a.r)) * 0.08;
                b.angVel += (velAlongTan / Math.max(18, b.r)) * 0.08;

                if (step === 0 && -velAlongNormal > 240) {
                  SFX.bump(-velAlongNormal / 700);
                }
              }
            }
          }
        }
      }

      // 3) マージ処理実行
      if (mergePairs.length > 0) {
        for (let m = 0; m < mergePairs.length; m++) {
          const [idA, idB] = mergePairs[m];
          const idxA = state.bodies.findIndex((b) => b.id === idA);
          const idxB = state.bodies.findIndex((b) => b.id === idB);
          if (idxA === -1 || idxB === -1) continue;

          const a = state.bodies[idxA];
          const b = state.bodies[idxB];
          const mx = (a.x + b.x) * 0.5;
          const my = (a.y + b.y) * 0.5;
          const mvx = (a.vx + b.vx) * 0.35;
          const mvy = Math.min((a.vy + b.vy) * 0.35, -55);
          const tier = a.tier;

          // 大きいインデックスから削除
          if (idxA > idxB) {
            state.bodies.splice(idxA, 1);
            state.bodies.splice(idxB, 1);
          } else {
            state.bodies.splice(idxB, 1);
            state.bodies.splice(idxA, 1);
          }

          // CHAIN更新
          state.chain = state.chainTimer > 0 ? state.chain + 1 : 1;
          state.chainTimer = CHAIN_WINDOW;
          if (state.chain > state.maxChain) state.maxChain = state.chain;

          const chainMult = 1 + (state.chain - 1) * 0.25;

          if (tier === PLANETS.length - 1) {
            // 太陽 × 太陽 → ブラックホール吸引発動！
            const bhBonus = Math.round(12000 * chainMult);
            addScore(bhBonus, mx, my - 18, '#e879f9', '+' + formatNum(bhBonus) + ' SINGULARITY!');
            addShakeGauge(35);
            spawnBlackHole(mx, my);
          } else {
            const nextTier = tier + 1;
            const spec = PLANETS[nextTier];
            const clampedX = clamp(mx, CONTAINER.left + spec.r + 1, CONTAINER.right - spec.r - 1);
            const clampedY = clamp(my, CONTAINER.top + spec.r * 0.5, CONTAINER.bottom - spec.r - 1);

            state.bodies.push({
              id: nextBodyId++,
              tier: nextTier,
              x: clampedX,
              y: clampedY,
              vx: mvx,
              vy: mvy,
              r: spec.r,
              mass: spec.mass,
              angle: (a.angle + b.angle) * 0.5,
              angVel: (a.angVel + b.angVel) * 0.4,
              age: 0.9,
              scaleAnim: 0.58,
              absorbing: false,
              absorbBhId: null,
              absorbScale: 1
            });

            if (nextTier > state.maxTier) state.maxTier = nextTier;
            state.discoveredTiers.add(nextTier);

            const pts = Math.round(spec.score * chainMult);
            const chainTag = state.chain >= 2 ? ' (' + state.chain + ' CHAIN!)' : '';
            addScore(pts, clampedX, clampedY - spec.r * 0.5, spec.color, '+' + formatNum(pts) + chainTag);
            addShakeGauge(14 + (state.chain - 1) * 6);

            spawnParticles(clampedX, clampedY, spec.color, 14 + nextTier * 2, 55, 190 + nextTier * 15);
            spawnRing(clampedX, clampedY, spec.r * 0.55, spec.r * 1.9, spec.color, 3);
            SFX.merge(nextTier, state.chain);
          }

          hudDirty = true;
        }
      }
    }

    // パーティクル・リング・ポップアップ更新
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }

    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.life -= dt;
      if (r.life <= 0) state.rings.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      pop.vy *= 0.95;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    // デッドライン溢れ判定（時間制限なし・溢れ継続時のみゲームオーバー）
    if (state.mode === 'playing') {
      let overflowing = false;
      for (let i = 0; i < state.bodies.length; i++) {
        const b = state.bodies[i];
        if (b.absorbing || b.age < 1.15) continue;
        if (b.y - b.r < DEADLINE_Y) {
          overflowing = true;
          break;
        }
      }

      state.overflowDanger = overflowing;
      if (overflowing) {
        state.overflowTimer += dt;
        if (state.overflowTimer >= OVERFLOW_LIMIT_SEC) {
          triggerGameOver();
        }
      } else {
        state.overflowTimer = Math.max(0, state.overflowTimer - dt * 1.8);
      }
    }

    if (hudDirty) {
      refreshEvolutionList();
      syncHud();
    }
  }

  /* ==========================================================================
     11. プロシージャル天体・ブラックホール・盤面レンダリング
     ========================================================================== */

  function drawPlanet(c, tier, x, y, r, angle, timeSec) {
    c.save();
    c.translate(x, y);

    // 太陽のコロナ・外周グロウ
    if (tier === 9) {
      const pulse = 1 + Math.sin(timeSec * 5.2) * 0.045;
      const corona = c.createRadialGradient(0, 0, r * 0.85, 0, 0, r * 1.38 * pulse);
      corona.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
      corona.addColorStop(0.55, 'rgba(249, 115, 22, 0.22)');
      corona.addColorStop(1, 'rgba(249, 115, 22, 0)');
      c.fillStyle = corona;
      c.beginPath();
      c.arc(0, 0, r * 1.38 * pulse, 0, Math.PI * 2);
      c.fill();

      // コロナフレア突起
      c.save();
      c.rotate(timeSec * 0.4);
      c.fillStyle = 'rgba(253, 224, 71, 0.35)';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const flareR = r * (1.06 + Math.sin(timeSec * 6 + i * 1.7) * 0.06);
        c.beginPath();
        c.moveTo(Math.cos(a - 0.14) * r * 0.92, Math.sin(a - 0.14) * r * 0.92);
        c.lineTo(Math.cos(a) * flareR, Math.sin(a) * flareR);
        c.lineTo(Math.cos(a + 0.14) * r * 0.92, Math.sin(a + 0.14) * r * 0.92);
        c.closePath();
        c.fill();
      }
      c.restore();
    }

    // 土星の背面リング
    if (tier === 7) {
      c.save();
      c.rotate(angle * 0.25 - 0.26);
      c.beginPath();
      c.ellipse(0, 0, r * 1.52, r * 0.42, 0, Math.PI, Math.PI * 2);
      c.strokeStyle = 'rgba(253, 230, 138, 0.62)';
      c.lineWidth = Math.max(4, r * 0.13);
      c.stroke();
      c.beginPath();
      c.ellipse(0, 0, r * 1.32, r * 0.34, 0, Math.PI, Math.PI * 2);
      c.strokeStyle = 'rgba(217, 155, 82, 0.55)';
      c.lineWidth = Math.max(2.5, r * 0.06);
      c.stroke();
      c.restore();
    }

    // 球体クリップ
    c.save();
    c.rotate(angle);
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.clip();

    // ベースグラデーション＆固有模様
    if (tier === 0) {
      // 0: 隕石
      const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#cbd5e1');
      g.addColorStop(0.6, '#64748b');
      g.addColorStop(1, '#334155');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      c.fillStyle = 'rgba(30, 41, 59, 0.48)';
      c.beginPath(); c.arc(-r * 0.28, r * 0.18, r * 0.24, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(r * 0.32, -r * 0.22, r * 0.18, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(r * 0.14, r * 0.42, r * 0.14, 0, Math.PI * 2); c.fill();
    } else if (tier === 1) {
      // 1: 月
      const g = c.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#f8fafc');
      g.addColorStop(0.65, '#cbd5e1');
      g.addColorStop(1, '#64748b');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      c.fillStyle = 'rgba(100, 116, 139, 0.36)';
      c.beginPath(); c.arc(-r * 0.22, -r * 0.1, r * 0.28, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(r * 0.28, r * 0.22, r * 0.22, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(r * 0.18, -r * 0.36, r * 0.13, 0, Math.PI * 2); c.fill();
    } else if (tier === 2) {
      // 2: 水星
      const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.12, 0, 0, r);
      g.addColorStop(0, '#f3d5bc');
      g.addColorStop(0.62, '#b98965');
      g.addColorStop(1, '#5c3d28');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      c.fillStyle = 'rgba(71, 43, 24, 0.35)';
      c.beginPath(); c.arc(-r * 0.32, r * 0.25, r * 0.22, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(r * 0.25, -r * 0.12, r * 0.19, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255, 237, 213, 0.28)';
      c.lineWidth = 1.4;
      c.beginPath(); c.arc(-r * 0.32, r * 0.25, r * 0.22, 0, Math.PI * 2); c.stroke();
    } else if (tier === 3) {
      // 3: 火星
      const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.12, 0, 0, r);
      g.addColorStop(0, '#ff9a76');
      g.addColorStop(0.58, '#dc4c2e');
      g.addColorStop(1, '#7c1d13');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      // 渓谷模様
      c.fillStyle = 'rgba(124, 29, 19, 0.36)';
      c.beginPath();
      c.ellipse(0, r * 0.08, r * 0.65, r * 0.16, -0.2, 0, Math.PI * 2);
      c.fill();
      // 極冠（氷）
      c.fillStyle = 'rgba(255, 245, 240, 0.78)';
      c.beginPath();
      c.ellipse(0, -r * 0.84, r * 0.42, r * 0.18, 0, 0, Math.PI * 2);
      c.fill();
    } else if (tier === 4) {
      // 4: 金星
      const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.12, 0, 0, r);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.58, '#e59f35');
      g.addColorStop(1, '#8c4e12');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      // 厚い雲の縞
      c.strokeStyle = 'rgba(255, 251, 235, 0.36)';
      c.lineWidth = r * 0.18;
      for (let k = -2; k <= 2; k++) {
        c.beginPath();
        c.moveTo(-r * 1.2, k * r * 0.36);
        c.quadraticCurveTo(0, k * r * 0.36 + r * 0.18, r * 1.2, k * r * 0.36);
        c.stroke();
      }
    } else if (tier === 5) {
      // 5: 地球
      const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.12, 0, 0, r);
      g.addColorStop(0, '#7dd3fc');
      g.addColorStop(0.55, '#0284c7');
      g.addColorStop(1, '#1e3a8a');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      // 大陸
      c.fillStyle = '#22c55e';
      c.beginPath();
      c.ellipse(-r * 0.3, -r * 0.18, r * 0.34, r * 0.24, 0.35, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(r * 0.32, r * 0.22, r * 0.3, r * 0.2, -0.4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#84cc16';
      c.beginPath();
      c.ellipse(r * 0.18, -r * 0.45, r * 0.22, r * 0.14, 0.2, 0, Math.PI * 2);
      c.fill();

      // 雲の筋
      c.fillStyle = 'rgba(255, 255, 255, 0.48)';
      c.beginPath();
      c.ellipse(-r * 0.1, r * 0.38, r * 0.55, r * 0.1, -0.18, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(r * 0.12, -r * 0.1, r * 0.42, r * 0.08, 0.15, 0, Math.PI * 2);
      c.fill();
    } else if (tier === 6) {
      // 6: 海王星
      const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.12, 0, 0, r);
      g.addColorStop(0, '#60a5fa');
      g.addColorStop(0.58, '#1d4ed8');
      g.addColorStop(1, '#172554');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      // 高速ジェット気流の白筋
      c.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      c.lineWidth = r * 0.09;
      c.beginPath(); c.moveTo(-r, -r * 0.3); c.lineTo(r, -r * 0.22); c.stroke();
      c.beginPath(); c.moveTo(-r, r * 0.28); c.lineTo(r, r * 0.35); c.stroke();
      // 大暗斑
      c.fillStyle = 'rgba(15, 23, 66, 0.55)';
      c.beginPath(); c.ellipse(-r * 0.22, r * 0.05, r * 0.24, r * 0.14, -0.1, 0, Math.PI * 2); c.fill();
    } else if (tier === 7) {
      // 7: 土星
      const g = c.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.12, 0, 0, r);
      g.addColorStop(0, '#fef3c7');
      g.addColorStop(0.6, '#d9a45b');
      g.addColorStop(1, '#784c1e');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      const bands = [
        { y: -0.45, h: 0.16, col: 'rgba(255, 251, 235, 0.3)' },
        { y: -0.1, h: 0.18, col: 'rgba(180, 118, 52, 0.32)' },
        { y: 0.28, h: 0.16, col: 'rgba(254, 240, 138, 0.26)' }
      ];
      for (let k = 0; k < bands.length; k++) {
        c.fillStyle = bands[k].col;
        c.fillRect(-r, bands[k].y * r, r * 2, bands[k].h * r);
      }
    } else if (tier === 8) {
      // 8: 木星
      const g = c.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.12, 0, 0, r);
      g.addColorStop(0, '#ffedd5');
      g.addColorStop(0.58, '#c97642');
      g.addColorStop(1, '#6b2c12');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      const jBands = [
        { y: -0.62, h: 0.17, col: 'rgba(154, 68, 32, 0.5)' },
        { y: -0.32, h: 0.18, col: 'rgba(255, 247, 237, 0.45)' },
        { y: 0.02, h: 0.2, col: 'rgba(180, 83, 40, 0.48)' },
        { y: 0.38, h: 0.16, col: 'rgba(254, 215, 170, 0.4)' }
      ];
      for (let k = 0; k < jBands.length; k++) {
        c.fillStyle = jBands[k].col;
        c.fillRect(-r, jBands[k].y * r, r * 2, jBands[k].h * r);
      }

      // 大赤斑
      c.fillStyle = '#dc2626';
      c.beginPath();
      c.ellipse(r * 0.24, r * 0.18, r * 0.24, r * 0.15, -0.12, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(254, 215, 170, 0.65)';
      c.lineWidth = 2;
      c.stroke();
    } else {
      // 9: 太陽
      const g = c.createRadialGradient(-r * 0.22, -r * 0.22, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.32, '#fef08a');
      g.addColorStop(0.72, '#f59e0b');
      g.addColorStop(1, '#ea580c');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);

      // 太陽粒状斑
      c.fillStyle = 'rgba(255, 255, 255, 0.28)';
      c.beginPath(); c.arc(-r * 0.3, -r * 0.2, r * 0.22, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(r * 0.32, r * 0.25, r * 0.18, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(234, 88, 12, 0.32)';
      c.beginPath(); c.arc(r * 0.15, -r * 0.34, r * 0.16, 0, Math.PI * 2); c.fill();
    }

    // 立体ハイライト（全天体共通）
    c.restore();

    const specGrad = c.createRadialGradient(-r * 0.34, -r * 0.36, r * 0.05, -r * 0.34, -r * 0.36, r * 0.65);
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = specGrad;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();

    // 外周リム
    c.strokeStyle = tier === 9 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(255, 255, 255, 0.24)';
    c.lineWidth = tier === 9 ? 2.2 : 1.2;
    c.beginPath();
    c.arc(0, 0, r - 0.6, 0, Math.PI * 2);
    c.stroke();

    // 土星の前面リング
    if (tier === 7) {
      c.save();
      c.rotate(angle * 0.25 - 0.26);
      c.beginPath();
      c.ellipse(0, 0, r * 1.52, r * 0.42, 0, 0, Math.PI);
      c.strokeStyle = 'rgba(253, 230, 138, 0.82)';
      c.lineWidth = Math.max(4, r * 0.13);
      c.stroke();
      c.beginPath();
      c.ellipse(0, 0, r * 1.32, r * 0.34, 0, 0, Math.PI);
      c.strokeStyle = 'rgba(217, 155, 82, 0.72)';
      c.lineWidth = Math.max(2.5, r * 0.06);
      c.stroke();
      c.restore();
    }

    c.restore();
  }

  function drawBlackHole(bh) {
    const openRatio = clamp(bh.age / 0.45, 0, 1);
    const closeRatio = clamp((bh.duration - bh.age) / 0.7, 0, 1);
    const scale = openRatio * closeRatio;
    if (scale <= 0.01) return;

    ctx.save();
    ctx.translate(bh.x, bh.y);

    // 重力井戸オーラ
    const wellGrad = ctx.createRadialGradient(0, 0, 18 * scale, 0, 0, 165 * scale);
    wellGrad.addColorStop(0, 'rgba(2, 6, 23, 0.92)');
    wellGrad.addColorStop(0.28, 'rgba(139, 92, 246, 0.44)');
    wellGrad.addColorStop(0.62, 'rgba(245, 158, 11, 0.16)');
    wellGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = wellGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 165 * scale, 0, Math.PI * 2);
    ctx.fill();

    // 渦巻きストリーム
    ctx.save();
    ctx.rotate(bh.spin);
    for (let arm = 0; arm < 5; arm++) {
      const baseAng = (arm / 5) * Math.PI * 2;
      ctx.beginPath();
      for (let t = 0; t <= 22; t++) {
        const frac = t / 22;
        const rad = (24 + frac * 115) * scale;
        const ang = baseAng + frac * 2.2;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(192, 132, 252, 0.48)' : 'rgba(251, 191, 36, 0.42)';
      ctx.lineWidth = 2.4 * scale;
      ctx.stroke();
    }
    ctx.restore();

    // 降着円盤（傾斜リング）
    ctx.save();
    ctx.rotate(-0.32);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 4.5 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, 56 * scale, 18 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.72)';
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, 72 * scale, 24 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 事象の地平面（漆黒コア＋光輪）
    ctx.fillStyle = '#02040a';
    ctx.beginPath();
    ctx.arc(0, 0, bh.eventHorizon * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.4 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, bh.eventHorizon * scale, 0, Math.PI * 2);
    ctx.stroke();

    // 残り持続時間ゲージリング
    const remainFrac = clamp(1 - bh.age / bh.duration, 0, 1);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, (bh.eventHorizon + 9) * scale, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remainFrac);
    ctx.stroke();

    ctx.restore();
  }

  function drawNextPreviews() {
    const tier = state.nextTier;
    const spec = PLANETS[tier];

    if (nextCtx) {
      nextCtx.clearRect(0, 0, 110, 110);
      const previewR = Math.min(36, spec.r * 0.92);
      drawPlanet(nextCtx, tier, 55, 55, previewR, 0, state.elapsed);
    }

    if (mobileNextCtx) {
      mobileNextCtx.clearRect(0, 0, 44, 44);
      const previewR = Math.min(16, spec.r * 0.52);
      drawPlanet(mobileNextCtx, tier, 22, 22, previewR, 0, state.elapsed);
    }
  }

  function render() {
    ctx.save();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // カメラシェイクオフセット
    if (state.cameraShake > 0.01) {
      const mag = state.cameraShake * 7.5;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 1.4);
    }

    // 宇宙背景グラデーション
    const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bgGrad.addColorStop(0, '#070b1e');
    bgGrad.addColorStop(0.55, '#0c1535');
    bgGrad.addColorStop(1, '#121233');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-16, -16, CANVAS_W + 32, CANVAS_H + 32);

    // 星屑の瞬き
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(state.elapsed * s.speed + s.phase));
      ctx.fillStyle = 'rgba(226, 232, 240, ' + alpha.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // コンテナ背景
    ctx.fillStyle = 'rgba(6, 10, 28, 0.72)';
    ctx.fillRect(CONTAINER.left, CONTAINER.top, CONTAINER.width, CONTAINER.height);

    // Gravityシェイク発動中の重力波パルス
    if (state.shakeActiveTimer > 0) {
      const frac = state.shakeActiveTimer / SHAKE_DURATION;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, ' + (frac * 0.55).toFixed(2) + ')';
      ctx.lineWidth = 3;
      const offset = Math.sin(state.elapsed * 38) * 8;
      ctx.strokeRect(
        CONTAINER.left + 3 + offset * 0.3,
        CONTAINER.top + 3,
        CONTAINER.width - 6,
        CONTAINER.height - 6
      );
      ctx.restore();
    }

    // デッドライン（溢れ警告ライン）
    const dangerRatio = clamp(state.overflowTimer / OVERFLOW_LIMIT_SEC, 0, 1);
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = state.overflowDanger ? 2.5 : 1.5;
    ctx.strokeStyle = state.overflowDanger
      ? 'rgba(251, 113, 133, ' + (0.55 + 0.45 * Math.abs(Math.sin(state.elapsed * 10))).toFixed(2) + ')'
      : 'rgba(148, 163, 184, 0.34)';
    ctx.beginPath();
    ctx.moveTo(CONTAINER.left + 4, DEADLINE_Y);
    ctx.lineTo(CONTAINER.right - 4, DEADLINE_Y);
    ctx.stroke();
    ctx.restore();

    // 溢れプログレスバー（危険時のみ表示）
    if (dangerRatio > 0.02) {
      ctx.save();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
      ctx.fillRect(CONTAINER.left, CONTAINER.top, CONTAINER.width, DEADLINE_Y - CONTAINER.top);

      const barW = CONTAINER.width * dangerRatio;
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(CONTAINER.left, CONTAINER.top, barW, 4);

      ctx.font = '800 11px Inter, sans-serif';
      ctx.fillStyle = '#fda4af';
      ctx.textAlign = 'center';
      ctx.fillText(tKey('danger_label') + ' ' + Math.ceil((1 - dangerRatio) * OVERFLOW_LIMIT_SEC) + 's', CANVAS_W / 2, DEADLINE_Y - 8);
      ctx.restore();
    }

    // ブラックホール描画（天体の背後レイヤー）
    for (let i = 0; i < state.blackHoles.length; i++) {
      drawBlackHole(state.blackHoles[i]);
    }

    // 落下予測ライン＆投下待ち天体
    if (state.mode === 'playing' && state.dropCooldown <= 0) {
      const aimX = clampAimX(state.aimX, state.currentTier);
      const spec = PLANETS[state.currentTier];

      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(aimX, SPAWN_Y + spec.r + 4);
      ctx.lineTo(aimX, CONTAINER.bottom - 4);
      ctx.stroke();
      ctx.restore();

      drawPlanet(ctx, state.currentTier, aimX, SPAWN_Y, spec.r, 0, state.elapsed);
    }

    // 盤面内の天体描画
    for (let i = 0; i < state.bodies.length; i++) {
      const b = state.bodies[i];
      const drawR = b.r * b.scaleAnim * (b.absorbing ? Math.max(0.08, b.absorbScale) : 1);
      drawPlanet(ctx, b.tier, b.x, b.y, drawR, b.angle, state.elapsed);
    }

    // 衝撃波リング
    for (let i = 0; i < state.rings.length; i++) {
      const rg = state.rings[i];
      const t = 1 - rg.life / rg.maxLife;
      const rad = rg.startR + (rg.endR - rg.startR) * (1 - Math.pow(1 - t, 2));
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = rg.width * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // パーティクル
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // コンテナ枠（ガラスチューブ風ネオン縁）
    ctx.save();
    ctx.strokeStyle = state.blackHoles.length > 0
      ? 'rgba(192, 132, 252, 0.78)'
      : 'rgba(125, 211, 252, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CONTAINER.left, CONTAINER.top);
    ctx.lineTo(CONTAINER.left, CONTAINER.bottom);
    ctx.lineTo(CONTAINER.right, CONTAINER.bottom);
    ctx.lineTo(CONTAINER.right, CONTAINER.top);
    ctx.stroke();
    ctx.restore();

    // CHAIN表示バッジ（キャンバス上部右）
    if (state.chain >= 2 && state.chainTimer > 0) {
      ctx.save();
      ctx.font = '900 16px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = 'rgba(56, 189, 248, 0.75)';
      ctx.shadowBlur = 10;
      ctx.fillText(state.chain + ' CHAIN!', CONTAINER.right - 8, 34);
      ctx.restore();
    }

    // スコア＆イベントポップアップ
    for (let i = 0; i < state.popups.length; i++) {
      const pop = state.popups[i];
      const alpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 ' + Math.round(14 * pop.scale) + 'px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = pop.color;
      ctx.shadowColor = 'rgba(2, 6, 23, 0.85)';
      ctx.shadowBlur = 6;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    // ギミック発動バナー
    if (state.bannerTimer > 0 && state.bannerText) {
      const alpha = clamp(state.bannerTimer * 1.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = state.bannerColor;
      ctx.lineWidth = 1.6;
      const bw = 270;
      const bh = 34;
      const bx = (CANVAS_W - bw) / 2;
      const by = 136;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(bx, by, bw, bh, 17);
      } else {
        const rad = 17;
        ctx.moveTo(bx + rad, by);
        ctx.arcTo(bx + bw, by, bx + bw, by + bh, rad);
        ctx.arcTo(bx + bw, by + bh, bx, by + bh, rad);
        ctx.arcTo(bx, by + bh, bx, by, rad);
        ctx.arcTo(bx, by, bx + bw, by, rad);
        ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 13px Inter, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.bannerText, CANVAS_W / 2, by + bh / 2);
      ctx.restore();
    }

    ctx.restore();
  }

  /* ==========================================================================
     12. 入力ハンドラ（マウス・タッチ・キーボード）
     ========================================================================== */

  function clientToCanvasX(clientX) {
    const rect = dom.canvas.getBoundingClientRect();
    if (!rect.width) return CANVAS_W / 2;
    return ((clientX - rect.left) / rect.width) * CANVAS_W;
  }

  function bindInputEvents() {
    dom.canvas.addEventListener('pointerdown', (ev) => {
      if (state.mode !== 'playing') return;
      ev.preventDefault();
      state.pointerDown = true;
      state.pointerId = ev.pointerId;
      if (typeof dom.canvas.setPointerCapture === 'function') {
        try {
          dom.canvas.setPointerCapture(ev.pointerId);
        } catch (_err) {
          // Ignore capture errors
        }
      }
      state.aimX = clampAimX(clientToCanvasX(ev.clientX), state.currentTier);
    });

    dom.canvas.addEventListener('pointermove', (ev) => {
      if (state.mode !== 'playing') return;
      if (ev.pointerType === 'mouse' || (state.pointerDown && ev.pointerId === state.pointerId)) {
        state.aimX = clampAimX(clientToCanvasX(ev.clientX), state.currentTier);
      }
    });

    function onPointerRelease(ev) {
      if (!state.pointerDown || (state.pointerId !== null && ev.pointerId !== state.pointerId)) return;
      state.pointerDown = false;
      state.pointerId = null;
      if (state.mode === 'playing') {
        state.aimX = clampAimX(clientToCanvasX(ev.clientX), state.currentTier);
        dropCurrentPlanet();
      }
    }

    dom.canvas.addEventListener('pointerup', onPointerRelease);
    dom.canvas.addEventListener('pointercancel', () => {
      state.pointerDown = false;
      state.pointerId = null;
    });

    window.addEventListener('keydown', (ev) => {
      const code = ev.code;
      if (code === 'ArrowLeft' || code === 'KeyA') {
        state.keys.left = true;
        if (state.mode === 'playing') ev.preventDefault();
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        state.keys.right = true;
        if (state.mode === 'playing') ev.preventDefault();
      } else if (code === 'Space' || code === 'ArrowDown' || code === 'Enter') {
        if (state.mode === 'playing') {
          ev.preventDefault();
          dropCurrentPlanet();
        }
      } else if (code === 'KeyS' || code === 'KeyG' || code === 'ShiftLeft' || code === 'ShiftRight') {
        if (state.mode === 'playing') {
          ev.preventDefault();
          triggerGravityShake();
        }
      } else if (code === 'KeyM') {
        if (soundManager && dom.soundBtn) {
          dom.soundBtn.click();
        }
      } else if (code === 'KeyR' && state.mode === 'gameover') {
        startNewGame('keyboard_retry');
      }
    });

    window.addEventListener('keyup', (ev) => {
      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') state.keys.left = false;
      if (ev.code === 'ArrowRight' || ev.code === 'KeyD') state.keys.right = false;
    });

    bindAction(dom.startBtn, () => startNewGame('start'), { cooldownMs: 300 });
    bindAction(dom.retryBtn, () => startNewGame('retry'), { cooldownMs: 300 });
    bindAction(dom.restartBtn, () => startNewGame('restart'), { cooldownMs: 300 });
    bindAction(dom.shakeBtn, () => triggerGravityShake(), { cooldownMs: 250 });
    bindAction(dom.mobileShakeBtn, () => triggerGravityShake(), { cooldownMs: 250 });
  }

  /* ==========================================================================
     13. メインループ＆初期化
     ========================================================================== */

  let lastTime = 0;
  let accumulator = 0;

  function loop(now) {
    if (!lastTime) lastTime = now;
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    accumulator += rawDt;
    while (accumulator >= FIXED_DT) {
      stepPhysics(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    render();
    requestAnimationFrame(loop);
  }

  function init() {
    Analytics.init();

    if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
      window.PAudioUI.bindPortalBackLinks(GAME_ID);
    }

    if (soundManager && dom.soundBtn) {
      soundManager.bindToggleButton(dom.soundBtn, {
        onLabel: '🔊',
        offLabel: '🔇'
      });
    }

    if (window.I18N) {
      window.I18N.mountToggle('#langHost', { compact: true });
      window.I18N.onChange(() => {
        window.I18N.applyDom(DICT);
        refreshEvolutionList();
        syncHud();
      }, true);
    }

    buildEvolutionList();
    bindInputEvents();
    syncHud();

    Analytics.track('app_loaded', {
      best_score: state.bestScore,
      no_time_limit: true
    });

    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
