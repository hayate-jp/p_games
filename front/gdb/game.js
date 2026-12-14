(() => {
  'use strict';
  GaTracker.init({
    gameName: 'gomu_de_byon',
    config: {
      page_title: 'ゴムdeびょーん - Modern Edition',
      page_path: '/front/gdb/index.html'
    },
    defaultParams: {
      game_name: 'gomu_de_byon',
      language: I18N.getLang()
    }
  });
  GaTracker.track('app_loaded', { game_name: 'gomu_de_byon' });
})();

(() => {
'use strict';

// =========================================================
//  Web Audio API サウンドエンジン（共通 PAudioUI バックエンド）
// =========================================================
class SoundEngine {
  constructor() {
    this.controller =
      window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
        ? window.PAudioUI.createSoundManager({ gameId: 'gdb' })
        : null;
    this._fallbackCtx = null;
    this._fallbackEnabled = true;
  }

  get ctx() {
    return this.controller ? this.controller.getContext() : this._fallbackCtx;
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

  init() {
    if (this.controller) {
      return this.controller.unlock();
    }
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

  playShoot() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playHook(isStar = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isStar ? 780 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(isStar ? 1560 : 880, now + 0.08);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playBoing(combo = 1, isStar = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const baseFreq = (isStar ? 380 : 250) + Math.min(combo, 12) * 28;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.4, now + 0.22);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playGameOver() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.45);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }
}

const sound = new SoundEngine();

// =========================================================
//  ゲーム本体ロジック & キャンバス描画
// =========================================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const altDisplay = document.getElementById('altDisplay');
const bestDisplay = document.getElementById('bestDisplay');
const areaBadge = document.getElementById('areaBadge');
const comboBadge = document.getElementById('comboBadge');
const hintToast = document.getElementById('hintToast');
const titleOverlay = document.getElementById('titleOverlay');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const soundBtn = document.getElementById('soundBtn');
const restartBtn = document.getElementById('restartBtn');
const startBtn = document.getElementById('startBtn');
const retryBtn = document.getElementById('retryBtn');

let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// 定数
const GRAVITY = 0.46;
const AIR_DRAG = 0.994;
const ANCHOR_SPEED = 42;
const MAX_ROPE_RANGE = 680;
const PIXELS_PER_METER = 18;

// ゲーム状態（PStorage v1:gdb:best_altitude + 旧キー gum_byon_best 自動移行）
const gdbStore = window.PStorage ? window.PStorage.namespace('gdb') : null;
let gameState = 'TITLE'; // TITLE, PLAYING, GAMEOVER
let bestAltitude = gdbStore
  ? gdbStore.getNumber('best_altitude', 0, { legacyKeys: ['gum_byon_best'] })
  : 0;
bestDisplay.textContent = `${bestAltitude} m`;
soundBtn.textContent = sound.enabled ? '🔊' : '🔇';
soundBtn.setAttribute('aria-pressed', sound.enabled ? 'true' : 'false');

let player = {};
let anchor = {};
let targets = [];
let particles = [];
let shockwaves = [];
let bgStars = [];
let bgClouds = [];

let cameraY = 0;
let cameraZoom = 1;
let maxAltitude = 0;
let combo = 0;
let maxCombo = 0;
let highestGeneratedY = 0;
let hitStopTimer = 0;
let screenShake = 0;
let pointerPos = { x: width / 2, y: height / 3, active: false };
let hoveredTarget = null;
let looseRope = null; // 解除後にビヨンビヨン揺れる余韻ロープ

// 背景用の星・雲を初期化
function initAmbience() {
  bgStars = [];
  for (let i = 0; i < 110; i++) {
    bgStars.push({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 2 + 0.6,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.04
    });
  }

  bgClouds = [];
  for (let i = 0; i < 12; i++) {
    bgClouds.push({
      x: Math.random() * width,
      y: -Math.random() * 4000,
      scale: 0.6 + Math.random() * 0.9,
      speed: 0.15 + Math.random() * 0.25,
      alpha: 0.15 + Math.random() * 0.2
    });
  }
}
initAmbience();

function resetGame() {
  const startY = height - 130;
  player = {
    x: width / 2,
    y: startY,
    startY: startY,
    vx: 0,
    vy: 0,
    radius: 20,
    squashX: 1,
    squashY: 1,
    angle: 0,
    trail: []
  };

  anchor = {
    state: 'IDLE', // IDLE, FLYING, HOOKED
    x: player.x,
    y: player.y,
    vx: 0,
    vy: 0,
    target: null,
    restLength: 0
  };

  looseRope = null;
  targets = [];
  particles = [];
  shockwaves = [];
  cameraY = 0;
  cameraZoom = 1;
  maxAltitude = 0;
  combo = 0;
  maxCombo = 0;
  hitStopTimer = 0;
  screenShake = 0;
  updateComboUI();

  // 初期ターゲットを配置
  highestGeneratedY = startY - 160;
  targets.push(createTarget(width / 2 + (Math.random() * 140 - 70), startY - 230, 'ISLAND'));
  generateTargetsUpTo(startY - height * 2.5);
}

function createTarget(x, y, forcedType = null) {
  const alt = Math.max(0, Math.floor((player.startY - y) / PIXELS_PER_METER));
  let type = forcedType;

  if (!type) {
    const r = Math.random();
    if (alt > 400 && r < 0.22) {
      type = 'UFO';
    } else if (r < 0.18) {
      type = 'STAR';
    } else if (alt > 120 && r < 0.38) {
      type = 'CLOUD';
    } else {
      type = 'ISLAND';
    }
  }

  const radius = type === 'STAR' ? 24 : type === 'UFO' ? 30 : 34;
  return {
    id: Math.random(),
    x,
    y,
    baseX: x,
    radius,
    type, // ISLAND, STAR, CLOUD, UFO
    used: false,
    alpha: 1,
    pulse: Math.random() * Math.PI * 2,
    moveSpeed: type === 'UFO' ? (1.6 + Math.min(alt / 600, 2.2)) * (Math.random() < 0.5 ? 1 : -1) : 0,
    moveRange: type === 'UFO' ? Math.min(width * 0.32, 180) : 0
  };
}

function generateTargetsUpTo(targetY) {
  const margin = Math.max(70, width * 0.14);
  while (highestGeneratedY > targetY) {
    const alt = Math.max(0, Math.floor((player.startY - highestGeneratedY) / PIXELS_PER_METER));
    const minStep = 145;
    const maxStep = Math.min(255, 195 + alt * 0.04);
    const stepY = minStep + Math.random() * (maxStep - minStep);
    highestGeneratedY -= stepY;

    const x = margin + Math.random() * (width - margin * 2);
    targets.push(createTarget(x, highestGeneratedY));

    // 高高度では時々サブターゲットを追加
    if (Math.random() < 0.35) {
      const subX = x < width / 2
        ? width * 0.55 + Math.random() * (width * 0.45 - margin)
        : margin + Math.random() * (width * 0.45 - margin);
      targets.push(createTarget(subX, highestGeneratedY - (Math.random() * 60 - 30)));
    }
  }
}

function spawnParticles(x, y, color, count = 14, speed = 6) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (0.3 + Math.random() * 0.7) * speed;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 1,
      decay: 0.025 + Math.random() * 0.025,
      size: 2.5 + Math.random() * 4,
      color
    });
  }
}

