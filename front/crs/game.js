(() => {
  'use strict';
  GaTracker.init({
    gameName: 'chari_so',
    config: {
      send_page_view: true,
      page_title: 'チャリ走DX',
      page_path: '/front/crs/index.html'
    },
    defaultParams: {
      game_name: 'chari_so',
      language: window.I18N ? I18N.getLang() : 'ja'
    }
  });
})();

/**
 * =====================================================================
 * チャリ走DX - ゲームロジック本体
 * =====================================================================
 */
(function () {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // UI要素の取得
  const startScreen = document.getElementById('start-screen');
  const gameoverScreen = document.getElementById('gameover-screen');
  const hud = document.getElementById('hud');
  const hudModeBadge = document.getElementById('hud-mode-badge');
  const hudJumpInfo = document.getElementById('hud-jump-info');
  const hudTotalJumps = document.getElementById('hud-total-jumps');
  const hudDistance = document.getElementById('hud-distance');
  const hudBest = document.getElementById('hud-best');
  const milestoneToast = document.getElementById('milestone-toast');
  const milestoneToastText = document.getElementById('milestone-toast-text');

  const bestNormalDisplay = document.getElementById('best-normal-display');
  const bestInfiniteDisplay = document.getElementById('best-infinite-display');

  const gameoverReasonEl = document.getElementById('gameover-reason');
  const resultModeLabel = document.getElementById('result-mode-label');
  const resultDistance = document.getElementById('result-distance');
  const resultBest = document.getElementById('result-best');
  const resultJumps = document.getElementById('result-jumps');
  const newRecordBadge = document.getElementById('new-record-badge');

  const btnNormalMode = document.getElementById('btn-normal-mode');
  const btnInfiniteMode = document.getElementById('btn-infinite-mode');
  const btnRetry = document.getElementById('btn-retry');
  const btnSwitchMode = document.getElementById('btn-switch-mode');

  // 共通ストレージ (v1:crs:* 名前空間 + 旧キー自動移行)
  const LEGACY_KEY_NORMAL = 'chari_so_best_normal_v1';
  const LEGACY_KEY_INFINITE = 'chari_so_best_infinite_v1';
  const crsStore = window.PStorage ? window.PStorage.namespace('crs') : null;

  function loadBestScore(slot, legacyKey) {
    if (crsStore) {
      return crsStore.getNumber(slot, 0, { legacyKeys: [legacyKey] });
    }
    try {
      return parseInt(window.localStorage.getItem(legacyKey) || '0', 10) || 0;
    } catch (_err) {
      return 0;
    }
  }

  function saveBestScore(slot, legacyKey, score) {
    if (crsStore) {
      crsStore.setNumber(slot, score);
      return;
    }
    try {
      window.localStorage.setItem(legacyKey, String(score));
    } catch (_err) {
      // Ignore storage restrictions
    }
  }

  // ゲーム状態変数（参照される全関数より先に宣言）
  const bestScores = {
    normal: loadBestScore('best_normal', LEGACY_KEY_NORMAL),
    infinite: loadBestScore('best_infinite', LEGACY_KEY_INFINITE)
  };

  let width = 800;
  let height = 450;
  let gameState = 'TITLE'; // 'TITLE' | 'PLAYING' | 'GAMEOVER'
  let gameMode = 'normal'; // 'normal' | 'infinite'
  let distance = 0;
  let speed = 6.5;
  let totalJumpsInRun = 0;
  let runStartTimeMs = 0;
  let lastTimestamp = 0;
  let wheelAngle = 0;
  let lastGameOverReasonKey = 'cliff';
  let lastMilestoneMeters = 100;

  const player = {
    x: 130,
    y: 200,
    width: 44,
    height: 36,
    vy: 0,
    gravity: 0.65,
    jumpPower: -12.2,
    jumpCount: 0,
    maxJumps: 2,
    grounded: false,
    tilt: 0
  };

  let platforms = [];
  let clouds = [];
  let hills = [];
  let ripples = [];
  let particles = [];

  const MILESTONES = [100, 300, 500, 1000, 2000];
  const achievedMilestones = new Set();
  let toastTimeoutId = null;

  // 多言語（日本語 / English）辞書とヘルパー
  const CRS_DICT = {
    ja: {
      _pageTitle: 'チャリ走DX',
      title: 'チャリ走DX',
      distanceLabel: '走行距離',
      actionBadge: '爆走アクション！',
      controlsHint: '画面タップ・クリック または [Space / ↑] でジャンプ！',
      normalModeTitle: '🚲 通常モード',
      normalModeDesc: '王道の2段ジャンプ！スリル満点の崖越え',
      infiniteModeTitle: '🚀 無限ジャンプモード',
      infiniteModeDesc: '空中で何回でもジャンプ可能！爽快空中散歩',
      bestLabel: '最高記録:',
      totalJumpsLabel: '総ジャンプ:',
      retryBtn: '🔄 もう一度走る',
      switchModeBtn: 'タイトル / モード変更'
    },
    en: {
      _pageTitle: 'Chari-So DX - Bike Runner',
      title: 'Chari-So DX',
      distanceLabel: 'DISTANCE',
      actionBadge: 'HIGH-SPEED ACTION!',
      controlsHint: 'Tap / Click or press [Space / ↑] to Jump!',
      normalModeTitle: '🚲 Normal Mode',
      normalModeDesc: 'Classic double-jump! Thrilling cliff leaps',
      infiniteModeTitle: '🚀 Infinite Jump Mode',
      infiniteModeDesc: 'Jump endlessly in midair! Breezy sky run',
      bestLabel: 'Best:',
      totalJumpsLabel: 'Total Jumps:',
      retryBtn: '🔄 Run Again',
      switchModeBtn: 'Title / Change Mode'
    }
  };

  const REASON_TEXTS = {
    wall: { ja: '壁に激突した！', en: 'Crashed into a wall!' },
    spike: { ja: 'トゲに刺さった！', en: 'Hit a spike!' },
    cliff: { ja: '崖に落ちた！', en: 'Fell off the cliff!' }
  };

  const tr = (ja, en) => (window.I18N && I18N.isEn() ? en : ja);

  function trackEvent(eventName, params) {
    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track(eventName, params);
    }
  }

  function updateBestDisplays() {
    bestNormalDisplay.textContent = `${bestScores.normal}m`;
    bestInfiniteDisplay.textContent = `${bestScores.infinite}m`;
  }
  updateBestDisplays();

  function refreshHudText() {
    if (gameMode === 'infinite') {
      hudModeBadge.textContent = tr('無限ジャンプモード (空中無制限)', 'Infinite Jump Mode (Unlimited Air)');
      hudJumpInfo.textContent = tr('残りジャンプ: ∞ (無限)', 'Jumps Left: ∞ (Unlimited)');
    } else {
      hudModeBadge.textContent = tr('通常モード (2段ジャンプ)', 'Normal Mode (Double Jump)');
      const rem = Math.max(0, player.maxJumps - player.jumpCount);
      hudJumpInfo.textContent = tr(`残りジャンプ: ${rem}回`, `Jumps Left: ${rem}`);
    }
    hudTotalJumps.textContent = tr(`累計ジャンプ: ${totalJumpsInRun}回`, `Total Jumps: ${totalJumpsInRun}`);
  }

  function refreshGameOverText() {
    const reasonObj = REASON_TEXTS[lastGameOverReasonKey] || REASON_TEXTS.cliff;
    gameoverReasonEl.textContent = tr(reasonObj.ja, reasonObj.en);
    resultModeLabel.textContent =
      gameMode === 'infinite'
        ? tr('🚀 無限ジャンプモード', '🚀 Infinite Jump Mode')
        : tr('🚲 通常モード', '🚲 Normal Mode');
    resultJumps.textContent = tr(`${totalJumpsInRun}回`, `${totalJumpsInRun}`);
  }

  function refreshMilestoneText() {
    milestoneToastText.textContent = tr(`${lastMilestoneMeters}m 突破！`, `${lastMilestoneMeters}m Reached!`);
  }

  function applyCrsLanguage() {
    if (window.I18N) {
      I18N.applyDom(CRS_DICT);
    }
    refreshHudText();
    refreshGameOverText();
    refreshMilestoneText();
  }

  function resizeCanvas() {
    const wrapper = document.getElementById('game-wrapper');
    const rect = wrapper.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const prevHeight = height;
    width = rect.width || 800;
    height = rect.height || 450;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (prevHeight > 0 && height > 0 && Math.abs(prevHeight - height) > 2 && platforms.length > 0) {
      const ratioY = height / prevHeight;
      platforms.forEach((p) => {
        p.y *= ratioY;
        p.height = height - p.y + 80;
      });
      player.y *= ratioY;
      player.x = Math.min(140, width * 0.18);
    }
  }
  window.addEventListener('resize', resizeCanvas);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', resizeCanvas);
  }
  resizeCanvas();

  function showMilestoneToast(meters) {
    lastMilestoneMeters = meters;
    refreshMilestoneText();
    milestoneToast.classList.remove('hidden');
    if (toastTimeoutId) clearTimeout(toastTimeoutId);
    toastTimeoutId = setTimeout(() => {
      milestoneToast.classList.add('hidden');
    }, 2200);
  }

  function initBackground() {
    clouds = [];
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: Math.random() * width,
        y: 30 + Math.random() * (height * 0.35),
        scale: 0.6 + Math.random() * 0.8,
        speed: 0.4 + Math.random() * 0.6
      });
    }
    hills = [];
    for (let i = 0; i < 5; i++) {
      hills.push({
        x: i * 260,
        w: 220 + Math.random() * 140,
        h: 80 + Math.random() * 70
      });
    }
  }

  function appendNextPlatform(prevEndX, prevY) {
    const difficulty = Math.min(distance / 800, 1);
    const minGap = 75 + difficulty * 35;
    const maxGap =
      gameMode === 'infinite'
        ? 190 + difficulty * 90
        : 155 + difficulty * 65;
    const gap = minGap + Math.random() * (maxGap - minGap);

    const minY = height * 0.38;
    const maxY = height * 0.82;
    const deltaY = (Math.random() - 0.52) * (gameMode === 'infinite' ? 190 : 125);
    const nextY = Math.max(minY, Math.min(maxY, prevY + deltaY));

    const nextW = 160 + Math.random() * (260 - difficulty * 70);
    const nextX = prevEndX + gap;

    const canPlaceSpike = nextW > 230 && distance > 35;
    const hasSpike = canPlaceSpike && Math.random() < 0.28 + difficulty * 0.25;
    const spikeOffset = hasSpike ? nextW * (0.45 + Math.random() * 0.25) : 0;

    platforms.push({
      x: nextX,
      y: nextY,
      width: nextW,
      height: height - nextY + 80,
      hasSpike,
      spikeOffset
    });

    return nextX + nextW;
  }

  function spawnInitialPlatforms() {
    platforms = [];
    const baseFloorY = height * 0.72;
    platforms.push({
      x: 0,
      y: baseFloorY,
      width: width * 1.15,
      height: height - baseFloorY + 60,
      hasSpike: false
    });

    let currentX = width * 1.15;
    while (currentX < width * 2.2) {
      currentX = appendNextPlatform(currentX, baseFloorY);
    }
  }

  function addRipple(x, y, isInfiniteAir) {
    ripples.push({
      x,
      y,
      radius: 8,
      maxRadius: isInfiniteAir ? 52 : 36,
      alpha: 0.9,
      color: isInfiniteAir ? '#38bdf8' : '#fbbf24'
    });
  }

  function addJumpParticles(x, y, isInfiniteAir) {
    const count = isInfiniteAir ? 10 : 6;
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: -2 - Math.random() * 4,
        vy: (Math.random() - 0.5) * 4,
        size: 3 + Math.random() * 4,
        alpha: 1,
        color: isInfiniteAir ? '#22d3ee' : '#f8fafc'
      });
    }
  }

  function startGame(selectedMode) {
    gameMode = selectedMode;
    gameState = 'PLAYING';
    distance = 0;
    speed = 6.5;
    totalJumpsInRun = 0;
    runStartTimeMs = performance.now();
    achievedMilestones.clear();
    milestoneToast.classList.add('hidden');

    ripples = [];
    particles = [];
    initBackground();
    spawnInitialPlatforms();

    const startFloorY = platforms[0].y;
    player.x = Math.min(140, width * 0.18);
    player.y = startFloorY - player.height;
    player.vy = 0;
    player.jumpCount = 0;
    player.maxJumps = gameMode === 'infinite' ? Infinity : 2;
    player.grounded = true;
    player.tilt = 0;

    startScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    hud.classList.remove('hidden');

    if (gameMode === 'infinite') {
      hudModeBadge.className =
        'inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-black tracking-wider shadow-md border-2 border-slate-900 bg-cyan-400 text-slate-900';
    } else {
      hudModeBadge.className =
        'inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-black tracking-wider shadow-md border-2 border-slate-900 bg-amber-400 text-slate-900';
    }

    refreshHudText();
    hudBest.textContent = `BEST: ${String(bestScores[gameMode]).padStart(4, '0')}m`;

    trackEvent('game_start', {
      game_mode: gameMode,
      level_name: gameMode === 'infinite' ? 'infinite_jump_mode' : 'normal_2jump_mode'
    });

    lastTimestamp = performance.now();
  }

  function triggerJump() {
    if (gameState !== 'PLAYING') return;

    if (gameMode === 'infinite' || player.jumpCount < player.maxJumps) {
      const isAirJump = !player.grounded;
      player.vy = player.jumpPower;
      player.grounded = false;
      player.jumpCount += 1;
      totalJumpsInRun += 1;

      addRipple(
        player.x + player.width * 0.4,
        player.y + player.height,
        gameMode === 'infinite' && isAirJump
      );
      addJumpParticles(
        player.x + 8,
        player.y + player.height - 4,
        gameMode === 'infinite' && isAirJump
      );

      refreshHudText();
    }
  }

  function triggerGameOver(reasonKey) {
    if (gameState === 'GAMEOVER') return;
    gameState = 'GAMEOVER';
    lastGameOverReasonKey = REASON_TEXTS[reasonKey] ? reasonKey : 'cliff';

    const finalMeters = Math.floor(distance);
    const playTimeSec = Number(((performance.now() - runStartTimeMs) / 1000).toFixed(1));

    let isNewRecord = false;
    if (finalMeters > bestScores[gameMode]) {
      bestScores[gameMode] = finalMeters;
      isNewRecord = true;
      saveBestScore(
        gameMode === 'infinite' ? 'best_infinite' : 'best_normal',
        gameMode === 'infinite' ? LEGACY_KEY_INFINITE : LEGACY_KEY_NORMAL,
        finalMeters
      );
      updateBestDisplays();
    }

    refreshGameOverText();
    resultDistance.textContent = String(finalMeters);
    resultBest.textContent = `${bestScores[gameMode]}m`;

    if (isNewRecord) {
      newRecordBadge.classList.remove('hidden');
    } else {
      newRecordBadge.classList.add('hidden');
    }

    hud.classList.add('hidden');
    milestoneToast.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');

    trackEvent('game_over', {
      game_mode: gameMode,
      level_name: gameMode === 'infinite' ? 'infinite_jump_mode' : 'normal_2jump_mode',
      score: finalMeters,
      best_score: bestScores[gameMode],
      jump_count: totalJumpsInRun,
      play_time_sec: playTimeSec,
      is_new_record: isNewRecord,
      failure_reason: lastGameOverReasonKey
    });
    if (window.ScoreAPI && finalMeters > 0) {
      window.ScoreAPI.recordAndNotify({
        gameId: 'crs',
        score: finalMeters,
        order: 'desc',
        meta: {
          gameMode: gameMode,
          jumps: totalJumpsInRun
        }
      });
    }
  }

  function update(dtFactor) {
    if (gameState === 'TITLE') {
      wheelAngle += 0.18 * dtFactor;
      clouds.forEach((c) => {
        c.x -= c.speed * dtFactor;
        if (c.x < -120) c.x = width + 100;
      });
      return;
    }

    if (gameState !== 'PLAYING') return;

    speed = Math.min(13.5, 6.5 + distance * 0.0032);
    const moveDx = speed * dtFactor;
    distance += moveDx * 0.14;
    wheelAngle += moveDx / 14;

    const currentMeters = Math.floor(distance);
    hudDistance.innerHTML = `${String(currentMeters).padStart(4, '0')}<span class="text-sm sm:text-lg ml-0.5 text-white">m</span>`;

    for (const m of MILESTONES) {
      if (currentMeters >= m && !achievedMilestones.has(m)) {
        achievedMilestones.add(m);
        showMilestoneToast(m);
        trackEvent('unlock_achievement', {
          achievement_id: `distance_${m}m_${gameMode}`,
          game_mode: gameMode,
          milestone_meters: m
        });
      }
    }

    clouds.forEach((c) => {
      c.x -= (c.speed + speed * 0.08) * dtFactor;
      if (c.x < -120) c.x = width + 100;
    });
    hills.forEach((h) => {
      h.x -= speed * 0.25 * dtFactor;
      if (h.x + h.w < 0) {
        h.x = width + Math.random() * 80;
      }
    });

    const prevBottom = player.y + player.height;
    player.vy += player.gravity * dtFactor;
    player.y += player.vy * dtFactor;
    player.grounded = false;

    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      p.x -= moveDx;

      const playerRight = player.x + player.width - 6;
      const playerLeft = player.x + 6;
      const playerBottom = player.y + player.height;

      if (playerRight > p.x && playerLeft < p.x + p.width) {
        if (player.vy >= 0 && prevBottom <= p.y + 14 && playerBottom >= p.y) {
          player.y = p.y - player.height;
          player.vy = 0;
          player.grounded = true;
          player.jumpCount = 0;
          if (gameMode === 'normal') {
            refreshHudText();
          }
        } else if (playerBottom > p.y + 14 && player.y < p.y + p.height) {
          triggerGameOver('wall');
          return;
        }

        if (p.hasSpike) {
          const spikeX = p.x + p.spikeOffset;
          const spikeTop = p.y - 22;
          if (
            playerRight > spikeX - 8 &&
            playerLeft < spikeX + 8 &&
            playerBottom > spikeTop + 4
          ) {
            triggerGameOver('spike');
            return;
          }
        }
      }
    }

    if (platforms.length > 0 && platforms[0].x + platforms[0].width < -100) {
      platforms.shift();
    }
    const lastPlat = platforms[platforms.length - 1];
    if (lastPlat && lastPlat.x + lastPlat.width < width * 1.8) {
      appendNextPlatform(lastPlat.x + lastPlat.width, lastPlat.y);
    }

    if (player.y > height + 40) {
      triggerGameOver('cliff');
      return;
    }

    const targetTilt = player.grounded
      ? 0
      : Math.max(-0.35, Math.min(0.45, player.vy * 0.03));
    player.tilt += (targetTilt - player.tilt) * 0.2;

    ripples.forEach((r) => {
      r.radius += 2.2 * dtFactor;
      r.alpha -= 0.045 * dtFactor;
    });
    ripples = ripples.filter((r) => r.alpha > 0);

    particles.forEach((pt) => {
      pt.x += pt.vx * dtFactor;
      pt.y += pt.vy * dtFactor;
      pt.alpha -= 0.04 * dtFactor;
    });
    particles = particles.filter((pt) => pt.alpha > 0);
  }

  function drawBicyclePlayer() {
    const drawX = gameState === 'TITLE' ? width * 0.25 : player.x;
    const drawY =
      gameState === 'TITLE'
        ? height * 0.72 - player.height + Math.sin(wheelAngle * 0.5) * 3
        : player.y;

    ctx.save();
    ctx.translate(drawX + player.width * 0.5, drawY + player.height * 0.5);
    ctx.rotate(gameState === 'TITLE' ? 0 : player.tilt);
    ctx.translate(-player.width * 0.5, -player.height * 0.5);

    const wheelRadius = 9;
    const rearWheelX = 9;
    const frontWheelX = 35;
    const wheelY = player.height - wheelRadius;

    [rearWheelX, frontWheelX].forEach((wx) => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelRadius - 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(wheelAngle) * 5, wheelY + Math.sin(wheelAngle) * 5);
      ctx.lineTo(wx - Math.cos(wheelAngle) * 5, wheelY - Math.sin(wheelAngle) * 5);
      ctx.stroke();
    });

    ctx.strokeStyle = gameMode === 'infinite' ? '#06b6d4' : '#ef4444';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rearWheelX, wheelY);
    ctx.lineTo(20, wheelY);
    ctx.lineTo(29, wheelY - 11);
    ctx.lineTo(15, wheelY - 11);
    ctx.closePath();
    ctx.moveTo(frontWheelX, wheelY);
    ctx.lineTo(27, wheelY - 16);
    ctx.stroke();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(25, wheelY - 16);
    ctx.lineTo(31, wheelY - 16);
    ctx.stroke();

    if (gameMode === 'infinite') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(18, 12);
      ctx.quadraticCurveTo(
        6,
        10 + Math.sin(wheelAngle * 1.5) * 4,
        -6,
        14 + Math.cos(wheelAngle * 1.5) * 5
      );
      ctx.stroke();
    }

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(15, wheelY - 12);
    ctx.lineTo(20, 10);
    ctx.lineTo(29, wheelY - 16);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(21, 4, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function draw() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (gameMode === 'infinite' && gameState === 'PLAYING') {
      skyGrad.addColorStop(0, '#0284c7');
      skyGrad.addColorStop(0.6, '#38bdf8');
      skyGrad.addColorStop(1, '#e0f2fe');
    } else {
      skyGrad.addColorStop(0, '#38bdf8');
      skyGrad.addColorStop(0.65, '#bae6fd');
      skyGrad.addColorStop(1, '#f0f9ff');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    hills.forEach((h) => {
      ctx.fillStyle =
        gameMode === 'infinite' && gameState === 'PLAYING' ? '#7dd3fc' : '#86efac';
      ctx.beginPath();
      ctx.moveTo(h.x, height);
      ctx.quadraticCurveTo(h.x + h.w * 0.5, height - h.h * 2, h.x + h.w, height);
      ctx.closePath();
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    clouds.forEach((c) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.arc(20, -6, 26, 0, Math.PI * 2);
      ctx.arc(42, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    platforms.forEach((p) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(p.x, p.y, p.width, p.height);

      ctx.fillStyle = '#451a03';
      ctx.fillRect(p.x, p.y, 8, p.height);

      ctx.fillStyle =
        gameMode === 'infinite' && gameState === 'PLAYING' ? '#22d3ee' : '#22c55e';
      ctx.fillRect(p.x, p.y, p.width, 12);

      ctx.fillStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x, p.y, p.width, p.height);

      if (p.hasSpike) {
        const sx = p.x + p.spikeOffset;
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sx - 11, p.y);
        ctx.lineTo(sx, p.y - 24);
        ctx.lineTo(sx + 11, p.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    });

    ripples.forEach((r) => {
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    particles.forEach((pt) => {
      ctx.save();
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.alpha);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    drawBicyclePlayer();
  }

  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const elapsed = timestamp - lastTimestamp;
    lastTimestamp = timestamp;
    const dtFactor = Math.min(elapsed / 16.667, 2.5);

    update(dtFactor);
    draw();
    requestAnimationFrame(gameLoop);
  }

  initBackground();
  spawnInitialPlatforms();

  if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
    window.PAudioUI.bindPortalBackLinks('chari_so');
  }

  const bindActionButton = (btnElement, handler) => {
    if (window.PAudioUI && typeof window.PAudioUI.bindAction === 'function') {
      window.PAudioUI.bindAction(btnElement, handler, {
        cooldownMs: 350,
        stopPropagation: true,
        bindTouchEnd: true
      });
      return;
    }
    if (!btnElement) return;
    btnElement.addEventListener('click', handler);
  };

  bindActionButton(btnNormalMode, () => {
    trackEvent('select_content', {
      content_type: 'game_mode',
      item_id: 'normal_2jump_mode'
    });
    startGame('normal');
  });

  bindActionButton(btnInfiniteMode, () => {
    trackEvent('select_content', {
      content_type: 'game_mode',
      item_id: 'infinite_jump_mode'
    });
    startGame('infinite');
  });

  bindActionButton(btnRetry, () => {
    startGame(gameMode);
  });

  bindActionButton(btnSwitchMode, () => {
    gameState = 'TITLE';
    gameoverScreen.classList.add('hidden');
    hud.classList.add('hidden');
    startScreen.classList.remove('hidden');
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (gameState === 'PLAYING') {
      e.preventDefault();
      triggerJump();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      if (gameState === 'PLAYING') {
        e.preventDefault();
        triggerJump();
      }
    }
  });

  if (window.I18N) {
    I18N.mountToggle('#crsLangHost', { compact: true });
    I18N.onChange(applyCrsLanguage, true);
  } else {
    applyCrsLanguage();
  }

  let loopStarted = false;
  function ensureLoopStarted() {
    if (loopStarted) return;
    loopStarted = true;
    resizeCanvas();
    requestAnimationFrame(gameLoop);
  }
  window.addEventListener('load', ensureLoopStarted);
  ensureLoopStarted();
})();
