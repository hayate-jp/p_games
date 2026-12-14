(() => {
  'use strict';
  GaTracker.init({
    gameName: 'tetris',
    config: {
      page_title: 'テトリス',
      page_path: '/front/ttls/index.html'
    },
    defaultParams: {
      game_name: 'tetris',
      language: I18N.getLang()
    }
  });
})();

(() => {
  'use strict';

  // =========================================================================
  // 1. 定数・テトリミノ定義（SRS 準拠）
  // =========================================================================
  const COLS = 10;
  const VISIBLE_ROWS = 20;
  const HIDDEN_ROWS = 2;
  const ROWS = VISIBLE_ROWS + HIDDEN_ROWS;
  const CELL = 32; // 論理解像度 320x640（Retina端末ではDPRスケーリングで高精細描画）
  const BOARD_W = COLS * CELL;
  const BOARD_H = VISIBLE_ROWS * CELL;

  const LOCK_DELAY_MS = 500;
  const MAX_LOCK_RESETS = 15;
  const DAS_MS = 145;
  const ARR_MS = 38;
  const SOFT_DROP_MS = 40;
  const ttlsStore = window.PStorage ? window.PStorage.namespace('ttls') : null;
  const STORAGE_BEST_KEY = 'ttls_best_score_v1';
  const STORAGE_PAD_KEY = 'ttls_touch_pad_v1';

  const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  const COLORS = {
    I: { main: '#06b6d4', light: '#67e8f9', dark: '#0e7490' },
    O: { main: '#eab308', light: '#fde047', dark: '#a16207' },
    T: { main: '#a855f7', light: '#d8b4fe', dark: '#6b21a8' },
    S: { main: '#22c55e', light: '#86efac', dark: '#15803d' },
    Z: { main: '#ef4444', light: '#fca5a5', dark: '#b91c1c' },
    J: { main: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8' },
    L: { main: '#f97316', light: '#fdba74', dark: '#c2410c' }
  };

  const SHAPES = {
    I: [
      [[0, 1], [1, 1], [2, 1], [3, 1]],
      [[2, 0], [2, 1], [2, 2], [2, 3]],
      [[0, 2], [1, 2], [2, 2], [3, 2]],
      [[1, 0], [1, 1], [1, 2], [1, 3]]
    ],
    O: [
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [2, 1]]
    ],
    T: [
      [[1, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [2, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [1, 2]],
      [[1, 0], [0, 1], [1, 1], [1, 2]]
    ],
    S: [
      [[1, 0], [2, 0], [0, 1], [1, 1]],
      [[1, 0], [1, 1], [2, 1], [2, 2]],
      [[1, 1], [2, 1], [0, 2], [1, 2]],
      [[0, 0], [0, 1], [1, 1], [1, 2]]
    ],
    Z: [
      [[0, 0], [1, 0], [1, 1], [2, 1]],
      [[2, 0], [1, 1], [2, 1], [1, 2]],
      [[0, 1], [1, 1], [1, 2], [2, 2]],
      [[1, 0], [0, 1], [1, 1], [0, 2]]
    ],
    J: [
      [[0, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [2, 2]],
      [[1, 0], [1, 1], [0, 2], [1, 2]]
    ],
    L: [
      [[2, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [1, 2], [2, 2]],
      [[0, 1], [1, 1], [2, 1], [0, 2]],
      [[0, 0], [1, 0], [1, 1], [1, 2]]
    ]
  };

  const JLSTZ_KICKS = {
    '0>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '1>0': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '1>2': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '2>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '2>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '3>2': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '3>0': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '0>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]]
  };

  const I_KICKS = {
    '0>1': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '1>0': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '1>2': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    '2>1': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '2>3': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '3>2': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '3>0': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '0>3': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]]
  };

  // =========================================================================
  // 2. Web Audio API 効果音エンジン
  // =========================================================================
  class SoundFX {
    constructor() {
      this.controller =
        window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
          ? window.PAudioUI.createSoundManager({ gameId: 'ttls' })
          : null;
      this._fallbackCtx = null;
      this._fallbackEnabled = true;
    }

    get enabled() {
      return this.controller ? this.controller.isEnabled() : this._fallbackEnabled;
    }

    set enabled(val) {
      const next = Boolean(val);
      if (this.controller) this.controller.setEnabled(next);
      else this._fallbackEnabled = next;
    }

    ensure() {
      if (this.controller) return this.controller.unlock();
      if (!this._fallbackEnabled) return null;
      try {
        if (!this._fallbackCtx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this._fallbackCtx = new AudioCtx();
        }
        if (this._fallbackCtx && this._fallbackCtx.state === 'suspended') {
          this._fallbackCtx.resume().catch(() => {});
        }
        return this._fallbackCtx;
      } catch (_err) {
        return null;
      }
    }

    tone(freq, duration, type = 'triangle', volume = 0.08, endFreq = null, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    move() { this.tone(260, 0.04, 'sine', 0.045, 300); }
    rotate() { this.tone(420, 0.06, 'triangle', 0.065, 560); }
    hold() { this.tone(330, 0.07, 'sine', 0.06, 495); }
    softDrop() { this.tone(180, 0.03, 'sine', 0.03, 140); }
    hardDrop() { this.tone(165, 0.09, 'sawtooth', 0.08, 62); }
    lock() { this.tone(140, 0.05, 'triangle', 0.055, 110); }
    clear(lines, isSpecial) {
      const notes = isSpecial ? [523, 659, 784, 1046] : lines >= 3 ? [440, 554, 659, 880] : [440, 587, 740];
      notes.forEach((f, idx) => {
        this.tone(f, 0.14, 'triangle', 0.08, null, idx * 0.045);
      });
    }
    levelUp() {
      [523, 659, 784, 1046, 1318].forEach((f, idx) => {
        this.tone(f, 0.14, 'sine', 0.075, null, idx * 0.055);
      });
    }
    gameOver() {
      [392, 349, 311, 261].forEach((f, idx) => {
        this.tone(f, 0.22, 'sawtooth', 0.06, f * 0.9, idx * 0.11);
      });
    }
  }

  const sfx = new SoundFX();

  // =========================================================================
  // 3. DOM 要素参照
  // =========================================================================
  const appShell = document.getElementById('appShell');
  const topBar = document.getElementById('topBar');
  const mobileHud = document.getElementById('mobileHud');
  const touchPadWrap = document.getElementById('touchPadWrap');
  const boardWrap = document.getElementById('boardWrap');
  const boardStage = document.getElementById('boardStage');
  const boardCanvas = document.getElementById('boardCanvas');
  const ctx = boardCanvas.getContext('2d');
  const holdCanvas = document.getElementById('holdCanvas');
  const holdCtx = holdCanvas.getContext('2d');
  const nextCanvas = document.getElementById('nextCanvas');
  const nextCtx = nextCanvas.getContext('2d');
  const mobileHoldCanvas = document.getElementById('mobileHoldCanvas');
  const mobileHoldCtx = mobileHoldCanvas.getContext('2d');
  const mobileNextCanvas = document.getElementById('mobileNextCanvas');
  const mobileNextCtx = mobileNextCanvas.getContext('2d');

  const holdBox = document.getElementById('holdBox');
  const mobileHoldCard = document.getElementById('mobileHoldCard');

  const scoreVal = document.getElementById('scoreVal');
  const bestVal = document.getElementById('bestVal');
  const levelVal = document.getElementById('levelVal');
  const linesVal = document.getElementById('linesVal');
  const mScore = document.getElementById('mScore');
  const mLevel = document.getElementById('mLevel');
  const mLines = document.getElementById('mLines');

  const titleOverlay = document.getElementById('titleOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const newRecordBadge = document.getElementById('newRecordBadge');

  const finalScore = document.getElementById('finalScore');
  const finalBest = document.getElementById('finalBest');
  const finalLines = document.getElementById('finalLines');
  const finalLevel = document.getElementById('finalLevel');

  const padBtn = document.getElementById('padBtn');
  const padStateText = document.getElementById('padStateText');
  const soundBtn = document.getElementById('soundBtn');
  const soundIcon = document.getElementById('soundIcon');
  const soundLabel = document.getElementById('soundLabel');
  const pauseBtn = document.getElementById('pauseBtn');
  const pauseIcon = document.getElementById('pauseIcon');
  const pauseLabel = document.getElementById('pauseLabel');
  const startBtn = document.getElementById('startBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const restartFromPauseBtn = document.getElementById('restartFromPauseBtn');
  const retryBtn = document.getElementById('retryBtn');

  // =========================================================================
  // 4. フレキシブルレイアウト ＆ 高DPIボードサイズ計算 ＆ タッチパッド表示管理
  // =========================================================================
  let currentDpr = 1;
  let currentLayoutMode = '';

  function syncBoardCanvasResolution() {
    const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
    const targetW = Math.round(BOARD_W * dpr);
    const targetH = Math.round(BOARD_H * dpr);
    if (boardCanvas.width !== targetW || boardCanvas.height !== targetH || currentDpr !== dpr) {
      currentDpr = dpr;
      boardCanvas.width = targetW;
      boardCanvas.height = targetH;
    }
    ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
  }

  function isTouchCapableDevice() {
    return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  }

  function loadPadPreference() {
    if (ttlsStore) {
      const saved = ttlsStore.getString('touch_pad', '', { legacyKeys: [STORAGE_PAD_KEY] });
      if (saved === 'on') return true;
      if (saved === 'off') return false;
    }
    try {
      const saved = localStorage.getItem(STORAGE_PAD_KEY);
      if (saved === 'on') return true;
      if (saved === 'off') return false;
    } catch (_) {}
    return isTouchCapableDevice() || window.innerWidth <= 820;
  }

  let showTouchPad = loadPadPreference();

  function applyPadVisibility(save = false) {
    appShell.classList.toggle('pad-visible', showTouchPad);
    padBtn.classList.toggle('active', showTouchPad);
    padStateText.textContent = showTouchPad ? 'ON' : 'OFF';
    if (save) {
      if (ttlsStore) {
        ttlsStore.setString('touch_pad', showTouchPad ? 'on' : 'off');
      } else {
        try { localStorage.setItem(STORAGE_PAD_KEY, showTouchPad ? 'on' : 'off'); } catch (_) {}
      }
    }
    fitBoard();
    requestAnimationFrame(fitBoard);
  }

  function calcStageSize(maxW, maxH, capH = 920) {
    const stagePad = 10; // board-stage padding 5px * 2
    const availW = Math.max(120, maxW);
    const availH = Math.max(220, Math.min(maxH, capH));

    let stageH = Math.floor(availH);
    let stageW = Math.floor((stageH - stagePad) / 2) + stagePad;

    if (stageW > availW) {
      stageW = Math.floor(availW);
      stageH = Math.floor((stageW - stagePad) * 2) + stagePad;
    }

    return {
      w: Math.max(110, stageW),
      h: Math.max(210, stageH)
    };
  }

  function fitBoard() {
    syncBoardCanvasResolution();

    const cs = getComputedStyle(appShell);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const rowGap = parseFloat(cs.rowGap) || 6;

    const innerW = appShell.clientWidth - padX;
    const innerH = appShell.clientHeight - padY;
    if (innerW <= 0 || innerH <= 0) return;

    // スマホ横持ちなどの低身長環境フラグを先に適用（タッチパッド1行化の高さを反映するため）
    const isCompactLandscape = innerH <= 540 && innerW >= 540;
    appShell.classList.toggle('compact-landscape', isCompactLandscape);

    const topBarH = topBar.offsetHeight || 34;
    const padWrapH = showTouchPad ? (touchPadWrap.offsetHeight || (isCompactLandscape ? 38 : 82)) : 0;
    const baseGaps = showTouchPad ? rowGap * 2 : rowGap;
    const mainAvailH = Math.max(180, innerH - topBarH - padWrapH - baseGaps);

    // 1) 3カラム (layout-wide) 候補を評価
    const sideW = isCompactLandscape
      ? Math.round(Math.min(156, Math.max(112, innerW * 0.19)))
      : Math.round(Math.min(196, Math.max(144, innerW * 0.19)));
    const wideGap = innerW >= 920 ? 18 : 12;
    const wideAvailW = innerW - sideW * 2 - wideGap * 2;
    const canUseWide =
      (isCompactLandscape && wideAvailW >= 150) ||
      (!isCompactLandscape && innerW >= 720 && wideAvailW >= 240);

    let chosenMode = 'layout-side-rail';
    let stage = { w: 240, h: 480 };
    let railW = 92;

    if (canUseWide) {
      chosenMode = 'layout-wide';
      stage = calcStageSize(wideAvailW, mainAvailH, 920);
      appShell.style.setProperty('--side-w', `${sideW}px`);
      appShell.style.setProperty('--wide-gap', `${wideGap}px`);
    } else {
      // 2) 2カラム (layout-side-rail: 盤面＋右サイドレール) vs 3) 1カラム (layout-top-hud: 上HUD＋盤面フル幅)
      const railGap = 6;
      const minRailW = Math.round(Math.min(112, Math.max(76, innerW * 0.22)));
      const maxRailW = Math.round(Math.min(156, Math.max(118, innerW * 0.34)));

      const sideStage = calcStageSize(Math.max(120, innerW - minRailW - railGap), mainAvailH, 860);

      const measuredHudH = mobileHud.offsetHeight > 0 ? mobileHud.offsetHeight : 54;
      const topStage = calcStageSize(innerW, Math.max(180, mainAvailH - measuredHudH - rowGap), 860);

      // 超極細画面または超縦長画面（上HUDにした方が盤面が明確に大きくなる場合）のみ1カラムを採用
      const preferTopHud = innerW < 300 || (topStage.w > sideStage.w + 14);

      if (preferTopHud) {
        chosenMode = 'layout-top-hud';
        stage = topStage;
      } else {
        chosenMode = 'layout-side-rail';
        stage = sideStage;
        // 残った横幅を右サイドレールに配分して画面幅を無駄なく活用
        const remainW = innerW - stage.w - railGap;
        railW = Math.round(Math.min(maxRailW, Math.max(minRailW, remainW)));
        appShell.style.setProperty('--rail-w', `${railW}px`);
      }
    }

    if (currentLayoutMode !== chosenMode) {
      appShell.classList.remove('layout-wide', 'layout-side-rail', 'layout-top-hud');
      appShell.classList.add(chosenMode);
      currentLayoutMode = chosenMode;
    }

    appShell.classList.toggle('rail-compact', chosenMode === 'layout-side-rail' && mainAvailH < 460);

    boardStage.style.width = `${stage.w}px`;
    boardStage.style.height = `${stage.h}px`;
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => fitBoard());
    ro.observe(appShell);
  }
  window.addEventListener('resize', fitBoard);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitBoard);
  }
  window.addEventListener('orientationchange', () => setTimeout(fitBoard, 120));

  // =========================================================================
  // 5. ゲーム状態
  // =========================================================================
  let state = 'TITLE'; // TITLE | PLAYING | PAUSED | GAMEOVER
  let board = createEmptyBoard();
  let bag = [];
  let nextQueue = [];
  let current = null;
  let holdType = null;
  let holdUsed = false;

  let score = 0;
  let bestScore = loadBestScore();
  let level = 1;
  let lines = 0;
  let combo = -1;
  let maxCombo = 0;
  let backToBack = false;
  let tetrisCount = 0;
  let lastActionWasRotate = false;
  let runStartTime = 0;

  let gravityTimer = 0;
  let lockTimer = 0;
  let lockResetCount = 0;
  let lastTimestamp = 0;

  // 演出用
  let particles = [];
  let popups = [];
  let gestureRipples = [];
  let hardDropTrail = null;
  let shakeTimer = 0;

  // キーボード・ボタン長押し（DAS / ARR）
  const heldKeys = { left: false, right: false, down: false };
  let moveDir = 0;
  let dasTimer = 0;
  let arrTimer = 0;
  let softDropTimer = 0;

  function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  function loadBestScore() {
    if (ttlsStore) {
      return ttlsStore.getNumber('best_score', 0, { legacyKeys: [STORAGE_BEST_KEY] });
    }
    try {
      return parseInt(localStorage.getItem(STORAGE_BEST_KEY) || '0', 10) || 0;
    } catch (_) {
      return 0;
    }
  }

  function saveBestScore(val) {
    if (ttlsStore) {
      ttlsStore.setNumber('best_score', val);
      return;
    }
    try { localStorage.setItem(STORAGE_BEST_KEY, String(val)); } catch (_) {}
  }

  function refillBag() {
    const nextBag = PIECE_TYPES.slice();
    for (let i = nextBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nextBag[i], nextBag[j]] = [nextBag[j], nextBag[i]];
    }
    bag.push(...nextBag);
  }

  function popNextType() {
    while (nextQueue.length < 5) {
      if (bag.length === 0) refillBag();
      nextQueue.push(bag.shift());
    }
    const type = nextQueue.shift();
    while (nextQueue.length < 5) {
      if (bag.length === 0) refillBag();
      nextQueue.push(bag.shift());
    }
    return type;
  }

  function getGravityInterval(lv) {
    const clamped = Math.min(20, Math.max(1, lv));
    const seconds = Math.pow(0.8 - (clamped - 1) * 0.007, clamped - 1);
    return Math.max(45, seconds * 1000);
  }

  // =========================================================================
  // 6. 衝突判定・移動・SRS回転・ホールド・ロック
  // =========================================================================
  function getCells(piece, ox = 0, oy = 0, rot = piece.rot) {
    return SHAPES[piece.type][rot].map(([cx, cy]) => [piece.x + cx + ox, piece.y + cy + oy]);
  }

  function isValidPosition(piece, ox = 0, oy = 0, rot = piece.rot) {
    const cells = getCells(piece, ox, oy, rot);
    for (const [x, y] of cells) {
      if (x < 0 || x >= COLS || y >= ROWS) return false;
      if (y >= 0 && board[y][x] !== null) return false;
    }
    return true;
  }

  function isGrounded(piece) {
    return !isValidPosition(piece, 0, 1, piece.rot);
  }

  function getGhostY(piece) {
    let dy = 0;
    while (isValidPosition(piece, 0, dy + 1, piece.rot)) {
      dy++;
    }
    return piece.y + dy;
  }

  function spawnPiece(forcedType = null) {
    const type = forcedType || popNextType();
    const piece = { type, rot: 0, x: 3, y: 0 };

    if (!isValidPosition(piece)) {
      piece.y = -1;
      if (!isValidPosition(piece)) {
        current = piece;
        triggerGameOver();
        return false;
      }
    }

    current = piece;
    gravityTimer = 0;
    lockTimer = 0;
    lockResetCount = 0;
    lastActionWasRotate = false;
    renderPreviews();
    return true;
  }

  function resetLockTimerIfGrounded() {
    if (current && isGrounded(current) && lockResetCount < MAX_LOCK_RESETS) {
      lockTimer = 0;
      lockResetCount++;
    }
  }

  function tryMove(dx, dy, fromSoftDrop = false) {
    if (!current || state !== 'PLAYING') return false;
    if (isValidPosition(current, dx, dy, current.rot)) {
      current.x += dx;
      current.y += dy;
      lastActionWasRotate = false;
      if (dx !== 0) {
        sfx.move();
        resetLockTimerIfGrounded();
      } else if (dy > 0) {
        if (fromSoftDrop) {
          score += 1;
          sfx.softDrop();
          updateHUD();
        }
        lockTimer = 0;
      }
      return true;
    }
    return false;
  }

  function tryRotate(dir) {
    if (!current || state !== 'PLAYING') return false;
    const fromRot = current.rot;
    const toRot = (fromRot + dir + 4) % 4;
    const kickKey = `${fromRot}>${toRot}`;
    const kicks = current.type === 'I'
      ? I_KICKS[kickKey]
      : current.type === 'O'
        ? [[0, 0]]
        : JLSTZ_KICKS[kickKey];

    for (const [kx, ky] of kicks) {
      if (isValidPosition(current, kx, ky, toRot)) {
        current.x += kx;
        current.y += ky;
        current.rot = toRot;
        lastActionWasRotate = true;
        sfx.rotate();
        resetLockTimerIfGrounded();
        return true;
      }
    }
    return false;
  }

  function performHardDrop() {
    if (!current || state !== 'PLAYING') return;
    const startY = current.y;
    const targetY = getGhostY(current);
    const dropDist = targetY - startY;
    if (dropDist > 0) {
      const cells = getCells(current);
      hardDropTrail = {
        color: COLORS[current.type].light,
        cells: cells.map(([x, y]) => ({ x, y1: y, y2: y + dropDist })),
        alpha: 0.45
      };
      current.y = targetY;
      score += dropDist * 2;
      lastActionWasRotate = false;
    }
    sfx.hardDrop();
    triggerShake(3);
    lockCurrentPiece();
  }

  function performHold() {
    if (!current || state !== 'PLAYING' || holdUsed) return false;
    const prevHold = holdType;
    holdType = current.type;
    holdUsed = true;
    sfx.hold();
    if (prevHold) {
      spawnPiece(prevHold);
    } else {
      spawnPiece();
    }
    renderPreviews();
    return true;
  }

  function detectTSpin(piece) {
    if (piece.type !== 'T' || !lastActionWasRotate) return false;
    const cx = piece.x + 1;
    const cy = piece.y + 1;
    const corners = [
      [cx - 1, cy - 1],
      [cx + 1, cy - 1],
      [cx - 1, cy + 1],
      [cx + 1, cy + 1]
    ];
    let blocked = 0;
    for (const [x, y] of corners) {
      if (x < 0 || x >= COLS || y < 0 || y >= ROWS || board[y][x] !== null) {
        blocked++;
      }
    }
    return blocked >= 3;
  }

  function lockCurrentPiece() {
    if (!current) return;
    const tSpin = detectTSpin(current);
    const cells = getCells(current);
    let lockedAboveVisible = true;

    for (const [x, y] of cells) {
      if (y >= HIDDEN_ROWS) lockedAboveVisible = false;
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
        board[y][x] = current.type;
      }
    }

    if (lockedAboveVisible) {
      triggerGameOver();
      return;
    }

    const clearedRows = [];
    for (let r = 0; r < ROWS; r++) {
      if (board[r].every(cell => cell !== null)) {
        clearedRows.push(r);
      }
    }

    if (clearedRows.length > 0) {
      for (const r of clearedRows) {
        const visualRow = r - HIDDEN_ROWS;
        if (visualRow >= 0) {
          for (let c = 0; c < COLS; c++) {
            const cellType = board[r][c];
            const col = COLORS[cellType] ? COLORS[cellType].light : '#ffffff';
            spawnBurst(c * CELL + CELL / 2, visualRow * CELL + CELL / 2, col, 4);
          }
        }
      }

      for (let i = clearedRows.length - 1; i >= 0; i--) {
        board.splice(clearedRows[i], 1);
      }
      while (board.length < ROWS) {
        board.unshift(Array(COLS).fill(null));
      }

      const cleared = clearedRows.length;
      combo++;
      if (combo > maxCombo) maxCombo = combo;

      const isPerfectClear = board.every(row => row.every(cell => cell === null));
      const isDifficult = cleared === 4 || tSpin;
      let basePts = 0;
      let label = '';

      if (tSpin) {
        const tSpinTable = [400, 800, 1200, 1600];
        basePts = tSpinTable[cleared] || 400;
        const names = ['', 'T-SPIN SINGLE!', 'T-SPIN DOUBLE!', 'T-SPIN TRIPLE!'];
        label = names[cleared] || 'T-SPIN!';
      } else {
        const lineTable = [0, 100, 300, 500, 800];
        basePts = lineTable[cleared] || 0;
        const names = ['', 'SINGLE', 'DOUBLE', 'TRIPLE', 'TETRIS!'];
        label = names[cleared] || '';
      }

      let gained = basePts * level;
      if (isDifficult && backToBack) {
        gained = Math.round(gained * 1.5);
        label = 'B2B ' + label;
      }
      if (combo > 0) {
        gained += 50 * combo * level;
      }
      if (isPerfectClear) {
        gained += 1800 * level;
        label = 'PERFECT CLEAR!';
      }

      backToBack = isDifficult;
      if (cleared === 4) tetrisCount++;

      score += gained;
      lines += cleared;

      const prevLevel = level;
      level = Math.floor(lines / 10) + 1;

      sfx.clear(cleared, isDifficult || isPerfectClear);
      if (cleared >= 4 || tSpin || isPerfectClear) {
        triggerShake(6);
      }

      addPopup(label, `+${gained.toLocaleString()}`, isDifficult || isPerfectClear ? '#fbbf24' : '#38bdf8');
      if (combo >= 1) {
        addPopup(`${combo + 1} COMBO!`, '', '#34d399', 26);
      }

      if (level > prevLevel) {
        sfx.levelUp();
        addPopup(`LEVEL ${level}!`, 'SPEED UP', '#c084fc', -34);
        GaTracker.track('level_up', {
          level: level,
          lines: lines,
          score: score
        });
      }
    } else {
      combo = -1;
      sfx.lock();
      if (tSpin) {
        const pts = 400 * level;
        score += pts;
        addPopup('T-SPIN!', `+${pts}`, '#c084fc');
      }
    }

    if (score > bestScore) {
      bestScore = score;
      saveBestScore(bestScore);
    }

    holdUsed = false;
    updateHUD();
    spawnPiece();
  }

  // =========================================================================
  // 7. エフェクト（パーティクル・ポップアップ・ジェスチャーリップル）
  // =========================================================================
  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 3.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: 3 + Math.random() * 4,
        color,
        life: 1.0
      });
    }
  }

  function addPopup(title, sub, color = '#38bdf8', offsetY = 0) {
    popups.push({
      title,
      sub,
      color,
      y: BOARD_H * 0.42 + offsetY,
      life: 1.0
    });
  }

  function addGestureRipple(clientX, clientY, label, color = '#38bdf8') {
    const rect = boardCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((clientX - rect.left) / rect.width) * BOARD_W;
    const y = ((clientY - rect.top) / rect.height) * BOARD_H;
    gestureRipples.push({
      x: Math.max(24, Math.min(BOARD_W - 24, x)),
      y: Math.max(24, Math.min(BOARD_H - 24, y)),
      label,
      color,
      life: 1.0
    });
  }

  function triggerShake(px) {
    shakeTimer = 90;
    const dx = (Math.random() - 0.5) * px * 2;
    const dy = px * 0.8;
    boardStage.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  }

  // =========================================================================
  // 8. ゲームライフサイクル
  // =========================================================================
  function updateHUD() {
    scoreVal.textContent = score.toLocaleString();
    bestVal.textContent = bestScore.toLocaleString();
    levelVal.textContent = String(level);
    linesVal.textContent = String(lines);

    mScore.textContent = score.toLocaleString();
    mLevel.textContent = String(level);
    mLines.textContent = String(lines);
  }

  function startGame(source = 'start_btn') {
    sfx.ensure();
    board = createEmptyBoard();
    bag = [];
    nextQueue = [];
    holdType = null;
    holdUsed = false;
    score = 0;
    level = 1;
    lines = 0;
    combo = -1;
    maxCombo = 0;
    backToBack = false;
    tetrisCount = 0;
    particles = [];
    popups = [];
    gestureRipples = [];
    hardDropTrail = null;
    heldKeys.left = false;
    heldKeys.right = false;
    heldKeys.down = false;
    moveDir = 0;
    activeGesture = null;

    runStartTime = performance.now();
    state = 'PLAYING';
    titleOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    pauseIcon.textContent = '⏸';
    pauseLabel.textContent = 'PAUSE';

    updateHUD();
    spawnPiece();

    GaTracker.track('game_start', {
      trigger: source
    });
  }

  function togglePause() {
    if (state === 'PLAYING') {
      state = 'PAUSED';
      activeGesture = null;
      pauseOverlay.classList.remove('hidden');
      pauseIcon.textContent = '▶';
      pauseLabel.textContent = 'RESUME';
    } else if (state === 'PAUSED') {
      state = 'PLAYING';
      pauseOverlay.classList.add('hidden');
      pauseIcon.textContent = '⏸';
      pauseLabel.textContent = 'PAUSE';
      lastTimestamp = performance.now();
    }
  }

  function triggerGameOver() {
    state = 'GAMEOVER';
    activeGesture = null;
    sfx.gameOver();
    triggerShake(7);

    const isNewRecord = score > 0 && score >= bestScore;
    if (score > bestScore) {
      bestScore = score;
      saveBestScore(bestScore);
    }
    updateHUD();

    finalScore.textContent = score.toLocaleString();
    finalBest.textContent = bestScore.toLocaleString();
    finalLines.textContent = String(lines);
    finalLevel.textContent = String(level);
    newRecordBadge.classList.toggle('hidden', !isNewRecord);
    gameOverOverlay.classList.remove('hidden');

    const playTimeSec = Math.round((performance.now() - runStartTime) / 1000);
    GaTracker.track('game_over', {
      score: score,
      best_score: bestScore,
      lines: lines,
      level: level,
      max_combo: maxCombo + 1,
      tetris_count: tetrisCount,
      play_time_sec: playTimeSec
    });
    if (window.ScoreAPI && score > 0) {
      window.ScoreAPI.recordAndNotify({
        gameId: 'ttls',
        score: score,
        order: 'desc',
        meta: {
          lines: lines,
          level: level,
          maxCombo: maxCombo + 1
        }
      });
    }
  }

  // =========================================================================
  // 9. 描画処理
  // =========================================================================
  function drawBlock(targetCtx, x, y, size, type, alpha = 1) {
    const pal = COLORS[type];
    if (!pal) return;
    const pad = Math.max(1, Math.floor(size * 0.06));
    const bx = x + pad;
    const by = y + pad;
    const bs = size - pad * 2;

    targetCtx.save();
    targetCtx.globalAlpha = alpha;

    targetCtx.fillStyle = pal.main;
    targetCtx.fillRect(bx, by, bs, bs);

    const bevel = Math.max(2, Math.floor(bs * 0.16));
    targetCtx.fillStyle = pal.light;
    targetCtx.beginPath();
    targetCtx.moveTo(bx, by);
    targetCtx.lineTo(bx + bs, by);
    targetCtx.lineTo(bx + bs - bevel, by + bevel);
    targetCtx.lineTo(bx + bevel, by + bevel);
    targetCtx.lineTo(bx + bevel, by + bs - bevel);
    targetCtx.lineTo(bx, by + bs);
    targetCtx.closePath();
    targetCtx.fill();

    targetCtx.fillStyle = pal.dark;
    targetCtx.beginPath();
    targetCtx.moveTo(bx + bs, by);
    targetCtx.lineTo(bx + bs, by + bs);
    targetCtx.lineTo(bx, by + bs);
    targetCtx.lineTo(bx + bevel, by + bs - bevel);
    targetCtx.lineTo(bx + bs - bevel, by + bs - bevel);
    targetCtx.lineTo(bx + bs - bevel, by + bevel);
    targetCtx.closePath();
    targetCtx.fill();

    targetCtx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    targetCtx.fillRect(bx + bevel, by + bevel, bs - bevel * 2, Math.max(2, (bs - bevel * 2) * 0.35));

    targetCtx.restore();
  }

  function drawGhostBlock(x, y, size, type) {
    const pal = COLORS[type];
    const pad = 2;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = pal.light;
    ctx.globalAlpha = 0.48;
    ctx.lineWidth = 2;
    ctx.fillRect(x + pad, y + pad, size - pad * 2, size - pad * 2);
    ctx.strokeRect(x + pad + 1, y + pad + 1, size - pad * 2 - 2, size - pad * 2 - 2);
    ctx.restore();
  }

  function drawMiniPiece(targetCtx, width, height, type, blockSize, centerY = null) {
    if (!type) return;
    const shape = SHAPES[type][0];
    let minX = 4, maxX = 0, minY = 4, maxY = 0;
    for (const [cx, cy] of shape) {
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
    }
    const pieceW = (maxX - minX + 1) * blockSize;
    const pieceH = (maxY - minY + 1) * blockSize;
    const startX = (width - pieceW) / 2;
    const startY = centerY !== null ? centerY - pieceH / 2 : (height - pieceH) / 2;

    for (const [cx, cy] of shape) {
      drawBlock(
        targetCtx,
        startX + (cx - minX) * blockSize,
        startY + (cy - minY) * blockSize,
        blockSize,
        type
      );
    }
  }

  function renderPreviews() {
    holdCtx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
    drawMiniPiece(holdCtx, holdCanvas.width, holdCanvas.height, holdType, 20);
    holdBox.classList.toggle('locked', holdUsed);
    mobileHoldCard.style.opacity = holdUsed ? '0.5' : '1';

    mobileHoldCtx.clearRect(0, 0, mobileHoldCanvas.width, mobileHoldCanvas.height);
    drawMiniPiece(mobileHoldCtx, mobileHoldCanvas.width, mobileHoldCanvas.height, holdType, 11);

    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    for (let i = 0; i < 3; i++) {
      const t = nextQueue[i];
      if (t) {
        drawMiniPiece(nextCtx, nextCanvas.width, nextCanvas.height, t, i === 0 ? 20 : 17, 36 + i * 66);
      }
    }

    mobileNextCtx.clearRect(0, 0, mobileNextCanvas.width, mobileNextCanvas.height);
    if (nextQueue[0]) {
      drawMiniPiece(mobileNextCtx, mobileNextCanvas.width, mobileNextCanvas.height, nextQueue[0], 11);
    }
  }

  function renderBoard() {
    ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
    ctx.fillStyle = '#060b16';
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * CELL + 0.5, 0);
      ctx.lineTo(c * CELL + 0.5, BOARD_H);
      ctx.stroke();
    }
    for (let r = 1; r < VISIBLE_ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * CELL + 0.5);
      ctx.lineTo(BOARD_W, r * CELL + 0.5);
      ctx.stroke();
    }

    if (hardDropTrail) {
      ctx.save();
      ctx.fillStyle = hardDropTrail.color;
      ctx.globalAlpha = hardDropTrail.alpha;
      for (const seg of hardDropTrail.cells) {
        const topY = Math.max(0, (seg.y1 - HIDDEN_ROWS) * CELL);
        const botY = (seg.y2 - HIDDEN_ROWS + 1) * CELL;
        ctx.fillRect(seg.x * CELL + 3, topY, CELL - 6, Math.max(0, botY - topY));
      }
      ctx.restore();
    }

    for (let r = HIDDEN_ROWS; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = board[r][c];
        if (cell) {
          drawBlock(ctx, c * CELL, (r - HIDDEN_ROWS) * CELL, CELL, cell);
        }
      }
    }

    if (current && (state === 'PLAYING' || state === 'PAUSED')) {
      const ghostY = getGhostY(current);
      const ghostOffset = ghostY - current.y;
      if (ghostOffset > 0) {
        for (const [x, y] of getCells(current, 0, ghostOffset)) {
          if (y >= HIDDEN_ROWS) {
            drawGhostBlock(x * CELL, (y - HIDDEN_ROWS) * CELL, CELL, current.type);
          }
        }
      }

      const lockPulse = isGrounded(current) && lockTimer > LOCK_DELAY_MS * 0.4
        ? 0.78 + 0.22 * Math.sin(performance.now() * 0.03)
        : 1;

      for (const [x, y] of getCells(current)) {
        if (y >= HIDDEN_ROWS) {
          drawBlock(ctx, x * CELL, (y - HIDDEN_ROWS) * CELL, CELL, current.type, lockPulse);
        }
      }
    }

    // ジェスチャー視覚フィードバック（リップル＋アイコン）
    for (const r of gestureRipples) {
      ctx.save();
      const progress = 1 - r.life;
      const radius = 14 + progress * 24;
      ctx.globalAlpha = Math.max(0, r.life * 0.7);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = Math.max(0, r.life);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 18px Inter, "Noto Sans JP", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.label, r.x, r.y);
      ctx.restore();
    }

    // パーティクル
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }

    // ポップアップテキスト
    for (const pop of popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life * 1.4);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '900 22px Inter, "Noto Sans JP", sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
      ctx.strokeText(pop.title, BOARD_W / 2, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.title, BOARD_W / 2, pop.y);

      if (pop.sub) {
        ctx.font = '800 14px Inter, "Noto Sans JP", sans-serif';
        ctx.strokeText(pop.sub, BOARD_W / 2, pop.y + 20);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(pop.sub, BOARD_W / 2, pop.y + 20);
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // 10. メインループ
  // =========================================================================
  function update(dt) {
    if (shakeTimer > 0) {
      shakeTimer -= dt;
      if (shakeTimer <= 0) {
        boardStage.style.transform = '';
      }
    }

    if (hardDropTrail) {
      hardDropTrail.alpha -= dt * 0.0028;
      if (hardDropTrail.alpha <= 0) hardDropTrail = null;
    }

    for (let i = gestureRipples.length - 1; i >= 0; i--) {
      gestureRipples[i].life -= dt * 0.0036;
      if (gestureRipples[i].life <= 0) gestureRipples.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.life -= dt * 0.0022;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= dt * 0.032;
      pop.life -= dt * 0.0011;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    if (state !== 'PLAYING' || !current) return;

    if (moveDir !== 0) {
      dasTimer += dt;
      if (dasTimer >= DAS_MS) {
        arrTimer += dt;
        while (arrTimer >= ARR_MS) {
          arrTimer -= ARR_MS;
          if (!tryMove(moveDir, 0)) break;
        }
      }
    }

    if (heldKeys.down) {
      softDropTimer += dt;
      while (softDropTimer >= SOFT_DROP_MS) {
        softDropTimer -= SOFT_DROP_MS;
        if (!tryMove(0, 1, true)) break;
      }
    }

    if (isGrounded(current)) {
      lockTimer += dt;
      if (lockTimer >= LOCK_DELAY_MS) {
        lockCurrentPiece();
      }
    } else {
      gravityTimer += dt;
      const interval = getGravityInterval(level);
      while (gravityTimer >= interval) {
        gravityTimer -= interval;
        if (!tryMove(0, 1, false)) {
          break;
        }
      }
    }
  }

  function loop(ts) {
    if (!lastTimestamp) lastTimestamp = ts;
    const dt = Math.min(100, ts - lastTimestamp);
    lastTimestamp = ts;

    update(dt);
    renderBoard();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // 11. 盤面上の直接スワイプ・フリック・タップ操作（Pointer Events）
  // =========================================================================
  let activeGesture = null;

  boardCanvas.addEventListener('pointerdown', (e) => {
    if (state !== 'PLAYING' || !e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    sfx.ensure();

    try { boardCanvas.setPointerCapture(e.pointerId); } catch (_) {}

    const cellPx = Math.max(18, (boardCanvas.clientWidth || 320) / COLS);
    activeGesture = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      anchorX: e.clientX,
      anchorY: e.clientY,
      startTime: performance.now(),
      cellPx: cellPx,
      movedX: 0,
      softDropActive: false,
      hasMoved: false
    };
  });

  boardCanvas.addEventListener('pointermove', (e) => {
    if (!activeGesture || e.pointerId !== activeGesture.pointerId || state !== 'PLAYING') return;
    e.preventDefault();

    const g = activeGesture;
    const now = performance.now();
    const elapsed = now - g.startTime;
    const totalDx = e.clientX - g.startX;
    const totalDy = e.clientY - g.startY;
    const dx = e.clientX - g.anchorX;
    const dy = e.clientY - g.anchorY;

    const stepX = Math.max(18, g.cellPx * 0.88);
    const stepY = Math.max(18, g.cellPx * 0.84);

    if (Math.hypot(totalDx, totalDy) >= 12) {
      g.hasMoved = true;
    }

    // 1) 左右スワイプ（連続移動）
    if (Math.abs(dx) >= stepX && (!g.softDropActive || Math.abs(dx) > Math.abs(dy))) {
      const steps = Math.trunc(dx / stepX);
      const dir = Math.sign(steps);
      for (let i = 0; i < Math.abs(steps); i++) {
        tryMove(dir, 0);
      }
      g.anchorX += steps * stepX;
      g.anchorY = e.clientY;
      g.movedX += Math.abs(steps);
      return;
    }

    // 2) 下ドラッグ（ソフトドロップ：150ms 以上の継続ドラッグで発動し、素早い下フリックと明確に分離）
    if (
      dy >= stepY &&
      (g.softDropActive || elapsed >= 150) &&
      Math.abs(dy) > Math.abs(dx) * 1.15
    ) {
      g.softDropActive = true;
      const steps = Math.trunc(dy / stepY);
      for (let i = 0; i < steps; i++) {
        tryMove(0, 1, true);
      }
      g.anchorY += steps * stepY;
      g.anchorX = e.clientX;
    }
  });

  function finishBoardGesture(e) {
    if (!activeGesture || e.pointerId !== activeGesture.pointerId) return;
    const g = activeGesture;
    activeGesture = null;

    if (state !== 'PLAYING') return;

    const elapsed = Math.max(1, performance.now() - g.startTime);
    const totalDx = e.clientX - g.startX;
    const totalDy = e.clientY - g.startY;
    const dist = Math.hypot(totalDx, totalDy);
    const flickThreshold = Math.max(38, g.cellPx * 1.35);
    const velocityY = Math.abs(totalDy) / elapsed;

    // 1) 素早い下フリック → ハードドロップ
    if (
      !g.softDropActive &&
      g.movedX <= 1 &&
      totalDy >= flickThreshold &&
      totalDy > Math.abs(totalDx) * 1.6 &&
      elapsed <= 260 &&
      velocityY >= 0.36
    ) {
      addGestureRipple(e.clientX, e.clientY, '⤓', '#38bdf8');
      performHardDrop();
      return;
    }

    // 2) 素早い上フリック → ホールド
    if (
      !g.softDropActive &&
      g.movedX === 0 &&
      totalDy <= -flickThreshold &&
      Math.abs(totalDy) > Math.abs(totalDx) * 1.6 &&
      elapsed <= 280 &&
      velocityY >= 0.34
    ) {
      if (performHold()) {
        addGestureRipple(e.clientX, e.clientY, 'HOLD', '#c084fc');
      }
      return;
    }

    // 3) タップ → 回転（盤面の左1/3は左回転、中央〜右2/3は右回転）
    if (!g.hasMoved && !g.softDropActive && g.movedX === 0 && dist < 14 && elapsed < 280) {
      const rect = boardCanvas.getBoundingClientRect();
      const relX = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
      if (relX < 0.34) {
        if (tryRotate(-1)) {
          addGestureRipple(e.clientX, e.clientY, '↺', '#f472b6');
        }
      } else {
        if (tryRotate(1)) {
          addGestureRipple(e.clientX, e.clientY, '↻', '#38bdf8');
        }
      }
    }
  }

  boardCanvas.addEventListener('pointerup', finishBoardGesture);
  boardCanvas.addEventListener('pointercancel', (e) => {
    if (activeGesture && e.pointerId === activeGesture.pointerId) {
      activeGesture = null;
    }
  });

  // HOLD枠（サイドレール・デスクトップ・モバイルHUDすべて）タップでホールド可能に
  holdBox.addEventListener('pointerdown', (e) => {
    if (state !== 'PLAYING') return;
    e.preventDefault();
    performHold();
  });

  mobileHoldCard.addEventListener('pointerdown', (e) => {
    if (state !== 'PLAYING') return;
    e.preventDefault();
    performHold();
  });

  // =========================================================================
  // 12. キーボード ＆ オンスクリーンボタン入力
  // =========================================================================
  function setHorizontalInput(dir, pressed) {
    if (dir === -1) heldKeys.left = pressed;
    if (dir === 1) heldKeys.right = pressed;

    if (pressed) {
      moveDir = dir;
      dasTimer = 0;
      arrTimer = 0;
      tryMove(dir, 0);
    } else {
      if (heldKeys.left && !heldKeys.right) {
        moveDir = -1;
        dasTimer = 0;
        arrTimer = 0;
      } else if (heldKeys.right && !heldKeys.left) {
        moveDir = 1;
        dasTimer = 0;
        arrTimer = 0;
      } else {
        moveDir = 0;
      }
    }
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;

    if (state === 'TITLE' && (code === 'Space' || code === 'Enter')) {
      e.preventDefault();
      startGame('keyboard');
      return;
    }
    if (state === 'GAMEOVER' && (code === 'Space' || code === 'Enter')) {
      e.preventDefault();
      startGame('keyboard_retry');
      return;
    }
    if (code === 'KeyP' || code === 'Escape') {
      if (state === 'PLAYING' || state === 'PAUSED') {
        e.preventDefault();
        togglePause();
      }
      return;
    }
    if (state === 'PAUSED' && (code === 'Space' || code === 'Enter')) {
      e.preventDefault();
      togglePause();
      return;
    }

    if (state !== 'PLAYING') return;

    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(code)) {
      e.preventDefault();
    }

    if (e.repeat) return;

    switch (code) {
      case 'ArrowLeft':
      case 'KeyA':
        setHorizontalInput(-1, true);
        break;
      case 'ArrowRight':
      case 'KeyD':
        setHorizontalInput(1, true);
        break;
      case 'ArrowDown':
      case 'KeyS':
        heldKeys.down = true;
        softDropTimer = 0;
        tryMove(0, 1, true);
        break;
      case 'ArrowUp':
      case 'KeyX':
      case 'KeyW':
        tryRotate(1);
        break;
      case 'KeyZ':
        tryRotate(-1);
        break;
      case 'Space':
        performHardDrop();
        break;
      case 'KeyC':
      case 'ShiftLeft':
      case 'ShiftRight':
        performHold();
        break;
    }
  });

  window.addEventListener('keyup', (e) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        setHorizontalInput(-1, false);
        break;
      case 'ArrowRight':
      case 'KeyD':
        setHorizontalInput(1, false);
        break;
      case 'ArrowDown':
      case 'KeyS':
        heldKeys.down = false;
        break;
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'PLAYING') {
      heldKeys.left = false;
      heldKeys.right = false;
      heldKeys.down = false;
      moveDir = 0;
      activeGesture = null;
      togglePause();
    }
  });

  function bindHoldButton(el, onStart, onEnd) {
    let activePointerId = null;

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      activePointerId = e.pointerId;
      el.classList.add('pressed');
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      onStart();
    });

    const release = (e) => {
      if (activePointerId !== null && e.pointerId !== activePointerId) return;
      activePointerId = null;
      el.classList.remove('pressed');
      if (onEnd) onEnd();
    };

    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
  }

  function bindTapButton(el, action) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.classList.add('pressed');
      action();
    });
    const release = () => el.classList.remove('pressed');
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  }

  bindHoldButton(
    document.getElementById('btnLeft'),
    () => setHorizontalInput(-1, true),
    () => setHorizontalInput(-1, false)
  );
  bindHoldButton(
    document.getElementById('btnRight'),
    () => setHorizontalInput(1, true),
    () => setHorizontalInput(1, false)
  );
  bindHoldButton(
    document.getElementById('btnDown'),
    () => {
      heldKeys.down = true;
      softDropTimer = 0;
      tryMove(0, 1, true);
    },
    () => {
      heldKeys.down = false;
    }
  );
  bindTapButton(document.getElementById('btnRotR'), () => tryRotate(1));
  bindTapButton(document.getElementById('btnRotL'), () => tryRotate(-1));
  bindTapButton(document.getElementById('btnHardDrop'), () => performHardDrop());
  bindTapButton(document.getElementById('btnHold'), () => performHold());

  // UIボタン
  padBtn.addEventListener('click', () => {
    showTouchPad = !showTouchPad;
    applyPadVisibility(true);
  });

  const bindTtlsAction =
    window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
      ? window.PAudioUI.bindAction
      : (el, fn) => el && el.addEventListener('click', fn);
  bindTtlsAction(startBtn, () => startGame('title_button'));
  bindTtlsAction(retryBtn, () => startGame('retry_button'));
  bindTtlsAction(resumeBtn, () => togglePause(), { cooldownMs: 200 });
  bindTtlsAction(restartFromPauseBtn, () => startGame('pause_restart'));
  bindTtlsAction(pauseBtn, () => togglePause(), { cooldownMs: 200 });

  function syncSoundUI() {
    soundIcon.textContent = sfx.enabled ? '🔊' : '🔇';
    soundLabel.textContent = sfx.enabled ? 'ON' : 'OFF';
    soundBtn.setAttribute('aria-pressed', sfx.enabled ? 'true' : 'false');
  }
  syncSoundUI();
  bindTtlsAction(soundBtn, () => {
    sfx.enabled = !sfx.enabled;
    syncSoundUI();
  }, { cooldownMs: 180 });
  if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
    window.PAudioUI.bindPortalBackLinks('tetris');
  }

  // 多言語辞書 ＆ 切替トグル
  const TTLS_DICT = {
    ja: {
      _pageTitle: 'テトリス | ブラウザゲームコレクション',
      _metaDesc: 'SRS回転・ゴースト・ホールド・ネクスト表示・盤面スワイプ＆フリック操作対応のフレキシブルデザイン本格ブラウザテトリス。',
      hold_badge: 'C / ↑フリック',
      tap_hold: 'タップでホールド',
      title_desc: '盤面を直接スワイプ＆フリック操作可能！<br />T-Spin・Back-to-Back・コンボ対応',
      chip_tap: '👆 タップ: 回転',
      chip_swipe: '↔ スワイプ: 移動',
      chip_down: '⬇ フリック: 落下',
      chip_up: '⬆ フリック: HOLD',
      start_btn: 'ゲームスタート',
      pause_title: '一時停止中',
      pause_desc: '再開ボタンまたはスペースで戻ります',
      resume_btn: 'ゲーム再開',
      restart_btn: '最初からやり直す',
      retry_btn: 'もう一度プレイ',
      k_move: '左右移動',
      k_soft: 'ソフトドロップ',
      k_hard: 'ハードドロップ',
      k_rot: '右 / 左回転',
      k_hold: 'ホールド',
      g_tap: '盤面タップ',
      g_tap_v: '左:↺ / 右:↻',
      g_swipe: '左右スワイプ',
      g_swipe_v: '連続移動',
      g_down: '下ドラッグ / フリック',
      g_down_v: '落下 / 即落',
      g_up: '上フリック',
      g_up_v: 'ホールド',
      t_rotl: '左回転',
      t_rotr: '右回転',
      t_left: '左',
      t_down: '下',
      t_right: '右'
    },
    en: {
      _pageTitle: 'Tetris NEO | Browser Game Collection',
      _metaDesc: 'Authentic browser Tetris with SRS rotation, Ghost, Hold, T-Spin & Combo scoring, and direct board swipe/flick gestures.',
      hold_badge: 'C / ↑ Flick',
      tap_hold: 'Tap to Hold',
      title_desc: 'Swipe & flick directly on the board!<br />Supports T-Spin, Back-to-Back & Combos',
      chip_tap: '👆 Tap: Rotate',
      chip_swipe: '↔ Swipe: Move',
      chip_down: '⬇ Flick: Drop',
      chip_up: '⬆ Flick: HOLD',
      start_btn: 'Start Game',
      pause_title: 'Paused',
      pause_desc: 'Click Resume or press Space to continue',
      resume_btn: 'Resume',
      restart_btn: 'Restart',
      retry_btn: 'Play Again',
      k_move: 'Move Left / Right',
      k_soft: 'Soft Drop',
      k_hard: 'Hard Drop',
      k_rot: 'Rotate CW / CCW',
      k_hold: 'Hold Piece',
      g_tap: 'Tap Board',
      g_tap_v: 'Left:↺ / Right:↻',
      g_swipe: 'Swipe Left / Right',
      g_swipe_v: 'Continuous Move',
      g_down: 'Drag / Flick Down',
      g_down_v: 'Soft / Hard Drop',
      g_up: 'Flick Up',
      g_up_v: 'Hold Piece',
      t_rotl: 'CCW',
      t_rotr: 'Rotate',
      t_left: 'Left',
      t_down: 'Down',
      t_right: 'Right'
    }
  };

  I18N.mountToggle('#topActions', { compact: true });
  I18N.onChange(() => {
    I18N.applyDom(TTLS_DICT);
    fitBoard();
  }, true);

  // 初期表示
  applyPadVisibility(false);
  updateHUD();
  renderPreviews();
  fitBoard();
  requestAnimationFrame(loop);
})();