function spawnShockwave(x, y, color) {
  shockwaves.push({
    x,
    y,
    r: 10,
    maxR: 95,
    alpha: 0.85,
    color
  });
}

// 最も狙いやすいターゲットを自動選定（カーソル近く優先）
function findBestTarget(tapX, tapY) {
  const worldTapY = tapY + cameraY;
  let best = null;
  let bestScore = Infinity;

  for (const t of targets) {
    if (t.used && t.type === 'CLOUD') continue;
    const distToPlayer = Math.hypot(t.x - player.x, t.y - player.y);
    if (distToPlayer > MAX_ROPE_RANGE) continue;
    if (t.y > player.y + 180) continue;

    const distToTap = Math.hypot(t.x - tapX, t.y - worldTapY);
    const score = distToTap * 1.4 + distToPlayer * 0.25;
    if (distToTap < 240 && score < bestScore) {
      bestScore = score;
      best = t;
    }
  }

  // タップ付近に見つからなければ、プレイヤー上方で一番近い有効ターゲットをアシスト選択
  if (!best) {
    for (const t of targets) {
      if (t.used && t.type === 'CLOUD') continue;
      const distToPlayer = Math.hypot(t.x - player.x, t.y - player.y);
      if (distToPlayer <= MAX_ROPE_RANGE && t.y < player.y + 60) {
        if (distToPlayer < bestScore) {
          bestScore = distToPlayer;
          best = t;
        }
      }
    }
  }

  return best;
}

function shootAnchor(clientX, clientY) {
  if (gameState !== 'PLAYING') return;

  // すでにフック中なら手動リリースで即座に上へ飛び出すことも可能
  if (anchor.state === 'HOOKED') {
    releaseAnchor(true);
    return;
  }

  const target = findBestTarget(clientX, clientY);
  let dirX;
  let dirY;

  if (target) {
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const len = Math.hypot(dx, dy) || 1;
    dirX = dx / len;
    dirY = dy / len;
  } else {
    const worldY = clientY + cameraY;
    const dx = clientX - player.x;
    const dy = worldY - player.y;
    const len = Math.hypot(dx, dy) || 1;
    dirX = dx / len;
    dirY = dy / len;
  }

  anchor.state = 'FLYING';
  anchor.x = player.x;
  anchor.y = player.y;
  anchor.vx = dirX * ANCHOR_SPEED;
  anchor.vy = dirY * ANCHOR_SPEED;
  anchor.target = target;

  sound.playShoot();
  hintToast.style.opacity = '0';
}

function releaseAnchor(manualBoost = false) {
  if (anchor.state !== 'HOOKED') return;

  const t = anchor.target;
  looseRope = {
    x1: player.x,
    y1: player.y,
    x2: anchor.x,
    y2: anchor.y,
    life: 1,
    phase: 0
  };

  if (t) {
    const isStar = t.type === 'STAR';
    const boostVy = isStar ? -24.5 : -19.2;
    const comboBonus = Math.min(combo * 0.45, 5.5);

    if (manualBoost || player.vy > boostVy) {
      player.vy = Math.min(player.vy, boostVy - comboBonus);
    }

    const dx = t.x - player.x;
    player.vx += dx * 0.04;
    player.vx = Math.max(-14, Math.min(14, player.vx));

    player.squashX = 0.72;
    player.squashY = 1.35;

    if (t.type === 'CLOUD') {
      t.used = true;
      spawnParticles(t.x, t.y, '#ffffff', 16, 5);
    }

    sound.playBoing(combo, isStar);
    spawnParticles(player.x, player.y, isStar ? '#fde047' : '#fb923c', 12, 6);
  }

  anchor.state = 'IDLE';
  anchor.target = null;
}

// ポインター入力
canvas.addEventListener('pointerdown', (e) => {
  if (gameState !== 'PLAYING') return;
  pointerPos.x = e.clientX;
  pointerPos.y = e.clientY;
  pointerPos.active = true;
  shootAnchor(e.clientX, e.clientY);
});

canvas.addEventListener('pointermove', (e) => {
  pointerPos.x = e.clientX;
  pointerPos.y = e.clientY;
  pointerPos.active = true;
});

// UIボタンイベント（二重発火防止ガード付き）
const bindGdbAction =
  window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
    ? window.PAudioUI.bindAction
    : (el, fn) => el && el.addEventListener('click', fn);

if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
  window.PAudioUI.bindPortalBackLinks('gomu_de_byon');
}

bindGdbAction(startBtn, () => {
  sound.init();
  titleOverlay.classList.add('hidden');
  resetGame();
  gameState = 'PLAYING';
  player.vy = -17.5;
  player.squashX = 0.75;
  player.squashY = 1.3;
  sound.playBoing(1, false);
  GaTracker.track('game_start', { game_mode: 'modern_vertical', trigger: 'start' });
});

bindGdbAction(retryBtn, () => {
  sound.init();
  gameOverOverlay.classList.add('hidden');
  resetGame();
  gameState = 'PLAYING';
  player.vy = -17.5;
  player.squashX = 0.75;
  player.squashY = 1.3;
  sound.playBoing(1, false);
  GaTracker.track('game_start', { game_mode: 'modern_vertical', trigger: 'retry' });
});

bindGdbAction(restartBtn, () => {
  if (gameState === 'TITLE') return;
  gameOverOverlay.classList.add('hidden');
  resetGame();
  gameState = 'PLAYING';
  player.vy = -17.5;
  sound.playBoing(1, false);
  GaTracker.track('game_start', { game_mode: 'modern_vertical', trigger: 'restart' });
});

bindGdbAction(
  soundBtn,
  () => {
    sound.enabled = !sound.enabled;
    soundBtn.textContent = sound.enabled ? '🔊' : '🔇';
    soundBtn.setAttribute('aria-pressed', sound.enabled ? 'true' : 'false');
  },
  { cooldownMs: 180 }
);

function updateComboUI() {
  if (combo >= 2) {
    comboBadge.textContent = `${combo} COMBO!`;
    comboBadge.classList.add('active');
  } else {
    comboBadge.classList.remove('active');
  }
}

function getAreaInfo(alt) {
  if (alt < 250) return { name: I18N.tr('🌿 草原の青空', '🌿 Blue Sky Meadow'), top: '#0284c7', mid: '#38bdf8', bot: '#bae6fd', stars: 0 };
  if (alt < 650) return { name: I18N.tr('🌅 マジックアワー', '🌅 Sunset Glow'), top: '#311042', mid: '#db2777', bot: '#fb923c', stars: 0.25 };
  if (alt < 1200) return { name: I18N.tr('🌌 オーロラ成層圏', '🌌 Aurora Stratosphere'), top: '#090d16', mid: '#1e1b4b', bot: '#0f766e', stars: 0.75 };
  return { name: I18N.tr('🚀 深宇宙・星雲', '🚀 Deep Space Nebula'), top: '#030712', mid: '#090d16', bot: '#1e1b4b', stars: 1.0 };
}

function lerpColor(hex1, hex2, t) {
  const c1 = parseInt(hex1.slice(1), 16);
  const c2 = parseInt(hex2.slice(1), 16);
  const r1 = (c1 >> 16) & 255, g1 = (c1 >> 8) & 255, b1 = c1 & 255;
  const r2 = (c2 >> 16) & 255, g2 = (c2 >> 8) & 255, b2 = c2 & 255;
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function getSkyPalette(alt) {
  const stages = [
    { alt: 0,    top: '#0284c7', mid: '#38bdf8', bot: '#e0f2fe', stars: 0.0 },
    { alt: 300,  top: '#1e3a8a', mid: '#f43f5e', bot: '#fdba74', stars: 0.2 },
    { alt: 750,  top: '#090d16', mid: '#312e81', bot: '#0d9488', stars: 0.75 },
    { alt: 1300, top: '#020617', mid: '#0f172a', bot: '#1e1b4b', stars: 1.0 }
  ];

  for (let i = 0; i < stages.length - 1; i++) {
    const s0 = stages[i];
    const s1 = stages[i + 1];
    if (alt >= s0.alt && alt <= s1.alt) {
      const t = (alt - s0.alt) / (s1.alt - s0.alt);
      return {
        top: lerpColor(s0.top, s1.top, t),
        mid: lerpColor(s0.mid, s1.mid, t),
        bot: lerpColor(s0.bot, s1.bot, t),
        stars: s0.stars + (s1.stars - s0.stars) * t
      };
    }
  }
  return stages[stages.length - 1];
}

function triggerGameOver() {
  if (gameState === 'GAMEOVER') return;
  gameState = 'GAMEOVER';
  sound.playGameOver();

  let isNewRecord = false;
  if (maxAltitude > bestAltitude) {
    bestAltitude = maxAltitude;
    isNewRecord = true;
    if (gdbStore) {
      gdbStore.setNumber('best_altitude', bestAltitude);
    }
    bestDisplay.textContent = `${bestAltitude} m`;
  }

  document.getElementById('finalAlt').textContent = `${maxAltitude} m`;
  document.getElementById('finalBest').textContent = `${bestAltitude} m`;
  document.getElementById('finalCombo').textContent = `${maxCombo}`;

  let rank = 'SKY ROOKIE';
  let comment = I18N.tr('アンカーをテンポよく繋いでコンボを伸ばそう！', 'Chain anchors smoothly to build massive combos!');
  if (maxAltitude >= 1500) {
    rank = 'GALAXY LEGEND';
    comment = I18N.tr('銀河の果てまで到達！まさにゴムマスターの領域です！', 'Reached the edge of the galaxy — true Elastic Master!');
  } else if (maxAltitude >= 800) {
    rank = 'STRATOSPHERE ACE';
    comment = I18N.tr('成層圏を突破！黄金スターの活用が光っています！', 'Broke through the stratosphere! Awesome Golden Star boosts!');
  } else if (maxAltitude >= 350) {
    rank = 'CLOUD SURFER';
    comment = I18N.tr('雲海を抜けて夕焼けの空へ！次は宇宙を目指そう！', 'Soared above the clouds into sunset! Next stop: outer space!');
  }

  document.getElementById('resultRank').textContent = rank;
  document.getElementById('resultComment').textContent = comment;
  gameOverOverlay.classList.remove('hidden');

  GaTracker.track('game_over', {
    score: maxAltitude,
    altitude: maxAltitude,
    best_altitude: bestAltitude,
    max_combo: maxCombo,
    is_new_record: isNewRecord
  });
  if (window.ScoreAPI && maxAltitude > 0) {
    window.ScoreAPI.recordAndNotify({
      gameId: 'gdb',
      score: maxAltitude,
      order: 'desc',
      meta: {
        maxCombo: maxCombo,
        rank: rank
      }
    });
  }
}

function update() {
  if (hitStopTimer > 0) {
    hitStopTimer--;
    return;
  }

  if (screenShake > 0) {
    screenShake *= 0.85;
    if (screenShake < 0.2) screenShake = 0;
  }

  if (looseRope) {
    looseRope.phase += 0.55;
    looseRope.life -= 0.045;
    if (looseRope.life <= 0) looseRope = null;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.life -= p.decay;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.r += (sw.maxR - sw.r) * 0.22;
    sw.alpha -= 0.045;
    if (sw.alpha <= 0) shockwaves.splice(i, 1);
  }

  if (gameState !== 'PLAYING') return;

  for (const t of targets) {
    t.pulse += 0.07;
    if (t.type === 'UFO') {
      t.x += t.moveSpeed;
      if (Math.abs(t.x - t.baseX) > t.moveRange) {
        t.moveSpeed *= -1;
      }
    }
    if (t.used && t.type === 'CLOUD') {
      t.alpha -= 0.08;
    }
  }
  targets = targets.filter(t => !(t.used && t.type === 'CLOUD' && t.alpha <= 0));

  hoveredTarget = findBestTarget(pointerPos.x, pointerPos.y);

  if (anchor.state === 'FLYING') {
    anchor.x += anchor.vx;
    anchor.y += anchor.vy;

    let hitTarget = null;
    for (const t of targets) {
      if (t.used && t.type === 'CLOUD') continue;
      const dist = Math.hypot(anchor.x - t.x, anchor.y - t.y);
      if (dist <= t.radius + 18) {
        hitTarget = t;
        break;
      }
    }

    if (hitTarget) {
      anchor.state = 'HOOKED';
      anchor.target = hitTarget;
      anchor.x = hitTarget.x;
      anchor.y = hitTarget.y;
      anchor.restLength = Math.max(40, Math.hypot(player.x - hitTarget.x, player.y - hitTarget.y) * 0.35);

      combo++;
      if (combo > maxCombo) maxCombo = combo;
      updateComboUI();

      hitStopTimer = 2;
      screenShake = hitTarget.type === 'STAR' ? 9 : 5;
      sound.playHook(hitTarget.type === 'STAR');
      spawnShockwave(hitTarget.x, hitTarget.y, hitTarget.type === 'STAR' ? '#fde047' : '#38bdf8');
      spawnParticles(hitTarget.x, hitTarget.y, hitTarget.type === 'STAR' ? '#fde047' : '#ffffff', 16, 7);
    } else if (Math.hypot(anchor.x - player.x, anchor.y - player.y) > MAX_ROPE_RANGE) {
      anchor.state = 'IDLE';
      combo = 0;
      updateComboUI();
    }
  } else if (anchor.state === 'HOOKED' && anchor.target) {
    const t = anchor.target;
    anchor.x = t.x;
    anchor.y = t.y;

    const dx = t.x - player.x;
    const dy = t.y - player.y;
    const dist = Math.hypot(dx, dy) || 1;

    const springK = t.type === 'STAR' ? 0.048 : 0.036;
    const ax = (dx / dist) * dist * springK;
    const ay = (dy / dist) * dist * springK - 0.55;

    player.vx = player.vx * 0.92 + ax;
    player.vy = player.vy * 0.92 + ay;

    if (player.y <= t.y + 12 && player.vy < 0) {
      releaseAnchor(false);
    }
  }

  if (anchor.state !== 'HOOKED') {
    player.vy += GRAVITY;
    player.vx *= AIR_DRAG;
  }

  player.x += player.vx;
  player.y += player.vy;

  if (player.x < player.radius) {
    player.x = player.radius;
    player.vx = Math.abs(player.vx) * 0.78;
    player.squashX = 0.75;
    player.squashY = 1.25;
  } else if (player.x > width - player.radius) {
    player.x = width - player.radius;
    player.vx = -Math.abs(player.vx) * 0.78;
    player.squashX = 0.75;
    player.squashY = 1.25;
  }

  if (maxAltitude < 15 && player.y > player.startY) {
    player.y = player.startY;
    player.vy = -15.5;
    player.squashX = 1.3;
    player.squashY = 0.72;
    combo = 0;
    updateComboUI();
    sound.playBoing(1, false);
  }

  player.squashX += (1 - player.squashX) * 0.18;
  player.squashY += (1 - player.squashY) * 0.18;
  player.angle = Math.max(-0.5, Math.min(0.5, player.vx * 0.04));

  player.trail.push({ x: player.x, y: player.y });
  if (player.trail.length > 16) player.trail.shift();

  const currentAlt = Math.max(0, Math.floor((player.startY - player.y) / PIXELS_PER_METER));
  if (currentAlt > maxAltitude) {
    maxAltitude = currentAlt;
    altDisplay.textContent = `${maxAltitude} m`;
    const area = getAreaInfo(maxAltitude);
    areaBadge.textContent = area.name;
  }

  const desiredCameraY = player.y - height * 0.48;
  if (desiredCameraY < cameraY) {
    cameraY += (desiredCameraY - cameraY) * 0.16;
  }

  const speed = Math.hypot(player.vx, player.vy);
  const targetZoom = speed > 18 ? Math.max(0.88, 1 - (speed - 18) * 0.008) : 1;
  cameraZoom += (targetZoom - cameraZoom) * 0.08;

  generateTargetsUpTo(cameraY - height * 1.5);
  targets = targets.filter(t => t.y < cameraY + height + 200);

  if (player.y - cameraY > height + 80) {
    triggerGameOver();
  }
}

function drawBackground(alt) {
  const palette = getSkyPalette(alt);
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, palette.top);
  grad.addColorStop(0.55, palette.mid);
  grad.addColorStop(1, palette.bot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  if (palette.stars > 0.02) {
    for (const s of bgStars) {
      s.twinkle += s.speed;
      const sx = s.x * width;
      const sy = ((s.y * height * 2 - cameraY * 0.08) % height + height) % height;
      const alpha = palette.stars * (0.45 + 0.55 * Math.sin(s.twinkle));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (alt > 550 && alt < 1350) {
    const auroraAlpha = Math.sin(Math.min(1, Math.max(0, (alt - 550) / 800)) * Math.PI) * 0.22;
    const auroraGrad = ctx.createLinearGradient(0, height * 0.1, width, height * 0.5);
    auroraGrad.addColorStop(0, 'rgba(45, 212, 191, 0)');
    auroraGrad.addColorStop(0.5, `rgba(52, 211, 153, ${auroraAlpha})`);
    auroraGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = auroraGrad;
    ctx.fillRect(0, 0, width, height * 0.65);
  }

  if (alt < 700) {
    const cloudFade = Math.max(0, 1 - alt / 700);
    for (const c of bgClouds) {
      c.x += c.speed;
      if (c.x > width + 160) c.x = -160;
      const screenY = ((c.y - cameraY * 0.25) % (height + 300) + (height + 300)) % (height + 300) - 150;
      ctx.fillStyle = `rgba(255, 255, 255, ${c.alpha * cloudFade})`;
      ctx.beginPath();
      ctx.arc(c.x, screenY, 45 * c.scale, 0, Math.PI * 2);
      ctx.arc(c.x + 35 * c.scale, screenY - 10 * c.scale, 38 * c.scale, 0, Math.PI * 2);
      ctx.arc(c.x + 70 * c.scale, screenY, 42 * c.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTarget(t) {
  ctx.save();
  ctx.globalAlpha = t.alpha;
  ctx.translate(t.x, t.y);

  const pulseScale = 1 + Math.sin(t.pulse) * 0.05;

  if (t.type === 'ISLAND') {
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(-t.radius, 0);
    ctx.lineTo(t.radius, 0);
    ctx.lineTo(t.radius * 0.55, t.radius * 0.85);
    ctx.lineTo(-t.radius * 0.55, t.radius * 0.85);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.roundRect(-t.radius - 3, -10, (t.radius + 3) * 2, 16, 8);
    ctx.fill();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 4, 8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (t.type === 'STAR') {
    ctx.scale(pulseScale, pulseScale);
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? t.radius : t.radius * 0.48;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (t.type === 'CLOUD') {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(-14, 2, 16, 0, Math.PI * 2);
    ctx.arc(0, -6, 20, 0, Math.PI * 2);
    ctx.arc(15, 2, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (t.type === 'UFO') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -6, 15, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(0, 0, t.radius, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f43f5e';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * 14, 1, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (hoveredTarget && hoveredTarget.id === t.id && anchor.state === 'IDLE') {
    ctx.rotate(t.pulse * 0.5);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, t.radius + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawElasticRope(x1, y1, x2, y2, tensionRatio = 0, waveAmp = 0, phase = 0) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  const color = tensionRatio > 0.65 ? '#f43f5e' : '#fb923c';
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, 6.5 - tensionRatio * 2.5);
  ctx.lineCap = 'round';

  ctx.beginPath();
  const segments = 20;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    const offset = Math.sin(t * Math.PI * 4 + phase) * waveAmp * envelope;
    const px = x1 + dx * t + nx * offset;
    const py = y1 + dy * t + ny * offset;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  const angle = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(x2, y2);
  ctx.rotate(angle);
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-6, -7);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPlayer() {
  for (let i = 0; i < player.trail.length; i++) {
    const pt = player.trail[i];
    const ratio = i / player.trail.length;
    ctx.fillStyle = `rgba(253, 224, 71, ${ratio * 0.25})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, player.radius * ratio * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  ctx.scale(player.squashX, player.squashY);

  const bodyGrad = ctx.createRadialGradient(-6, -6, 4, 0, 0, player.radius);
  bodyGrad.addColorStop(0, '#fef08a');
  bodyGrad.addColorStop(0.7, '#facc15');
  bodyGrad.addColorStop(1, '#ea580c');

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-player.radius + 1, -7, (player.radius - 1) * 2, 7);

  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-13, -10, 26, 13, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.ellipse(-5, -5, 4, 2, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function draw() {
  drawBackground(maxAltitude);

  ctx.save();

  const shakeX = screenShake ? (Math.random() - 0.5) * screenShake : 0;
  const shakeY = screenShake ? (Math.random() - 0.5) * screenShake : 0;

  ctx.translate(width / 2 + shakeX, height / 2 + shakeY);
  ctx.scale(cameraZoom, cameraZoom);
  ctx.translate(-width / 2, -height / 2 - cameraY);

  const groundY = player.startY + player.radius;
  if (groundY > cameraY - 100 && groundY < cameraY + height + 200) {
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, groundY, width, 300);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, groundY, width, 14);
  }

  const startMeter = Math.floor(Math.max(0, (player.startY - (cameraY + height)) / PIXELS_PER_METER) / 100) * 100;
  const endMeter = Math.ceil(Math.max(0, (player.startY - cameraY) / PIXELS_PER_METER) / 100) * 100;
  ctx.font = '700 12px sans-serif';
  ctx.textAlign = 'right';
  for (let m = Math.max(100, startMeter); m <= endMeter; m += 100) {
    const lineY = player.startY - m * PIXELS_PER_METER;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(24, lineY);
    ctx.lineTo(width - 24, lineY);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.fillText(`${m} m`, width - 28, lineY - 6);
  }

  for (const t of targets) {
    drawTarget(t);
  }

  if (looseRope) {
    drawElasticRope(
      looseRope.x1,
      looseRope.y1,
      looseRope.x2,
      looseRope.y2,
      0.2,
      14 * looseRope.life,
      looseRope.phase
    );
  }

  if (anchor.state === 'FLYING' || anchor.state === 'HOOKED') {
    const dist = Math.hypot(anchor.x - player.x, anchor.y - player.y);
    const tension = Math.min(1, dist / 360);
    const wave = anchor.state === 'FLYING' ? 6 : 0;
    drawElasticRope(player.x, player.y, anchor.x, anchor.y, tension, wave, performance.now() * 0.03);
  }

  for (const sw of shockwaves) {
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = sw.alpha;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawPlayer();

  ctx.restore();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

const GDB_DICT = {
  ja: {
    _pageTitle: 'ゴムdeびょーん - Modern Edition',
    hint_toast: 'タップ／クリックで近くの障害物へアンカーを射出！',
    title: 'ゴムdeびょーん',
    subtitle: 'アンカー付きゴム紐を障害物に引っ掛け、弾力で大空から宇宙の果てまで駆け上がろう！',
    g1_t: '🎯 タップ / クリック',
    g1_d: 'ターゲット方向へアンカー発射',
    g2_t: '⚡ ゴムの反発力',
    g2_d: '引き寄せて通過時に超加速',
    g3_t: '🌟 黄金スター',
    g3_d: '超高反発のブーストポイント',
    g4_t: '☁️ 白い雲 & 🛸 UFO',
    g4_d: '消える足場＆動くターゲット',
    start_btn: 'プレイ開始',
    over_title: '記録達成！',
    stat_alt: '到達高度',
    stat_best: '自己ベスト',
    stat_combo: '最大コンボ',
    retry_btn: 'もう一度飛ぶ'
  },
  en: {
    _pageTitle: 'Gomu de Byon (Elastic Bounce) - Modern Edition',
    hint_toast: 'Tap / Click to shoot an elastic anchor toward nearby targets!',
    title: 'Elastic Bounce',
    subtitle: 'Hook your elastic wire onto floating targets and slingshot from the sky into deep space!',
    g1_t: '🎯 Tap / Click',
    g1_d: 'Fire anchor toward a target',
    g2_t: '⚡ Elastic Slingshot',
    g2_d: 'Accelerate sharply as you zip past',
    g3_t: '🌟 Golden Star',
    g3_d: 'Super high-rebound boost point',
    g4_t: '☁️ Clouds & 🛸 UFOs',
    g4_d: 'Vanishing clouds & moving targets',
    start_btn: 'Start Game',
    over_title: 'Flight Complete!',
    stat_alt: 'Altitude',
    stat_best: 'Best',
    stat_combo: 'Max Combo',
    retry_btn: 'Fly Again'
  }
};

// 初期セットアップ完了後に言語適用＆ループ開始
resetGame();

I18N.mountToggle('#gdbHudRight', { compact: true, prepend: true });
I18N.onChange(() => {
  I18N.applyDom(GDB_DICT);
  areaBadge.textContent = getAreaInfo(maxAltitude || 0).name;
}, true);

loop();
})();
