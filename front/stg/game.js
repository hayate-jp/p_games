(() => {
  'use strict';
  if (window.GaTracker && typeof window.GaTracker.init === 'function') {
    GaTracker.init({
      gameName: 'stg_danmaku',
      configPath: '../config.ini',
      config: {
        send_page_view: true,
        page_title: '幻想弾幕・花月夜',
        page_path: '/front/stg/index.html',
        app_name: 'KagetsuyaDanmaku_STG'
      },
      defaultParams: {
        game_name: 'stg_danmaku',
        language: window.I18N ? window.I18N.getLang() : 'ja'
      }
    });
  }
})();

(() => {
  'use strict';

  // =========================================================================
  // 1. 多言語辞書（日本語 / English）& ヘルパー
  // =========================================================================
  const STG_DICT = {
    ja: {
      _pageTitle: '幻想弾幕・花月夜 | 和風・東方ライク縦型弾幕STG',
      _metaDesc: '5人の和風ちびキャラから選んで挑む、エンドレス・ボスラッシュ型縦型弾幕シューティング。PC・スマホ完全対応。',
      brandTitle: '🌸 幻想弾幕・花月夜',
      autoShotOn: 'AUTO ON',
      autoShotOff: 'AUTO OFF',
      pauseBtn: '⏸ ポーズ',
      panelHero: '出撃キャラ / HEROINE',
      panelStatus: '戦況 / STATUS',
      statWave: 'WAVE',
      statScore: 'SCORE',
      statBest: 'BEST',
      statLives: '残機 / LIVES',
      statBombs: '霊撃 / BOMBS',
      statGraze: 'GRAZE',
      statBombGauge: '霊撃ゲージ',
      panelUpgrades: '自動霊力覚醒 / OVERDRIVE',
      noUpgradesYet: 'Waveクリア毎に自動で超強化を獲得！',
      touchFocus: '集中',
      touchBomb: '霊撃',
      titleKicker: 'ENDLESS BOSS RUSH DANMAKU',
      titleMain: '幻想弾幕・花月夜',
      titleSub: '5人の和風ちびキャラで挑む、和風・東方ライク縦型弾幕STG',
      lblNormal: '通常:',
      lblFocus: '集中:',
      lblBomb: '霊撃:',
      selectCharLabel: '▼ 出撃キャラクターを選択',
      startBtn: '🌸 出撃する（START）',
      titleHint: 'PC: 矢印/WASD移動・Shift低速・X/Space霊撃 ｜ スマホ: 画面ドラッグ相対移動',
      upgModalTitle: '✨ 霊力強化を1つ選択',
      upgModalSub: '次のボスへ挑む前に能力をビルドしよう',
      pauseTitle: '一時停止中',
      pauseSub: 'P / Esc キー、または下のボタンで再開します',
      resumeBtn: '▶ 再開する',
      backTitleBtn: 'タイトル・キャラ選択へ戻る',
      gameoverTitle: '満身創痍・撤退！',
      newBestBanner: '🏆 NEW RECORD!',
      resScore: 'SCORE',
      resWave: '到達 WAVE',
      resGraze: '最大グレイズ',
      resCharBest: 'キャラ自己ベスト',
      retryBtn: '🔄 同じキャラでもう一度',
      changeCharBtn: 'キャラ選択へ戻る',
      panelControls: '操作ガイド / CONTROLS',
      ctrlMove: '移動（通常：高速）',
      ctrlFocus: '低速移動＋正面集中',
      ctrlShot: 'ショット（AUTO切替可）',
      ctrlBomb: '霊撃（ボム発動）',
      ctrlPause: 'ポーズ',
      panelMechanics: '極意 / MECHANICS',
      mechHitbox: '<b>極小判定:</b> 自機中心の白い点(2.5px)のみ被弾。敵弾判定は見た目の60%！',
      mechGraze: '<b>グレイズ循環:</b> 弾をギリギリで掠めるとスコア＆霊撃ゲージ上昇、満タンでボム+1！',
      mechDeathbomb: '<b>喰らいボム:</b> 被弾後 0.15秒以内にボムを押すと残機減少を回避可能！',
      mechBossMarker: '<b>BOSS位置:</b> 画面最下部の <b>▲ BOSS</b> に合わせると下を見ながら攻撃可能。',
      panelBoss: '現在の強敵 / BOSS',
      sideBossDefault: '4体の和風ボスがローテーションで出現し、Waveが進むほど弾幕が華麗に進化します。'
    },
    en: {
      _pageTitle: 'Kagetsuya Danmaku | Japanese Bullet Hell Boss Rush',
      _metaDesc: 'Pick from 5 Japanese chibi heroines in an endless Touhou-style vertical bullet hell boss rush for PC & mobile.',
      brandTitle: '🌸 Kagetsuya Danmaku',
      autoShotOn: 'AUTO ON',
      autoShotOff: 'AUTO OFF',
      pauseBtn: '⏸ Pause',
      panelHero: 'HEROINE',
      panelStatus: 'BATTLE STATUS',
      statWave: 'WAVE',
      statScore: 'SCORE',
      statBest: 'BEST',
      statLives: 'LIVES',
      statBombs: 'BOMBS',
      statGraze: 'GRAZE',
      statBombGauge: 'BOMB GAUGE',
      panelUpgrades: 'AUTO OVERDRIVE',
      noUpgradesYet: 'Auto-unlocks Overdrive perks on every Wave clear!',
      touchFocus: 'FOCUS',
      touchBomb: 'BOMB',
      titleKicker: 'ENDLESS BOSS RUSH DANMAKU',
      titleMain: 'Kagetsuya Danmaku',
      titleSub: 'Touhou-style Japanese vertical bullet hell with 5 chibi heroines',
      lblNormal: 'Normal:',
      lblFocus: 'Focus:',
      lblBomb: 'Bomb:',
      selectCharLabel: '▼ Select Your Heroine',
      startBtn: '🌸 Launch Battle (START)',
      titleHint: 'PC: Arrows/WASD Move • Shift Focus • X/Space Bomb | Mobile: Drag anywhere',
      upgModalTitle: '✨ Choose 1 Spirit Upgrade',
      upgModalSub: 'Power up your build before the next boss wave',
      pauseTitle: 'PAUSED',
      pauseSub: 'Press P / Esc or click below to resume',
      resumeBtn: '▶ Resume Battle',
      backTitleBtn: 'Return to Character Select',
      gameoverTitle: 'BATTLE ENDED',
      newBestBanner: '🏆 NEW RECORD!',
      resScore: 'SCORE',
      resWave: 'WAVE REACHED',
      resGraze: 'MAX GRAZE',
      resCharBest: 'HEROINE BEST',
      retryBtn: '🔄 Retry Same Heroine',
      changeCharBtn: 'Change Heroine',
      panelControls: 'CONTROLS',
      ctrlMove: 'Move (Normal Speed)',
      ctrlFocus: 'Slow Focus + Concentrated Shot',
      ctrlShot: 'Fire (Auto-Shot toggleable)',
      ctrlBomb: 'Spirit Bomb',
      ctrlPause: 'Pause / Resume',
      panelMechanics: 'CORE MECHANICS',
      mechHitbox: '<b>Tiny Hitbox:</b> Only the 2.5px center core can be hit. Enemy bullets use 60% visual radius!',
      mechGraze: '<b>Graze Loop:</b> Skim bullets to gain Score & Bomb Gauge — 100% grants +1 Bomb!',
      mechDeathbomb: '<b>Deathbomb:</b> Press Bomb within 0.15s of getting hit to cancel life loss!',
      mechBossMarker: '<b>Boss Tracker:</b> Track the <b>▲ BOSS</b> marker on the bottom edge while dodging.',
      panelBoss: 'CURRENT BOSS',
      sideBossDefault: '4 Japanese bosses rotate endlessly with escalating spell cards each wave.'
    }
  };

  const isEn = () => Boolean(window.I18N && window.I18N.isEn());
  const L = (ja, en) => (isEn() ? en : ja);

  // =========================================================================
  // 2. Web Audio API プロシージャル効果音エンジン（外部音声ゼロ）
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.controller =
        window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
          ? window.PAudioUI.createSoundManager({ gameId: 'stg' })
          : null;
      this._fallbackCtx = null;
      this._fallbackMuted = false;
      this.lastShotAt = 0;
      this.lastHitAt = 0;
      this.lastGrazeAt = 0;
      this.itemCombo = 0;
      this.lastItemAt = 0;
    }

    get ctx() {
      return this.controller ? this.controller.getRawContext() : this._fallbackCtx;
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
      if (this.controller) {
        this.controller.unlock(true);
        return;
      }
      try {
        if (!this._fallbackCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this._fallbackCtx = new AC();
        }
        if (this._fallbackCtx && this._fallbackCtx.state === 'suspended') {
          this._fallbackCtx.resume().catch(() => {});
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

    _tone(freqStart, freqEnd, dur, type, vol, delay = 0) {
      if (this.muted || !this.ctx) return;
      const t = this._now() + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freqStart), t);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
      }
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    }

    _noise(dur, vol, hpFreq = 900, delay = 0) {
      if (this.muted || !this.ctx) return;
      const t = this._now() + delay;
      const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / sampleCount, 1.4);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = hpFreq > 0 ? 'highpass' : 'lowpass';
      filter.frequency.setValueAtTime(Math.abs(hpFreq) || 800, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t);
    }

    shot(focus = false) {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastShotAt < 0.055) return;
      this.lastShotAt = t;
      this._tone(focus ? 880 : 720, focus ? 420 : 340, 0.045, 'triangle', 0.035);
    }

    hit() {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastHitAt < 0.04) return;
      this.lastHitAt = t;
      this._tone(210, 95, 0.035, 'square', 0.025);
    }

    graze() {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastGrazeAt < 0.035) return;
      this.lastGrazeAt = t;
      this._noise(0.035, 0.06, 3600);
      this._tone(2200, 3200, 0.03, 'sine', 0.035);
    }

    item() {
      if (this.muted || !this.ctx) return;
      const t = this._now();
      if (t - this.lastItemAt < 0.028) return;
      if (t - this.lastItemAt > 0.35) this.itemCombo = 0;
      else this.itemCombo = Math.min(14, this.itemCombo + 1);
      this.lastItemAt = t;
      // 和風ヨナ抜きペンタトニック（D E F# A B）で連打チャイム
      const scale = [587.3, 659.3, 740.0, 880.0, 987.8, 1174.7, 1318.5, 1480.0, 1760.0];
      const freq = scale[this.itemCombo % scale.length] * (this.itemCombo >= 9 ? 1.25 : 1);
      this._tone(freq, freq * 1.04, 0.08, 'sine', 0.055);
    }

    bomb(isDeathbomb = false) {
      if (this.muted || !this.ctx) return;
      this._tone(160, 38, 0.55, 'sine', 0.22);
      this._noise(0.42, 0.14, -1200);
      const chord = isDeathbomb ? [523.3, 659.3, 784.0, 1046.5] : [440, 587.3, 659.3, 880];
      chord.forEach((f, idx) => {
        this._tone(f, f * 1.08, 0.45, 'triangle', 0.06, idx * 0.04);
      });
    }

    bossDefeat() {
      if (this.muted || !this.ctx) return;
      this._tone(140, 28, 0.85, 'sawtooth', 0.16);
      this._tone(110, 34, 0.95, 'sine', 0.24);
      this._noise(0.75, 0.2, -900);
      [587.3, 880, 1174.7, 1480].forEach((f, i) => {
        this._tone(f, f * 1.02, 0.55, 'sine', 0.055, 0.08 + i * 0.06);
      });
    }

    playerHit() {
      if (this.muted || !this.ctx) return;
      this._tone(420, 75, 0.35, 'sawtooth', 0.14);
      this._noise(0.28, 0.15, -1400);
    }

    bombGain() {
      if (this.muted || !this.ctx) return;
      [587.3, 880, 1174.7].forEach((f, i) => {
        this._tone(f, f, 0.16, 'triangle', 0.08, i * 0.06);
      });
    }

    upgrade() {
      if (this.muted || !this.ctx) return;
      [523.3, 659.3, 784.0, 1046.5].forEach((f, i) => {
        this._tone(f, f * 1.02, 0.18, 'triangle', 0.075, i * 0.055);
      });
    }
  }

  const sfx = new SoundEngine();

  // =========================================================================
  // 3. 選べる可愛い和風ちびキャラ 5人データ定義
  // =========================================================================
  const CHARACTERS = [
    {
      id: 'sakura',
      nameJa: 'さくら', nameEn: 'Sakura',
      roleJa: '巫女・桜', roleEn: 'Sakura Shrine Maiden',
      quoteJa: '「舞い散れ、千本桜の結界！」',
      quoteEn: '"Scatter and bloom — Barrier of a Thousand Blossoms!"',
      normalJa: '拡散札＋自動追尾の桜花札',
      normalEn: 'Spread ofuda + homing sakura talismans',
      focusJa: '桜花札が正面ボスへ集中連射',
      focusEn: 'Concentrated forward sakura stream',
      bombNameJa: '桜花結界・散華',
      bombNameEn: 'Sakura Barrier: Falling Petals',
      bombJa: '桜吹雪の結界で全弾消去＆全体大ダメージ',
      bombEn: 'Petal barrier clears all bullets & deals heavy screen damage',
      speedNormal: 270,
      speedFocus: 118,
      palette: {
        hair: '#1e162b', hairHi: '#4a3560',
        eyes: '#e11d48', eyeLight: '#fda4af',
        outfitMain: '#fff7ed', outfitSub: '#dc2626', accent: '#f43f5e',
        gold: '#fbbf24', aura: '#fb7185', skin: '#ffe7d6'
      },
      hairStyle: 'long',
      headwear: 'mikoRibbon',
      swayPart: 'ribbonTails',
      outfitStyle: 'miko'
    },
    {
      id: 'hotaru',
      nameJa: 'ほたる', nameEn: 'Hotaru',
      roleJa: '狐の陰陽師', roleEn: 'Kitsune Onmyoji',
      quoteJa: '「焼き払え、九尾の黄金閃光！」',
      quoteEn: '"Incinerate all — Nine-Tail Golden Flash!"',
      normalJa: '2本の中太・霊光レーザー',
      normalEn: 'Twin medium spirit lasers (piercing)',
      focusJa: '1本の極太貫通「黄金霊光レーザー」',
      focusEn: 'Single ultra-thick piercing Golden Spirit Beam',
      bombNameJa: '九尾閃光・天照',
      bombNameEn: 'Nine-Tail Flash: Amaterasu',
      bombJa: '正面に極太の「九尾閃光」を照射',
      bombEn: 'Fires a massive frontal Nine-Tail solar beam',
      speedNormal: 265,
      speedFocus: 112,
      palette: {
        hair: '#f59e0b', hairHi: '#fef08a',
        eyes: '#d97706', eyeLight: '#fde047',
        outfitMain: '#fefce8', outfitSub: '#d97706', accent: '#facc15',
        gold: '#fde047', aura: '#fbbf24', skin: '#ffebd8'
      },
      hairStyle: 'twintails',
      headwear: 'foxEars',
      swayPart: 'foxTail',
      outfitStyle: 'onmyoji'
    },
    {
      id: 'aoi',
      nameJa: 'あおい', nameEn: 'Aoi',
      roleJa: '雪女・水神', roleEn: 'Snow Spirit',
      quoteJa: '「凍てつけ、絶対防御の氷鏡！」',
      quoteEn: '"Freeze solid — Absolute Ice Mirror!"',
      normalJa: '5方向ワイド氷柱（式神処理◎）',
      normalEn: '5-way wide icicle fan (clears familiars)',
      focusJa: '正面収束の集中氷柱連射',
      focusEn: 'Tightly converged frontal icicle barrage',
      bombNameJa: '氷鏡結界・絶対零度',
      bombNameEn: 'Ice Mirror: Absolute Zero',
      bombJa: '自機周囲に絶対防御の「氷鏡バリア」展開',
      bombEn: 'Deploys an absolute-defense Ice Mirror Barrier',
      speedNormal: 258,
      speedFocus: 110,
      palette: {
        hair: '#dbeafe', hairHi: '#ffffff',
        eyes: '#0284c7', eyeLight: '#7dd3fc',
        outfitMain: '#f0f9ff', outfitSub: '#0ea5e9', accent: '#38bdf8',
        gold: '#bae6fd', aura: '#38bdf8', skin: '#fff1eb'
      },
      hairStyle: 'bob',
      headwear: 'iceCrystal',
      swayPart: 'hagoromo',
      outfitStyle: 'yuki'
    },
    {
      id: 'kaede',
      nameJa: 'かえで', nameEn: 'Kaede',
      roleJa: 'くノ一・紅葉', roleEn: 'Maple Kunoichi',
      quoteJa: '「刹那の見切り、紅葉一閃！」',
      quoteEn: '"A blink in time — Maple Flash Slash!"',
      normalJa: '移動最速、中距離苦無連射',
      normalEn: 'Fastest speed, mid-range kunai volley',
      focusJa: '至近距離で威力＆スコア1.5倍の超連射',
      focusEn: 'Point-blank hyper-volley (1.5× DMG & Score)',
      bombNameJa: '紅葉時雨・閃光斬',
      bombNameEn: 'Crimson Rain: Flash Slash',
      bombJa: '敵弾スロー演出＋画面全体斬撃',
      bombEn: 'Bullet-time slow motion + full-screen blade slashes',
      speedNormal: 325,
      speedFocus: 138,
      palette: {
        hair: '#14532d', hairHi: '#34d399',
        eyes: '#ea580c', eyeLight: '#fdba74',
        outfitMain: '#064e3b', outfitSub: '#ef4444', accent: '#f97316',
        gold: '#fbbf24', aura: '#34d399', skin: '#ffe7d4'
      },
      hairStyle: 'ponytail',
      headwear: 'ninjaBand',
      swayPart: 'redScarf',
      outfitStyle: 'kunoichi'
    },
    {
      id: 'murasaki',
      nameJa: 'むらさき', nameEn: 'Murasaki',
      roleJa: '妖怪・月詠', roleEn: 'Moon Yokai',
      quoteJa: '「月下に還れ、星屑の供物よ！」',
      quoteEn: '"Return beneath the moon — Harvest of Starlight!"',
      normalJa: '自機を追従する鬼火オプション弾',
      normalEn: 'Trailing Onibi wisps firing spectral shots',
      focusJa: '鬼火が正面固定され集中砲火',
      focusEn: 'Onibi lock forward for concentrated barrage',
      bombNameJa: '月詠変換・万象星屑',
      bombNameEn: 'Tsukuyomi Transmute: Starlight',
      bombJa: '全敵弾を高得点＋ボム欠片アイテムに変換',
      bombEn: 'Transmutes all enemy bullets into high score + bomb shards',
      speedNormal: 262,
      speedFocus: 114,
      palette: {
        hair: '#3b0764', hairHi: '#c084fc',
        eyes: '#a855f7', eyeLight: '#e9d5ff',
        outfitMain: '#1e1b4b', outfitSub: '#9333ea', accent: '#c084fc',
        gold: '#fde047', aura: '#c084fc', skin: '#fff0eb'
      },
      hairStyle: 'odango',
      headwear: 'crescentMoon',
      swayPart: 'spiritRibbon',
      outfitStyle: 'gothicWa'
    }
  ];

  // 自機スプライト画像（背景・周囲の装飾を除去済みの透過PNG）
  const playerSpriteImg = new Image();
  let playerSpriteReady = false;
  playerSpriteImg.onload = () => {
    playerSpriteReady = playerSpriteImg.naturalWidth > 0 && playerSpriteImg.naturalHeight > 0;
  };
  playerSpriteImg.src = './player.png';

  // =========================================================================
  // 4. データ駆動の共通ちびキャラ描画エンジン
  //    ・view: 'back' → 東方ライクな背面・見下ろし飛行スプライト（自機用）
  //    ・view: 'front' / bustUp: true → 正面バストアップ（キャラ選択・カットイン用）
  // =========================================================================
  function drawChibiBackView(ctx, charData, opts) {
    const {
      x = 0,
      y = 0,
      scale = 0.64,
      time = 0,
      tilt = 0,
      focusBlend = 0,
      alpha = 1
    } = opts;

    const p = charData.palette;
    const sway = Math.sin(time * 7.5);
    const swaySlow = Math.sin(time * 4.2);
    const flutter = Math.sin(time * 13.0);
    const bob = Math.sin(time * 6.5) * 1.1;
    // 移動方向と逆向きに髪・スカート・リボンがなびく（東方風バンキング）
    const windX = -tilt * 22;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y + bob);
    ctx.rotate(tilt * 0.65);
    ctx.scale(scale, scale);

    // --- 上昇気流・集中オーラ（妖精大戦争風の縦方向オーラ） ---
    if (focusBlend > 0.05) {
      const auraH = 44 + focusBlend * 16;
      const vGrad = ctx.createLinearGradient(0, -auraH * 0.85, 0, auraH * 0.65);
      vGrad.addColorStop(0, p.aura + '00');
      vGrad.addColorStop(0.45, p.aura + '55');
      vGrad.addColorStop(1, p.aura + '00');
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.ellipse(0, -4, 24, auraH * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 柔らかい足元〜背面のグロー
    const backGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 36);
    backGlow.addColorStop(0, p.aura + '44');
    backGlow.addColorStop(1, p.aura + '00');
    ctx.fillStyle = backGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();

    // ゲーム内自機スプライト画像が読み込み済みなら画像を描画（未読み込み時はフォールバック）
    if (playerSpriteReady) {
      const spriteW = 62;
      const spriteH = spriteW * (playerSpriteImg.naturalHeight / playerSpriteImg.naturalWidth);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(playerSpriteImg, -spriteW * 0.5, -spriteH * 0.5, spriteW, spriteH);
      ctx.restore();
      return;
    }

    // --- 背面パーツ1：羽・羽衣・尻尾・スカーフ（背面最奥〜外側） ---
    if (charData.swayPart === 'hagoromo') {
      // あおい：妖精・氷精風の6枚結晶翼＋ふわっとした羽衣
      ctx.save();
      [-1, 1].forEach(dir => {
        [
          { ang: -0.58, len: 31, w: 6.2 },
          { ang: -0.14, len: 36, w: 7.2 },
          { ang: 0.34, len: 28, w: 5.8 }
        ].forEach((wing, wi) => {
          ctx.save();
          ctx.translate(dir * 8, -3 + wi * 3);
          ctx.rotate(dir * (wing.ang + Math.sin(time * 8 + wi) * 0.08));
          const wg = ctx.createLinearGradient(0, 0, dir * wing.len, 0);
          wg.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
          wg.addColorStop(0.55, 'rgba(56, 189, 248, 0.78)');
          wg.addColorStop(1, 'rgba(186, 230, 253, 0.25)');
          ctx.fillStyle = wg;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(dir * wing.len * 0.55, -wing.w);
          ctx.lineTo(dir * wing.len, 0);
          ctx.lineTo(dir * wing.len * 0.55, wing.w);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      });
      // ふわっと漂う羽衣
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-28 + windX * 0.4, 16 + sway * 3);
      ctx.bezierCurveTo(-18, -14 + swaySlow * 3, 18, -14 - swaySlow * 3, 28 + windX * 0.4, 16 - sway * 3);
      ctx.stroke();
      ctx.restore();
    } else if (charData.swayPart === 'foxTail') {
      // ほたる：フワフワ大きな狐尻尾（後ろへ揺れる）
      ctx.save();
      ctx.translate(windX * 0.3, 14);
      ctx.rotate(swaySlow * 0.28 + windX * 0.02);
      ctx.fillStyle = p.hair;
      ctx.strokeStyle = '#3b2408';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.bezierCurveTo(-18, 12, -12, 34, 2, 36);
      ctx.bezierCurveTo(16, 32, 18, 10, 5, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.ellipse(1, 29, 7.5, 6.5, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (charData.swayPart === 'redScarf') {
      // かえで：風になびく長い赤スカーフ
      ctx.save();
      ctx.fillStyle = p.outfitSub;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.quadraticCurveTo(10 + windX * 0.8, 10 + sway * 4, 16 + windX * 1.4, 30 + flutter * 3);
      ctx.lineTo(8 + windX * 1.3, 33 + flutter * 2);
      ctx.quadraticCurveTo(3 + windX * 0.6, 14, -8, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // --- ちょこんと見える足（飛行中の白足袋／ブーツ） ---
    const kickL = Math.sin(time * 9.5) * 2.4;
    const kickR = Math.sin(time * 9.5 + Math.PI) * 2.4;
    ctx.fillStyle = '#fff7ed';
    ctx.strokeStyle = '#1e162b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-6 + windX * 0.35, 22 + kickL, 3.3, 5.2, 0.15, 0, Math.PI * 2);
    ctx.ellipse(6 + windX * 0.35, 22 + kickR, 3.3, 5.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // --- 広がるスカート／袴（東方ドット風の裾フリル付き） ---
    ctx.save();
    // 白いペチコート／フリル下地
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#181024';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.quadraticCurveTo(-22 + windX * 0.5, 16, -20 + windX * 0.7, 23 + flutter * 0.8);
    ctx.quadraticCurveTo(-10 + windX * 0.5, 26, 0 + windX * 0.55, 23.5 - flutter * 0.7);
    ctx.quadraticCurveTo(10 + windX * 0.5, 26, 20 + windX * 0.7, 23 + flutter * 0.8);
    ctx.quadraticCurveTo(22 + windX * 0.5, 16, 12, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // メインの袴・スカート（サブ配色）
    ctx.fillStyle = p.outfitSub;
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.quadraticCurveTo(-20 + windX * 0.45, 13, -18 + windX * 0.65, 20.5 + flutter * 0.7);
    ctx.quadraticCurveTo(0 + windX * 0.5, 24.5, 18 + windX * 0.65, 20.5 - flutter * 0.7);
    ctx.quadraticCurveTo(20 + windX * 0.45, 13, 11, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // スカートのプリーツ陰影線
    ctx.strokeStyle = 'rgba(15, 10, 28, 0.32)';
    ctx.lineWidth = 1.4;
    [-7, 0, 7].forEach(px => {
      ctx.beginPath();
      ctx.moveTo(px * 0.7, 4);
      ctx.lineTo(px * 1.4 + windX * 0.5, 20.5);
      ctx.stroke();
    });
    ctx.restore();

    // --- 広がる和装の袖（霊夢・巫女服のような大きく揺れる袖） ---
    ctx.save();
    ctx.strokeStyle = '#181024';
    ctx.lineWidth = 1.9;
    [-1, 1].forEach(dir => {
      ctx.fillStyle = p.outfitMain;
      ctx.beginPath();
      ctx.moveTo(dir * 7, -10);
      ctx.quadraticCurveTo(dir * 23, -6, dir * 24 + windX * 0.35, 9 + sway * 1.8 * dir);
      ctx.quadraticCurveTo(dir * 16 + windX * 0.25, 12, dir * 10, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 袖のアクセント紐（紅白の袖結び）
      ctx.strokeStyle = p.outfitSub;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(dir * 12, -4);
      ctx.lineTo(dir * 19 + windX * 0.2, 2);
      ctx.stroke();
      ctx.strokeStyle = '#181024';
      ctx.lineWidth = 1.9;
    });

    // 上衣の背中
    ctx.fillStyle = p.outfitMain;
    ctx.beginPath();
    ctx.moveTo(-10, -11);
    ctx.lineTo(10, -11);
    ctx.lineTo(12, 4);
    ctx.lineTo(-12, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 背中の帯リボン結び
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(-9, -3);
    ctx.lineTo(-8, 6);
    ctx.closePath();
    ctx.moveTo(0, 1);
    ctx.lineTo(9, -3);
    ctx.lineTo(8, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.gold;
    ctx.beginPath();
    ctx.arc(0, 1.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- 頭部（後ろ姿：後頭部の丸み＋風になびく後ろ髪） ---
    ctx.save();
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#140f1e';
    ctx.lineWidth = 2.1;

    if (charData.hairStyle === 'long') {
      // さくら：背中を覆う艶やかな黒髪ロング
      ctx.beginPath();
      ctx.arc(0, -17, 15.5, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(18 + windX * 0.3, -2, 13 + windX * 0.65, 11 + flutter * 0.9);
      ctx.lineTo(6 + windX * 0.55, 7);
      ctx.lineTo(0 + windX * 0.6, 13 - flutter * 0.8);
      ctx.lineTo(-6 + windX * 0.55, 7);
      ctx.lineTo(-13 + windX * 0.65, 11 + flutter * 0.9);
      ctx.quadraticCurveTo(-18 + windX * 0.3, -2, -15.5, -17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (charData.hairStyle === 'twintails') {
      // ほたる：風になびく金髪ツインテール＋後頭部
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(dir * 12, -17);
        ctx.bezierCurveTo(dir * 25 + windX * 0.4, -10, dir * 24 + windX * 0.8, 8, dir * 13 + windX * 1.1, 18 + sway * 2 * dir);
        ctx.bezierCurveTo(dir * 9 + windX * 0.6, 10, dir * 8, -4, dir * 8, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(0, -17, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (charData.hairStyle === 'bob') {
      // あおい：銀髪ボブの丸い後ろ姿
      ctx.beginPath();
      ctx.arc(0, -17, 15.5, Math.PI * 0.85, Math.PI * 2.15);
      ctx.quadraticCurveTo(16 + windX * 0.25, -4, 11 + windX * 0.35, -1);
      ctx.quadraticCurveTo(0, 2, -11 + windX * 0.35, -1);
      ctx.quadraticCurveTo(-16 + windX * 0.25, -4, -15.5, -17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (charData.hairStyle === 'ponytail') {
      // かえで：後頭部＋元気になびく高いポニーテール
      ctx.beginPath();
      ctx.arc(0, -17, 14.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -17);
      ctx.bezierCurveTo(-11 + windX * 0.7, -2, -6 + windX * 1.2, 12, 2 + windX * 1.4, 18 + flutter * 1.8);
      ctx.bezierCurveTo(11 + windX * 0.9, 10, 10 + windX * 0.4, -3, 4, -17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // むらさき：ツインお団子＋後頭部
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.arc(dir * 14, -22, 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = p.gold;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(dir * 14, -22, 7.2, 0.3, 2.5);
        ctx.stroke();
        ctx.strokeStyle = '#140f1e';
        ctx.lineWidth = 2.1;
      });
      ctx.beginPath();
      ctx.arc(0, -16.5, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 後頭部のツヤ（天使の輪ハイライト）
    ctx.strokeStyle = p.hairHi;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = alpha * 0.65;
    ctx.beginPath();
    ctx.arc(0, -18, 10.5, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.restore();

    // --- 後ろから大きく映える頭飾り（霊夢の巨大赤リボン等） ---
    if (charData.headwear === 'mikoRibbon') {
      ctx.save();
      ctx.fillStyle = p.outfitSub;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.9;
      // 後ろへなびく長いリボンの垂れ
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(dir * 3, -21);
        ctx.quadraticCurveTo(dir * 14 + windX * 0.5, -8, dir * 13 + windX * 0.9, 5 + sway * 2 * dir);
        ctx.lineTo(dir * 6 + windX * 0.8, 1 + sway * 1.5 * dir);
        ctx.quadraticCurveTo(dir * 6 + windX * 0.3, -9, 0, -19);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // 大きな蝶リボン本体
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(0, -23);
        ctx.quadraticCurveTo(dir * 18, -34, dir * 21, -20);
        ctx.quadraticCurveTo(dir * 14, -14, 0, -20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.arc(0, -21.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (charData.headwear === 'foxEars') {
      [-1, 1].forEach(dir => {
        ctx.save();
        ctx.translate(dir * 10, -27);
        ctx.rotate(dir * (0.26 + swaySlow * 0.06));
        ctx.fillStyle = p.hair;
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-5, 4);
        ctx.lineTo(0, -11);
        ctx.lineTo(6, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    } else if (charData.headwear === 'iceCrystal') {
      // あおい：後ろ頭の青いリボン＋氷結晶飾り（チルノ風の後ろリボン感）
      ctx.save();
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.6;
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.quadraticCurveTo(dir * 13, -32, dir * 15, -21);
        ctx.quadraticCurveTo(dir * 9, -16, 0, -21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -22.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (charData.headwear === 'ninjaBand') {
      ctx.save();
      ctx.fillStyle = p.outfitSub;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -18, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (charData.headwear === 'crescentMoon') {
      ctx.save();
      ctx.translate(0, -28);
      ctx.fillStyle = p.gold;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0.25 * Math.PI, 1.75 * Math.PI);
      ctx.arc(2.8, -0.8, 5.4, 1.65 * Math.PI, 0.35 * Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawChibiCharacter(ctx, charData, opts = {}) {
    if (opts.view === 'back') {
      drawChibiBackView(ctx, charData, opts);
      return;
    }

    const {
      x = 0,
      y = 0,
      scale = 1,
      time = 0,
      tilt = 0,
      bustUp = false,
      expression = 'normal',
      alpha = 1
    } = opts;

    const p = charData.palette;
    const sway = Math.sin(time * 4.4);
    const sway2 = Math.cos(time * 3.1);
    const bob = bustUp ? Math.sin(time * 2.6) * 2.2 : Math.sin(time * 6.0) * 1.4;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y + bob);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    // 柔らかいオーラ（背後）
    const auraGrad = ctx.createRadialGradient(0, -6, 4, 0, -6, 44);
    auraGrad.addColorStop(0, p.aura + '55');
    auraGrad.addColorStop(1, p.aura + '00');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -6, 44, 0, Math.PI * 2);
    ctx.fill();

    // --- 揺れパーツ（背面レイヤー：尻尾・羽衣・リボン尾・スカーフ） ---
    ctx.save();
    if (charData.swayPart === 'foxTail') {
      // ほたる：大きなフワフワ狐尻尾
      ctx.translate(16, 18);
      ctx.rotate(0.25 + sway * 0.22);
      ctx.fillStyle = p.hair;
      ctx.strokeStyle = '#3b2408';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(22, -4, 30, -24, 14, -30);
      ctx.bezierCurveTo(2, -32, -2, -12, -4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 尻尾の白い先端
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.ellipse(15, -24, 7.5, 6.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (charData.swayPart === 'hagoromo') {
      // あおい：ふわっと浮く羽衣
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha * 0.72;
      ctx.beginPath();
      ctx.moveTo(-34, 18 + sway * 5);
      ctx.bezierCurveTo(-24, -18 + sway2 * 4, 24, -18 - sway2 * 4, 34, 18 - sway * 5);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = alpha;
    } else if (charData.swayPart === 'ribbonTails') {
      // さくら：大きな朱リボンの揺れる垂れ
      ctx.fillStyle = p.outfitSub;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.8;
      [-1, 1].forEach(dir => {
        ctx.save();
        ctx.translate(dir * 12, -16);
        ctx.rotate(dir * (0.28 + sway * 0.14));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dir * 14, 18, dir * 10, 34);
        ctx.lineTo(dir * 2, 27);
        ctx.quadraticCurveTo(dir * 5, 14, -dir * 3, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    } else if (charData.swayPart === 'redScarf') {
      // かえで：なびく赤い忍者スカーフ
      ctx.fillStyle = p.outfitSub;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(6, 4);
      ctx.quadraticCurveTo(24, 2 + sway * 6, 36, 12 + sway * 8);
      ctx.lineTo(31, 20 + sway * 7);
      ctx.quadraticCurveTo(18, 12 + sway * 4, 4, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (charData.swayPart === 'spiritRibbon') {
      // むらさき：幽玄な紫の帯リボン
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, 20 + sway * 6);
      ctx.quadraticCurveTo(-18, 6, -8, 12);
      ctx.moveTo(26, 20 - sway * 6);
      ctx.quadraticCurveTo(18, 6, 8, 12);
      ctx.stroke();
    }
    ctx.restore();

    // --- 後ろ髪レイヤー ---
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#140f1e';
    ctx.lineWidth = 2.2;
    if (charData.hairStyle === 'long') {
      ctx.beginPath();
      ctx.moveTo(-22, -12);
      ctx.quadraticCurveTo(-28 + sway * 2.5, 16, -20 + sway * 4, 34);
      ctx.quadraticCurveTo(0, 39, 20 + sway * 4, 34);
      ctx.quadraticCurveTo(28 + sway * 2.5, 16, 22, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (charData.hairStyle === 'twintails') {
      // 左右ツインテール
      [-1, 1].forEach(dir => {
        ctx.save();
        ctx.translate(dir * 18, -16);
        ctx.rotate(dir * (0.22 + sway * 0.14));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(dir * 16, 6, dir * 18, 28, dir * 8, 42);
        ctx.bezierCurveTo(dir * 1, 36, -dir * 2, 18, -dir * 4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    } else if (charData.hairStyle === 'bob') {
      ctx.beginPath();
      ctx.moveTo(-22, -14);
      ctx.quadraticCurveTo(-26, 6, -18, 15);
      ctx.quadraticCurveTo(0, 19, 18, 15);
      ctx.quadraticCurveTo(26, 6, 22, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (charData.hairStyle === 'ponytail') {
      ctx.save();
      ctx.translate(10, -24);
      ctx.rotate(0.38 + sway * 0.18);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(18, 0, 24, 22, 14, 38);
      ctx.bezierCurveTo(4, 30, 0, 14, -4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (charData.hairStyle === 'odango') {
      // お団子ツイン + サイド後ろ髪
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.arc(dir * 19, -24, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // お団子結び紐
        ctx.strokeStyle = p.gold;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dir * 19, -24, 9.5, 0.2, 2.6);
        ctx.stroke();
        ctx.strokeStyle = '#140f1e';
        ctx.lineWidth = 2.2;
      });
      ctx.beginPath();
      ctx.ellipse(0, -4, 22, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // --- 衣装＆胴体ベース（和装ちびボディ） ---
    const bodyBottom = bustUp ? 36 : 30;
    ctx.save();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = '#140f1e';

    // 袖（左右）
    [-1, 1].forEach(dir => {
      ctx.fillStyle = p.outfitMain;
      ctx.beginPath();
      ctx.moveTo(dir * 9, 8);
      ctx.quadraticCurveTo(dir * 24, 12, dir * 21, 24 + sway2 * 1.2);
      ctx.lineTo(dir * 11, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // 上衣（着物合わせ）
    ctx.fillStyle = p.outfitMain;
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(12, 6);
    ctx.lineTo(16, bodyBottom);
    ctx.lineTo(-16, bodyBottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 袴 / スカート下部（サブ配色）
    ctx.fillStyle = p.outfitSub;
    ctx.beginPath();
    ctx.moveTo(-13, 18);
    ctx.lineTo(13, 18);
    ctx.lineTo(18, bodyBottom);
    ctx.lineTo(-18, bodyBottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 和服の襟合わせ（V字）
    ctx.strokeStyle = p.outfitSub;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-6, 7);
    ctx.lineTo(0, 15);
    ctx.lineTo(6, 7);
    ctx.stroke();

    // 帯＆中央アクセント
    ctx.fillStyle = p.accent;
    ctx.fillRect(-13, 15, 26, 5);
    ctx.fillStyle = p.gold;
    ctx.beginPath();
    ctx.arc(0, 17.5, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // かえでの首元赤スカーフ
    if (charData.outfitStyle === 'kunoichi') {
      ctx.fillStyle = p.outfitSub;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 8, 12, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // --- 頭部（ちびプロポーション：丸みのある可愛い顔） ---
    ctx.fillStyle = p.skin;
    ctx.strokeStyle = '#2d1c24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -11, 20.5, 19.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // --- アニメ目（共通ハイライト付き） ---
    const eyeY = -9.5;
    [-7.8, 7.8].forEach((ex) => {
      // 白目
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 4.6, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // 虹彩グラデーション
      const irisG = ctx.createLinearGradient(ex, eyeY - 4, ex, eyeY + 5);
      irisG.addColorStop(0, '#1e1b2e');
      irisG.addColorStop(0.42, p.eyes);
      irisG.addColorStop(1, p.eyeLight);
      ctx.fillStyle = irisG;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 0.4, 3.6, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 瞳孔
      ctx.fillStyle = '#140f1e';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 0.2, 1.7, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // ツインハイライト（可愛さの決め手）
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.5, eyeY - 1.9, 1.5, 0, Math.PI * 2);
      ctx.arc(ex + 1.5, eyeY + 1.8, 0.85, 0, Math.PI * 2);
      ctx.fill();

      // 上まつ毛カーブ
      ctx.strokeStyle = '#181020';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (expression === 'fierce') {
        const slope = ex < 0 ? 1.5 : -1.5;
        ctx.moveTo(ex - 4.8, eyeY - 3.6 - slope * 0.6);
        ctx.quadraticCurveTo(ex, eyeY - 6.2, ex + 4.8, eyeY - 3.6 + slope * 0.6);
      } else {
        ctx.moveTo(ex - 4.8, eyeY - 2.8);
        ctx.quadraticCurveTo(ex, eyeY - 6.4, ex + 4.8, eyeY - 2.8);
      }
      ctx.stroke();
    });

    // 頬の赤み（チーク）
    ctx.fillStyle = 'rgba(251, 113, 133, 0.44)';
    ctx.beginPath();
    ctx.ellipse(-12.2, -4.2, 3.8, 2.1, 0, 0, Math.PI * 2);
    ctx.ellipse(12.2, -4.2, 3.8, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();

    // 口（表情切替）
    ctx.strokeStyle = '#7c2d3c';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (expression === 'fierce') {
      ctx.fillStyle = '#f43f5e';
      ctx.ellipse(0, -1.6, 2.6, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === 'focus') {
      ctx.moveTo(-2.5, -1.5);
      ctx.lineTo(2.5, -1.5);
      ctx.stroke();
    } else {
      ctx.arc(0, -2.4, 2.8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // --- 前髪＆サイドバング ---
    ctx.fillStyle = p.hair;
    ctx.strokeStyle = '#140f1e';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, -14, 21.8, Math.PI * 1.04, Math.PI * 1.96);
    // ギザギザ前髪房
    ctx.lineTo(19, -9);
    ctx.lineTo(14, -15);
    ctx.lineTo(9, -11);
    ctx.lineTo(3, -17);
    ctx.lineTo(-1, -11);
    ctx.lineTo(-7, -17);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-18, -14);
    ctx.lineTo(-21, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 髪の天使の輪ハイライト
    ctx.strokeStyle = p.hairHi;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = alpha * 0.65;
    ctx.beginPath();
    ctx.arc(0, -16, 15.5, Math.PI * 1.22, Math.PI * 1.78);
    ctx.stroke();
    ctx.globalAlpha = alpha;

    // --- 髪飾り・耳（キャラ固有シルエット） ---
    if (charData.headwear === 'mikoRibbon') {
      // さくら：大きな朱リボン
      ctx.fillStyle = p.outfitSub;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.9;
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(0, -31);
        ctx.quadraticCurveTo(dir * 16, -42, dir * 19, -29);
        ctx.quadraticCurveTo(dir * 12, -23, 0, -28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = p.gold;
      ctx.beginPath();
      ctx.arc(0, -29.5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (charData.headwear === 'foxEars') {
      // ほたる：キツネ耳（白内耳）
      [-1, 1].forEach(dir => {
        ctx.save();
        ctx.translate(dir * 13, -27);
        ctx.rotate(dir * (0.28 + sway * 0.06));
        ctx.fillStyle = p.hair;
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, 4);
        ctx.lineTo(0, -13);
        ctx.lineTo(7, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff7ed';
        ctx.beginPath();
        ctx.moveTo(-3, 2);
        ctx.lineTo(0, -8);
        ctx.lineTo(3.5, 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    } else if (charData.headwear === 'iceCrystal') {
      // あおい：氷結晶の髪飾り
      ctx.save();
      ctx.translate(-14, -27);
      ctx.rotate(time * 0.7);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.1;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 8.5, Math.sin(a) * 8.5);
        ctx.stroke();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (charData.headwear === 'ninjaBand') {
      // かえで：額当て＋紅葉の飾り
      ctx.strokeStyle = p.outfitSub;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -14, 19.8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-7, -33.5, 14, 5);
      ctx.strokeRect(-7, -33.5, 14, 5);
    } else if (charData.headwear === 'crescentMoon') {
      // むらさき：輝く黄金の三日月飾り
      ctx.save();
      ctx.translate(0, -35);
      ctx.fillStyle = p.gold;
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0.25 * Math.PI, 1.75 * Math.PI);
      ctx.arc(3, -1, 5.8, 1.65 * Math.PI, 0.35 * Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // =========================================================================
  // 5. 和風ボス4体ローテーション定義 ＆ 霊力強化プール（3択ローグライト）
  // =========================================================================
  const BOSS_DEFS = [
    {
      id: 'yozakura',
      nameJa: '夜桜の精霊・桜姫',
      nameEn: 'Sakura Spirit — Yozakura',
      tipJa: '花びら螺旋弾と式神召喚。低速と通常を使い分けよう！',
      tipEn: 'Petal spirals & Sakura Shikigami. Mix Normal and Focus shots!',
      themeColor: '#fb7185',
      accentColor: '#fde68a',
      bgTint: 'rgba(244, 63, 94, 0.14)',
      baseHp: 1350,
      spells: [
        { ja: '桜符「夜桜吹雪の円舞」', en: 'Sakura Sign "Night Blossom Waltz"' },
        { ja: '花符「満開・千本桜」', en: 'Flower Sign "Full Bloom — Thousand Petals"' }
      ]
    },
    {
      id: 'kaguya',
      nameJa: '月光の竹姫・かぐや',
      nameEn: 'Moonlight Princess — Kaguya',
      tipJa: '交差リング弾と予告線レーザー。予告線の間へ素早く退避！',
      tipEn: 'Crossing lunar rings & telegraphed lasers. Step between laser lines!',
      themeColor: '#38bdf8',
      accentColor: '#fde047',
      bgTint: 'rgba(56, 189, 248, 0.14)',
      baseHp: 1550,
      spells: [
        { ja: '月符「竹取の交差光輪」', en: 'Moon Sign "Intersecting Lunar Rings"' },
        { ja: '輝符「満月霊光レーザー」', en: 'Radiant Sign "Full Moon Spirit Laser"' }
      ]
    },
    {
      id: 'raiga',
      nameJa: '雷神童子・雷牙',
      nameEn: 'Thunder Child — Raiga',
      tipJa: '高速自機狙い楔弾と落雷弾幕。小さくチョン避けで誘導しよう！',
      tipEn: 'Aimed thunder wedges & lightning columns. Micro-dodge to stream them!',
      themeColor: '#facc15',
      accentColor: '#818cf8',
      bgTint: 'rgba(250, 204, 21, 0.12)',
      baseHp: 1700,
      spells: [
        { ja: '雷符「鳴神の楔連撃」', en: 'Thunder Sign "Narukami Wedge Volley"' },
        { ja: '嵐符「天墜・万雷」', en: 'Storm Sign "Heavenly Ten-Thousand Bolts"' }
      ]
    },
    {
      id: 'tamamo',
      nameJa: '九尾の妖狐・玉藻',
      nameEn: 'Nine-Tailed Fox — Tamamo',
      tipJa: '波紋弾＋回転十字＋狐火式神の複合スペル！霊撃も惜しまず使おう。',
      tipEn: 'Ripple mandalas, rotating crosses & foxfire familiars. Use bombs wisely!',
      themeColor: '#c084fc',
      accentColor: '#fb7185',
      bgTint: 'rgba(168, 85, 247, 0.15)',
      baseHp: 1950,
      spells: [
        { ja: '狐符「九尾の波紋曼荼羅」', en: 'Fox Sign "Nine-Tail Ripple Mandala"' },
        { ja: '妖符「紅蓮・九尾万華鏡」', en: 'Yokai Sign "Crimson Nine-Tail Kaleidoscope"' }
      ]
    }
  ];

  const UPGRADE_POOL = [
    {
      id: 'multi_way',
      icon: '🌸',
      nameJa: '弾幕増設＋2 ＆ 火力覚醒',
      nameEn: 'Multi-Way Shot +2 & Power',
      bannerJa: '霊力覚醒 >> ショット本数＋2 ＆ 火力超強化！',
      bannerEn: 'OVERDRIVE >> +2 SHOT STREAMS & POWER UP!',
      descJa: 'ショット本数を増設し全火力+16%！弾幕の密度が激増',
      descEn: 'Adds +2 extra shot streams and +16% overall damage!',
      apply: (st) => {
        st.mods.extraStreams = Math.min(4, (st.mods.extraStreams || 0) + 1);
        st.mods.damageMult *= 1.16;
      }
    },
    {
      id: 'homing_barrage',
      icon: '✨',
      nameJa: '追尾霊弾システム',
      nameEn: 'Homing Spirit Barrage',
      bannerJa: '霊力覚醒 >> 自動追尾の桜星霊弾を常時発射！',
      bannerEn: 'OVERDRIVE >> HOMING SPIRIT BARRAGE!',
      descJa: 'ボス＆式神へ自動誘導する高火力霊弾を常時追加発射',
      descEn: 'Launches extra glowing homing spirit shots with every volley',
      apply: (st) => {
        st.mods.homingVolley = Math.min(4, (st.mods.homingVolley || 0) + 1);
        st.mods.damageMult *= 1.10;
      }
    },
    {
      id: 'crit_burst',
      icon: '🔥',
      nameJa: '会心爆裂弾（2.5倍）',
      nameEn: 'Critical Burst (2.5× DMG)',
      bannerJa: '霊力覚醒 >> 会心爆裂弾！2.5倍金色クリティカル！',
      bannerEn: 'OVERDRIVE >> 2.5× CRITICAL BURST SHOTS!',
      descJa: '確率+25%で2.5倍ダメージ＆金色閃光＋スコア爆増',
      descEn: '+25% chance for 2.5× golden critical bursts & bonus score',
      apply: (st) => {
        st.mods.critChance = Math.min(0.8, (st.mods.critChance || 0) + 0.25);
        st.mods.damageMult *= 1.12;
      }
    },
    {
      id: 'hyper_rate',
      icon: '⚡',
      nameJa: '超速連射 ＆ 火力覚醒',
      nameEn: 'Hyper Fire Rate & Power',
      bannerJa: '霊力覚醒 >> 超速連射＋24% ＆ 火力＋18%！',
      bannerEn: 'OVERDRIVE >> HYPER FIRE RATE +24% & DMG +18%!',
      descJa: 'ショット連射速度を大幅加速＋全攻撃力+18%',
      descEn: 'Massively accelerates firing cadence (+24%) & damage (+18%)',
      apply: (st) => {
        st.mods.fireRateMult = Math.min(2.6, st.mods.fireRateMult * 1.24);
        st.mods.damageMult *= 1.18;
      }
    },
    {
      id: 'graze_fever',
      icon: '🌟',
      nameJa: 'グレイズ狂宴 ＆ 霊撃+1',
      nameEn: 'Graze Fever & Bomb +1',
      bannerJa: '霊力覚醒 >> 霊撃+1 ＆ グレイズ報酬2.5倍！',
      bannerEn: 'OVERDRIVE >> +1 BOMB & 2.5× GRAZE FEVER!',
      descJa: '霊撃+1即補充＆グレイズスコア・霊撃ゲージ上昇2.5倍',
      descEn: '+1 Spirit Bomb immediately & 2.5× Graze score and gauge gain',
      apply: (st) => {
        st.bombs = Math.min(6, st.bombs + 1);
        st.mods.grazeMult *= 2.5;
      }
    },
    {
      id: 'bomb_overdrive',
      icon: '💥',
      nameJa: '霊撃極大化 ＆ 補充+1',
      nameEn: 'Bomb Overdrive & +1 Bomb',
      bannerJa: '霊力覚醒 >> 霊撃+1補充 ＆ ボム威力＋35%！',
      bannerEn: 'OVERDRIVE >> +1 BOMB & +35% BOMB POWER!',
      descJa: '霊撃+1補充＆ボムの威力・持続時間を+35%強化',
      descEn: '+1 Spirit Bomb & boosts bomb damage and duration by +35%',
      apply: (st) => {
        st.bombs = Math.min(6, st.bombs + 1);
        st.mods.bombPowerMult *= 1.35;
        st.mods.damageMult *= 1.12;
      }
    },
    {
      id: 'emergency_life',
      icon: '💖',
      nameJa: '奇跡覚醒（残機+1＆霊撃+1）',
      nameEn: 'Miracle Revival (+1 Life & Bomb)',
      bannerJa: '奇跡覚醒 >> 残機+1 ＆ 霊撃+1 ＆ 火力UP！',
      bannerEn: 'MIRACLE OVERDRIVE >> +1 LIFE, +1 BOMB & POWER!',
      descJa: 'ピンチ時の自動奇跡回復！残機+1・霊撃+1・火力+15%',
      descEn: 'Clutch auto-revival! +1 Life, +1 Bomb & +15% damage',
      apply: (st) => {
        st.lives = Math.min(5, st.lives + 1);
        st.bombs = Math.min(6, st.bombs + 1);
        st.mods.damageMult *= 1.15;
      }
    }
  ];

  // =========================================================================
  // 6. 仮想解像度 480×720・DOM参照・LocalStorage自己ベスト管理
  // =========================================================================
  const W = 480;
  const H = 720;
  const PLAYER_HIT_R = 2.5;
  const PLAYER_GRAZE_R = 20;
  const DEATHBOMB_WINDOW = 0.15; // 約9フレーム（60fps換算）
  const RECORDS_KEY = 'stg_kagetsuya_records_v1';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const previewBustCanvas = document.getElementById('previewBustCanvas');
  const previewBustCtx = previewBustCanvas.getContext('2d');
  const sideCharCanvas = document.getElementById('sideCharCanvas');
  const sideCharCtx = sideCharCanvas.getContext('2d');

  const titleOverlay = document.getElementById('titleOverlay');
  const upgradeOverlay = document.getElementById('upgradeOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const gameoverOverlay = document.getElementById('gameoverOverlay');
  const touchControls = document.getElementById('touchControls');

  const btnAutoShot = document.getElementById('btnAutoShot');
  const btnMute = document.getElementById('btnMute');
  const btnPause = document.getElementById('btnPause');
  const btnTouchFocus = document.getElementById('btnTouchFocus');
  const touchFocusState = document.getElementById('touchFocusState');
  const btnTouchBomb = document.getElementById('btnTouchBomb');
  const touchBombCount = document.getElementById('touchBombCount');

  const stgStore = window.PStorage ? window.PStorage.namespace('stg') : null;

  function loadRecords() {
    const fallback = { overall: { score: 0, wave: 0, graze: 0 }, byChar: {} };
    if (stgStore) {
      const parsed = stgStore.getJSON('records', null, { legacyKeys: [RECORDS_KEY] });
      if (parsed && typeof parsed === 'object') {
        return {
          overall: parsed.overall || fallback.overall,
          byChar: parsed.byChar || {}
        };
      }
      return fallback;
    }
    try {
      const raw = localStorage.getItem(RECORDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            overall: parsed.overall || fallback.overall,
            byChar: parsed.byChar || {}
          };
        }
      }
    } catch (_) {}
    return fallback;
  }

  function saveRecords(rec) {
    if (stgStore) {
      stgStore.setJSON('records', rec);
      return;
    }
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(rec));
    } catch (_) {}
  }

  let records = loadRecords();

  function getCharRecord(charId) {
    return records.byChar[charId] || { score: 0, wave: 0, graze: 0 };
  }

  // 仮想480×720を維持しつつDPR解像度を最適化
  function syncCanvasDPR() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(W * dpr);
    const targetH = Math.round(H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  syncCanvasDPR();
  window.addEventListener('resize', syncCanvasDPR);

  // =========================================================================
  // 7. ゲームステート ＆ パララックス和風背景初期化
  // =========================================================================
  const bgStars = Array.from({ length: 48 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 0.6 + Math.random() * 1.4,
    speed: 10 + Math.random() * 20,
    phase: Math.random() * Math.PI * 2
  }));

  const bgPetals = Array.from({ length: 26 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    size: 3.5 + Math.random() * 4.5,
    vx: -14 - Math.random() * 20,
    vy: 28 + Math.random() * 42,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 3.2,
    alpha: 0.25 + Math.random() * 0.45
  }));

  const state = {
    screen: 'TITLE', // 'TITLE' | 'PLAYING' | 'UPGRADE' | 'PAUSED' | 'GAMEOVER'
    selectedCharIdx: 0,
    autoShot: true,
    time: 0,
    wave: 1,
    score: 0,
    graze: 0,
    lives: 3,
    bombs: 3,
    bombGauge: 0,
    hitstopTimer: 0,
    screenShake: 0,
    slowMoTimer: 0,
    waveClearDelay: 0,
    cutIn: null, // { charData, timer, maxTimer, isDeathbomb }
    overdriveBanner: null, // { upgrade, waveCleared, timer, maxTimer }
    boss: null,
    shikigami: [],
    playerBullets: [],
    playerBeams: [],
    enemyBullets: [],
    enemyLasers: [],
    items: [],
    particles: [],
    floatTexts: [],
    activeBomb: null,
    mods: {
      damageMult: 1,
      fireRateMult: 1,
      grazeMult: 1,
      bombPowerMult: 1,
      speedMult: 1,
      extraStreams: 0,
      homingVolley: 0,
      critChance: 0
    },
    upgradeCounts: {},
    currentUpgradeChoices: [],
    player: {
      x: W / 2,
      y: H - 115,
      tilt: 0,
      focus: false,
      focusBlend: 0,
      invulnTimer: 0,
      deathbombTimer: 0,
      shotCooldown: 0,
      trail: [],
      onibi: [
        { x: W / 2 - 28, y: H - 105 },
        { x: W / 2, y: H - 92 },
        { x: W / 2 + 28, y: H - 105 }
      ],
      iceBarrierTimer: 0
    },
    input: {
      keys: {},
      touchFocusToggle: false,
      dragPointerId: null,
      lastPointerX: 0,
      lastPointerY: 0
    }
  };

  function currentChar() {
    return CHARACTERS[state.selectedCharIdx] || CHARACTERS[0];
  }

  function trackGA(eventName, params = {}) {
    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track(eventName, Object.assign({
        game_name: 'stg_danmaku',
        language: window.I18N ? window.I18N.getLang() : 'ja'
      }, params));
    }
  }

  // =========================================================================
  // 8. ヘルパー（パーティクル・フローティングテキスト・霊撃ゲージ）
  // =========================================================================
  function addParticle(x, y, vx, vy, color, size, life, shape = 'circle') {
    if (state.particles.length > 420) return;
    state.particles.push({ x, y, vx, vy, color, size, life, maxLife: life, shape, rot: Math.random() * Math.PI * 2 });
  }

  function addBurst(x, y, color, count = 14, speedMin = 40, speedMax = 180, size = 3.5, shape = 'circle') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speedMin + Math.random() * (speedMax - speedMin);
      addParticle(x, y, Math.cos(a) * sp, Math.sin(a) * sp, color, size * (0.7 + Math.random() * 0.6), 0.35 + Math.random() * 0.35, shape);
    }
  }

  function addFloatText(x, y, text, color = '#fde68a', size = 14, life = 0.9) {
    state.floatTexts.push({ x, y, text, color, size, life, maxLife: life, vy: -34 });
  }

  function addBombGauge(amount) {
    state.bombGauge += amount;
    while (state.bombGauge >= 100) {
      state.bombGauge -= 100;
      if (state.bombs < 6) {
        state.bombs += 1;
        sfx.bombGain();
        addFloatText(state.player.x, state.player.y - 26, L('★ 霊撃 +1！', '★ BOMB +1!'), '#fde047', 16, 1.2);
        addBurst(state.player.x, state.player.y, '#fde047', 18, 60, 190, 4, 'star');
      } else {
        state.score += 3000;
        addFloatText(state.player.x, state.player.y - 26, '+3,000', '#fde047', 14, 0.9);
      }
    }
  }

  function spawnItem(x, y, type = 'sakura', autoCollect = false) {
    state.items.push({
      x, y,
      vx: (Math.random() - 0.5) * 60,
      vy: -55 - Math.random() * 45,
      type, // 'sakura' | 'star' | 'bombShard'
      autoCollect,
      rot: Math.random() * Math.PI * 2
    });
  }

  function convertAllEnemyBulletsToItems(type = 'sakura', autoCollect = true, bonusShards = false) {
    let count = 0;
    for (let i = 0; i < state.enemyBullets.length; i++) {
      const b = state.enemyBullets[i];
      let itemType = type;
      if (bonusShards && count % 6 === 0) itemType = 'bombShard';
      else if (type === 'mixed') itemType = (count % 2 === 0 ? 'sakura' : 'star');
      spawnItem(b.x, b.y, itemType, autoCollect);
      addParticle(b.x, b.y, (Math.random() - 0.5) * 40, (Math.random() - 0.5) * 40, '#ffffff', 3.2, 0.25, 'star');
      count++;
    }
    state.enemyBullets.length = 0;
    state.enemyLasers.length = 0;
    return count;
  }

  // =========================================================================
  // 9. ボス生成 ＆ 4体の和風スペルカード弾幕アルゴリズム
  // =========================================================================
  function spawnBossForWave(waveNum) {
    const def = BOSS_DEFS[(waveNum - 1) % BOSS_DEFS.length];
    const loopTier = Math.floor((waveNum - 1) / BOSS_DEFS.length);
    const hpScale = 1 + (waveNum - 1) * 0.28 + loopTier * 0.25;
    const maxHp = Math.round(def.baseHp * hpScale);

    state.boss = {
      def,
      waveNum,
      loopTier,
      x: W / 2,
      y: -70,
      targetX: W / 2,
      targetY: 132,
      hp: maxHp,
      maxHp,
      phase: 0, // 0: Spell 1, 1: Spell 2 (HP <= 50%)
      timer: 0,
      attackTimer: 0.6,
      subTimer: 0,
      moveTimer: 2.2,
      hitFlash: 0,
      entering: true,
      spellBannerTimer: 2.2,
      angleA: 0,
      angleB: 0,
      shikiCooldown: 4.5
    };

    state.shikigami.length = 0;
    state.enemyBullets.length = 0;
    state.enemyLasers.length = 0;
    syncSideBossInfo();
  }

  function spawnEnemyBullet(x, y, vx, vy, r, color, shape = 'orb', extra = null) {
    if (state.enemyBullets.length > 560) return;
    state.enemyBullets.push({
      x, y, vx, vy,
      r, // 描画半径（当たり判定は r * 0.60）
      color,
      shape, // 'orb' | 'petal' | 'wedge' | 'ring' | 'star'
      grazed: false,
      age: 0,
      ax: (extra && extra.ax) || 0,
      ay: (extra && extra.ay) || 0,
      waveAmp: (extra && extra.waveAmp) || 0,
      waveFreq: (extra && extra.waveFreq) || 0,
      baseAngle: Math.atan2(vy, vx),
      baseSpeed: Math.hypot(vx, vy)
    });
  }

  function spawnShikigami(boss, count = 2, type = 'sakura') {
    if (state.shikigami.length >= 4) return;
    const hp = Math.round(135 * (1 + (boss.waveNum - 1) * 0.22));
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      state.shikigami.push({
        x: boss.x + side * (86 + i * 16),
        y: boss.y + 38,
        orbitAngle: side < 0 ? Math.PI : 0,
        orbitRx: 98,
        orbitRy: 36,
        hp,
        maxHp: hp,
        type,
        color: boss.def.themeColor,
        fireTimer: 0.9 + i * 0.45,
        hitFlash: 0
      });
    }
    addBurst(boss.x, boss.y, boss.def.accentColor, 14, 40, 120, 3.5, 'star');
  }

  function updateBossAndPatterns(dt, bulletScale) {
    const b = state.boss;
    if (!b) return;

    b.timer += dt;
    if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 7);
    if (b.spellBannerTimer > 0) b.spellBannerTimer = Math.max(0, b.spellBannerTimer - dt);

    // 登場演出
    if (b.entering) {
      b.y += (b.targetY - b.y) * Math.min(1, dt * 4.5);
      if (Math.abs(b.y - b.targetY) < 2) {
        b.y = b.targetY;
        b.entering = false;
      }
      return;
    }

    // フェーズ移行（HP50%以下でスペルカード2へ）
    if (b.phase === 0 && b.hp <= b.maxHp * 0.5) {
      b.phase = 1;
      b.spellBannerTimer = 2.4;
      b.attackTimer = 0.55;
      b.subTimer = 0.8;
      b.shikiCooldown = 1.2;
      sfx.bomb(false);
      state.screenShake = 8;
      // フェーズ切替時の爽快な弾消し＆星変換
      convertAllEnemyBulletsToItems('star', true, false);
      addBurst(b.x, b.y, b.def.themeColor, 28, 70, 240, 4.5, 'petal');
      syncSideBossInfo();
    }

    // ボスの優雅な左右フロート移動
    b.moveTimer -= dt;
    if (b.moveTimer <= 0) {
      b.moveTimer = 2.2 + Math.random() * 1.4;
      b.targetX = 82 + Math.random() * (W - 164);
      b.targetY = 104 + Math.random() * 68;
    }
    b.x += (b.targetX - b.x) * Math.min(1, dt * 1.7);
    b.y += (b.targetY - b.y) * Math.min(1, dt * 1.7);

    const diff = 1 + Math.min(1.15, (b.waveNum - 1) * 0.12);
    const speedMul = (1 + Math.min(0.42, (b.waveNum - 1) * 0.045));
    const effDt = dt * bulletScale;
    b.attackTimer -= effDt;
    b.subTimer -= effDt;
    b.shikiCooldown -= effDt;

    const px = state.player.x;
    const py = state.player.y;
    const aimAngle = Math.atan2(py - b.y, px - b.x);

    // 4体固有のスペルカード弾幕
    if (b.def.id === 'yozakura') {
      // ① 夜桜の精霊：花びら螺旋弾＋式神召喚
      if (b.attackTimer <= 0) {
        b.attackTimer = Math.max(0.11, (b.phase === 0 ? 0.17 : 0.145) / Math.sqrt(diff));
        b.angleA += b.phase === 0 ? 0.29 : 0.34;
        b.angleB -= 0.23;
        const petals = b.phase === 0 ? 5 : 6;
        const sp = (118 + b.phase * 18) * speedMul;
        for (let i = 0; i < petals; i++) {
          const a = b.angleA + (i * Math.PI * 2) / petals;
          spawnEnemyBullet(b.x, b.y, Math.cos(a) * sp, Math.sin(a) * sp, 6.2, '#fb7185', 'petal');
        }
        if (b.phase === 1) {
          for (let i = 0; i < 4; i++) {
            const a = b.angleB + (i * Math.PI * 2) / 4;
            spawnEnemyBullet(b.x, b.y, Math.cos(a) * (sp * 0.82), Math.sin(a) * (sp * 0.82), 5.5, '#f472b6', 'orb');
          }
        }
      }
      if (b.subTimer <= 0) {
        b.subTimer = Math.max(1.1, 1.8 / Math.sqrt(diff));
        const spread = b.phase === 0 ? 3 : 5;
        for (let i = 0; i < spread; i++) {
          const a = aimAngle + (i - (spread - 1) / 2) * 0.18;
          spawnEnemyBullet(b.x, b.y, Math.cos(a) * 165 * speedMul, Math.sin(a) * 165 * speedMul, 6.5, '#fde68a', 'orb');
        }
      }
      if (b.phase === 1 && b.shikiCooldown <= 0) {
        b.shikiCooldown = 6.5;
        spawnShikigami(b, 2, 'sakura');
      }
    } else if (b.def.id === 'kaguya') {
      // ② 月光の竹姫：交差リング弾＋レーザー予告線
      if (b.attackTimer <= 0) {
        b.attackTimer = Math.max(0.55, (b.phase === 0 ? 0.85 : 0.95) / Math.sqrt(diff));
        b.angleA += 0.24;
        const n = Math.min(20, Math.round((b.phase === 0 ? 12 : 14) * Math.sqrt(diff)));
        for (let i = 0; i < n; i++) {
          const a1 = b.angleA + (i * Math.PI * 2) / n;
          const a2 = -b.angleA + (i * Math.PI * 2) / n;
          const sp1 = 128 * speedMul;
          const sp2 = 104 * speedMul;
          spawnEnemyBullet(b.x, b.y, Math.cos(a1) * sp1, Math.sin(a1) * sp1, 6.0, '#38bdf8', 'ring');
          spawnEnemyBullet(b.x, b.y, Math.cos(a2) * sp2, Math.sin(a2) * sp2, 5.5, '#fde047', 'orb');
        }
      }
      if (b.subTimer <= 0) {
        b.subTimer = b.phase === 0 ? 2.5 : 1.95;
        // 予告線レーザー（0.82秒の予告後に照射）
        const laserCount = b.phase === 0 ? 3 : 5;
        for (let i = 0; i < laserCount; i++) {
          const offset = (i - (laserCount - 1) / 2) * (b.phase === 0 ? 0.34 : 0.25);
          const ang = aimAngle + offset;
          state.enemyLasers.push({
            x: b.x,
            y: b.y,
            angle: ang,
            length: 840,
            width: 14,
            warnTimer: 0.82,
            activeTimer: 0.48,
            color: i % 2 === 0 ? '#38bdf8' : '#fde047',
            grazed: false
          });
        }
      }
    } else if (b.def.id === 'raiga') {
      // ③ 雷神童子：自機狙い楔弾＋落雷弾幕＋式神
      if (b.attackTimer <= 0) {
        b.attackTimer = Math.max(0.38, (b.phase === 0 ? 0.62 : 0.56) / Math.sqrt(diff));
        const fan = b.phase === 0 ? 5 : 7;
        const sp = 185 * speedMul;
        for (let i = 0; i < fan; i++) {
          const a = aimAngle + (i - (fan - 1) / 2) * 0.16;
          spawnEnemyBullet(b.x, b.y, Math.cos(a) * sp, Math.sin(a) * sp, 6.2, '#facc15', 'wedge');
        }
        // 周囲リング
        b.angleA += 0.38;
        const ringN = 8;
        for (let i = 0; i < ringN; i++) {
          const a = b.angleA + (i * Math.PI * 2) / ringN;
          spawnEnemyBullet(b.x, b.y, Math.cos(a) * 105 * speedMul, Math.sin(a) * 105 * speedMul, 5.6, '#818cf8', 'orb');
        }
      }
      if (b.phase === 1 && b.subTimer <= 0) {
        b.subTimer = Math.max(1.5, 2.2 / Math.sqrt(diff));
        // 垂直落雷レーザー（予告付き）
        const cols = 3 + Math.min(2, b.loopTier);
        for (let i = 0; i < cols; i++) {
          const lx = 50 + Math.random() * (W - 100);
          state.enemyLasers.push({
            x: lx,
            y: 0,
            angle: Math.PI / 2,
            length: H + 40,
            width: 18,
            warnTimer: 0.85,
            activeTimer: 0.38,
            color: '#fde047',
            grazed: false
          });
        }
      }
      if (b.phase === 1 && b.shikiCooldown <= 0) {
        b.shikiCooldown = 7.0;
        spawnShikigami(b, 2, 'thunder');
      }
    } else {
      // ④ 九尾の妖狐：波紋弾＋回転十字＋狐火式神
      if (b.attackTimer <= 0) {
        b.attackTimer = Math.max(0.11, (b.phase === 0 ? 0.16 : 0.135) / Math.sqrt(diff));
        b.angleA += 0.21;
        const arms = 4;
        const sp = 148 * speedMul;
        for (let i = 0; i < arms; i++) {
          const a = b.angleA + (i * Math.PI * 2) / arms;
          spawnEnemyBullet(b.x, b.y, Math.cos(a) * sp, Math.sin(a) * sp, 6.0, '#c084fc', 'wedge');
        }
        if (b.phase === 1) {
          b.angleB -= 0.18;
          for (let i = 0; i < 4; i++) {
            const a = b.angleB + (i * Math.PI * 2) / 4;
            spawnEnemyBullet(b.x, b.y, Math.cos(a) * (sp * 0.84), Math.sin(a) * (sp * 0.84), 5.8, '#fb7185', 'petal');
          }
        }
      }
      if (b.subTimer <= 0) {
        b.subTimer = Math.max(0.95, 1.45 / Math.sqrt(diff));
        // 波紋リング（サイン波揺らぎ付き）
        const n = Math.min(18, Math.round(12 * Math.sqrt(diff)));
        for (let i = 0; i < n; i++) {
          const a = b.angleA * 0.5 + (i * Math.PI * 2) / n;
          const sp = 108 * speedMul;
          spawnEnemyBullet(b.x, b.y, Math.cos(a) * sp, Math.sin(a) * sp, 6.4, '#fde047', 'star', {
            waveAmp: 46,
            waveFreq: 5.5
          });
        }
      }
      if (b.shikiCooldown <= 0) {
        b.shikiCooldown = b.phase === 0 ? 7.5 : 5.8;
        spawnShikigami(b, 2, 'fox');
      }
    }
  }

  function updateShikigami(dt, bulletScale) {
    const b = state.boss;
    for (let i = state.shikigami.length - 1; i >= 0; i--) {
      const s = state.shikigami[i];
      if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt * 8);
      s.orbitAngle += dt * 1.15;
      if (b) {
        const tx = b.x + Math.cos(s.orbitAngle) * s.orbitRx;
        const ty = b.y + 30 + Math.sin(s.orbitAngle) * s.orbitRy;
        s.x += (tx - s.x) * Math.min(1, dt * 4);
        s.y += (ty - s.y) * Math.min(1, dt * 4);
      }
      s.fireTimer -= dt * bulletScale;
      if (s.fireTimer <= 0) {
        s.fireTimer = 1.45;
        const ang = Math.atan2(state.player.y - s.y, state.player.x - s.x);
        [-0.22, 0, 0.22].forEach(off => {
          spawnEnemyBullet(s.x, s.y, Math.cos(ang + off) * 138, Math.sin(ang + off) * 138, 5.4, s.color, 'orb');
        });
      }
      if (s.hp <= 0) {
        sfx.hit();
        state.score += 1800;
        addBurst(s.x, s.y, s.color, 18, 50, 180, 4, 'star');
        addFloatText(s.x, s.y, '+1,800', '#fde68a', 13, 0.75);
        for (let k = 0; k < 4; k++) spawnItem(s.x, s.y, k === 0 ? 'bombShard' : 'sakura', true);
        state.shikigami.splice(i, 1);
      }
    }
  }

  // =========================================================================
  // 10. 自機ショット（5キャラ固有 × 通常/集中）＆ 5種の霊撃（ボム）
  // =========================================================================
  function findNearestEnemy(x, y) {
    let best = null;
    let bestD2 = Infinity;
    for (const s of state.shikigami) {
      const d2 = (s.x - x) ** 2 + (s.y - y) ** 2;
      if (d2 < bestD2) { bestD2 = d2; best = s; }
    }
    if (state.boss && !state.boss.entering) {
      const d2 = (state.boss.x - x) ** 2 + (state.boss.y - y) ** 2;
      if (!best || d2 < bestD2 * 1.4) best = state.boss;
    }
    return best;
  }

  function firePlayerWeapon(dt) {
    const p = state.player;
    const ch = currentChar();
    p.shotCooldown -= dt;
    if (p.shotCooldown > 0) return;

    const dmgMul = state.mods.damageMult;
    const rateMul = state.mods.fireRateMult;
    const isFocus = p.focus;
    sfx.shot(isFocus);

    if (ch.id === 'sakura') {
      // さくら：通常＝拡散札＋追尾桜花札 / 集中＝正面集中桜花連射
      p.shotCooldown = (isFocus ? 0.085 : 0.105) / rateMul;
      if (!isFocus) {
        [-0.22, 0, 0.22].forEach(a => {
          state.playerBullets.push({
            x: p.x, y: p.y - 12,
            vx: Math.sin(a) * 560, vy: -Math.cos(a) * 560,
            dmg: 11 * dmgMul, r: 7, color: '#ef4444', shape: 'ofuda'
          });
        });
        [-18, 18].forEach(ox => {
          state.playerBullets.push({
            x: p.x + ox, y: p.y - 6,
            vx: ox * 4, vy: -440,
            dmg: 9.5 * dmgMul, r: 7, color: '#fda4af', shape: 'petal', homing: 7.5
          });
        });
      } else {
        [-10, 0, 10].forEach((ox, idx) => {
          state.playerBullets.push({
            x: p.x + ox, y: p.y - 16,
            vx: 0, vy: -680,
            dmg: (idx === 1 ? 15 : 12.5) * dmgMul, r: 7.5, color: '#fb7185', shape: 'petal', homing: 2.2
          });
        });
      }
    } else if (ch.id === 'hotaru') {
      // ほたる：通常＝2本の中太貫通レーザー / 集中＝1本の極太「黄金霊光レーザー」
      p.shotCooldown = (isFocus ? 0.095 : 0.105) / rateMul;
      if (!isFocus) {
        [-16, 16].forEach(ox => {
          state.playerBeams.push({
            x: p.x + ox, y: p.y - 14, width: 10,
            dmg: 18 * dmgMul, life: 0.09, maxLife: 0.09, color: '#facc15'
          });
        });
      } else {
        state.playerBeams.push({
          x: p.x, y: p.y - 18, width: 22,
          dmg: 43 * dmgMul, life: 0.1, maxLife: 0.1, color: '#fde047'
        });
      }
    } else if (ch.id === 'aoi') {
      // あおい：通常＝5方向ワイド氷柱 / 集中＝正面収束の集中氷柱連射
      p.shotCooldown = (isFocus ? 0.082 : 0.105) / rateMul;
      if (!isFocus) {
        [-0.36, -0.18, 0, 0.18, 0.36].forEach(a => {
          state.playerBullets.push({
            x: p.x, y: p.y - 12,
            vx: Math.sin(a) * 590, vy: -Math.cos(a) * 590,
            dmg: 10.5 * dmgMul, r: 7, color: '#38bdf8', shape: 'icicle'
          });
        });
      } else {
        [-12, -4, 4, 12].forEach(ox => {
          state.playerBullets.push({
            x: p.x + ox, y: p.y - 14,
            vx: -ox * 1.1, vy: -690,
            dmg: 10.2 * dmgMul, r: 6.5, color: '#7dd3fc', shape: 'icicle'
          });
        });
      }
    } else if (ch.id === 'kaede') {
      // かえで：通常＝高速苦無連射 / 集中＝至近距離1.5倍威力＆スコア超連射
      p.shotCooldown = (isFocus ? 0.068 : 0.088) / rateMul;
      if (!isFocus) {
        [-0.14, 0, 0.14].forEach(a => {
          state.playerBullets.push({
            x: p.x, y: p.y - 12,
            vx: Math.sin(a) * 640, vy: -Math.cos(a) * 640,
            dmg: 11.5 * dmgMul, r: 6.5, color: '#34d399', shape: 'kunai', maxDist: 440, traveled: 0
          });
        });
      } else {
        [-9, 0, 9].forEach(ox => {
          state.playerBullets.push({
            x: p.x + ox, y: p.y - 14,
            vx: 0, vy: -720,
            dmg: 11.2 * dmgMul, r: 7, color: '#fb923c', shape: 'kunai',
            pointBlankBonus: true, originX: p.x, originY: p.y
          });
        });
      }
    } else {
      // むらさき：本体ショット＋3つの鬼火オプション（通常＝追従 / 集中＝正面固定）
      p.shotCooldown = (isFocus ? 0.095 : 0.11) / rateMul;
      state.playerBullets.push({
        x: p.x, y: p.y - 14,
        vx: 0, vy: -620,
        dmg: 13 * dmgMul, r: 7, color: '#c084fc', shape: 'orb'
      });
      p.onibi.forEach((o) => {
        state.playerBullets.push({
          x: o.x, y: o.y - 6,
          vx: 0, vy: isFocus ? -670 : -520,
          dmg: (isFocus ? 11.2 : 9.8) * dmgMul, r: 6.5, color: '#a855f7', shape: 'wisp',
          homing: isFocus ? 1.5 : 4.8
        });
      });
    }

    // 自動霊力覚醒：弾幕増設（extraStreams）による追加ショット
    const extraStreams = state.mods.extraStreams || 0;
    if (extraStreams > 0) {
      if (ch.id === 'hotaru') {
        for (let lv = 1; lv <= extraStreams; lv++) {
          const ox = (isFocus ? 12 : 24) + lv * (isFocus ? 8 : 11);
          [-ox, ox].forEach(posX => {
            state.playerBeams.push({
              x: p.x + posX, y: p.y - 10, width: isFocus ? 8 : 6,
              dmg: 11 * dmgMul, life: 0.085, maxLife: 0.085, color: '#fde047'
            });
          });
        }
      } else {
        for (let lv = 1; lv <= extraStreams; lv++) {
          const ang = isFocus ? lv * 0.055 : 0.24 + lv * 0.12;
          const ox = isFocus ? 12 + lv * 6 : 8 + lv * 5;
          [-1, 1].forEach(dir => {
            state.playerBullets.push({
              x: p.x + dir * ox, y: p.y - 10,
              vx: Math.sin(dir * ang) * 630, vy: -Math.cos(dir * ang) * 630,
              dmg: 9.5 * dmgMul, r: 6.5, color: ch.palette.aura, shape: 'petal',
              homing: isFocus ? 1.4 : 0
            });
          });
        }
      }
    }

    // 自動霊力覚醒：追尾霊弾システム（homingVolley）による自動誘導桜星弾
    const homingLv = state.mods.homingVolley || 0;
    if (homingLv > 0) {
      const pairCount = Math.min(3, homingLv);
      for (let k = 0; k < pairCount; k++) {
        [-1, 1].forEach(dir => {
          state.playerBullets.push({
            x: p.x + dir * (20 + k * 8), y: p.y - 4,
            vx: dir * (130 + k * 45), vy: -460,
            dmg: (9.5 + homingLv * 1.6) * dmgMul, r: 6.8, color: '#fde047', shape: 'petal',
            homing: 9.5
          });
        });
      }
    }
  }

  function triggerBomb(isDeathbomb = false) {
    if (state.screen !== 'PLAYING') return false;
    if (state.bombs <= 0) return false;
    if (state.activeBomb && !isDeathbomb) return false;

    const ch = currentChar();
    state.bombs -= 1;
    state.player.deathbombTimer = 0;
    state.player.invulnTimer = Math.max(state.player.invulnTimer, 2.3);
    sfx.bomb(isDeathbomb);
    state.screenShake = 12;

    trackGA('use_bomb', {
      character: ch.id,
      wave: state.wave,
      is_deathbomb: isDeathbomb
    });

    // カットイン表示
    state.cutIn = {
      charData: ch,
      timer: 1.45,
      maxTimer: 1.45,
      isDeathbomb
    };

    if (isDeathbomb) {
      addFloatText(state.player.x, state.player.y - 34, L('✨ 喰らいボム成功！', '✨ DEATHBOMB SAVED!'), '#fde047', 16, 1.3);
    }

    const durScale = state.mods.bombPowerMult;
    const dmgScale = state.mods.bombPowerMult * state.mods.damageMult;

    if (ch.id === 'sakura') {
      // 桜吹雪の結界：全弾消去＆全体大ダメージ
      convertAllEnemyBulletsToItems('sakura', true, false);
      state.activeBomb = { type: 'sakura', timer: 1.9 * durScale, maxTimer: 1.9 * durScale, tick: 0, dmgScale };
    } else if (ch.id === 'hotaru') {
      // 九尾閃光：正面極太ビーム
      state.activeBomb = { type: 'hotaru', timer: 2.1 * durScale, maxTimer: 2.1 * durScale, tick: 0, dmgScale };
    } else if (ch.id === 'aoi') {
      // 氷鏡バリア：一定時間、自機周囲に絶対防御結界展開
      const dur = 4.2 * durScale;
      state.player.iceBarrierTimer = dur;
      // 周囲の近接弾を即座に凍結消去
      for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
        const eb = state.enemyBullets[i];
        if (Math.hypot(eb.x - state.player.x, eb.y - state.player.y) < 150) {
          spawnItem(eb.x, eb.y, 'star', true);
          state.enemyBullets.splice(i, 1);
        }
      }
      state.activeBomb = { type: 'aoi', timer: dur, maxTimer: dur, tick: 0, dmgScale };
    } else if (ch.id === 'kaede') {
      // 紅葉時雨・閃光斬：敵弾スロー＋画面全体斬撃
      state.slowMoTimer = 2.0 * durScale;
      state.activeBomb = { type: 'kaede', timer: 1.8 * durScale, maxTimer: 1.8 * durScale, tick: 0, slashes: [], dmgScale };
    } else {
      // むらさき：全敵弾を高得点＋ボム欠片アイテムに変換！
      const converted = convertAllEnemyBulletsToItems('star', true, true);
      addFloatText(W / 2, H / 2 - 40, L(`✨ ${converted}弾を星屑＆霊撃欠片へ変換！`, `✨ Transmuted ${converted} bullets!`), '#e9d5ff', 15, 1.3);
      state.activeBomb = { type: 'murasaki', timer: 1.5 * durScale, maxTimer: 1.5 * durScale, tick: 0, dmgScale };
    }

    syncSidebarUI();
    return true;
  }

  function damageEnemy(target, dmg, isCloseBonus = false) {
    if (!target || target.entering) return;
    let finalDmg = dmg;
    let isCrit = false;
    if ((state.mods.critChance || 0) > 0 && Math.random() < state.mods.critChance) {
      finalDmg *= 2.5;
      isCrit = true;
    }
    target.hp -= finalDmg;
    target.hitFlash = 1;
    state.score += Math.round(finalDmg * (isCrit ? 8 : (isCloseBonus ? 6 : 4)));
    sfx.hit();
    if (isCrit) {
      addBurst(target.x + (Math.random() - 0.5) * 26, target.y + (Math.random() - 0.5) * 18, '#fde047', 6, 45, 160, 3.2, 'star');
      if (Math.random() < 0.35) {
        addFloatText(target.x + (Math.random() - 0.5) * 34, target.y - 12, 'CRIT 2.5×!', '#fde047', 13, 0.55);
      }
    } else if (isCloseBonus && Math.random() < 0.25) {
      addFloatText(target.x + (Math.random() - 0.5) * 30, target.y + 18, 'CLOSE 1.5×!', '#fb923c', 12, 0.45);
    }
  }

  function updateActiveBomb(dt) {
    const ab = state.activeBomb;
    if (!ab) return;
    ab.timer -= dt;
    ab.tick += dt;
    const p = state.player;

    if (ab.type === 'sakura') {
      if (Math.random() < 0.65) {
        addParticle(Math.random() * W, Math.random() * H, (Math.random() - 0.5) * 80, -40 - Math.random() * 80, '#fda4af', 5.5, 0.55, 'petal');
      }
      // 画面内の弾を継続消去
      for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
        spawnItem(state.enemyBullets[i].x, state.enemyBullets[i].y, 'sakura', true);
        state.enemyBullets.splice(i, 1);
      }
      state.enemyLasers.length = 0;
      if (ab.tick >= 0.12) {
        ab.tick = 0;
        if (state.boss) damageEnemy(state.boss, 34 * ab.dmgScale);
        state.shikigami.forEach(s => damageEnemy(s, 45 * ab.dmgScale));
      }
    } else if (ab.type === 'hotaru') {
      const beamHalfW = 54;
      for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
        const eb = state.enemyBullets[i];
        if (eb.y < p.y && Math.abs(eb.x - p.x) < beamHalfW + eb.r) {
          spawnItem(eb.x, eb.y, 'star', true);
          state.enemyBullets.splice(i, 1);
        }
      }
      if (ab.tick >= 0.08) {
        ab.tick = 0;
        if (state.boss && Math.abs(state.boss.x - p.x) < beamHalfW + 42) {
          damageEnemy(state.boss, 34 * ab.dmgScale);
        }
        state.shikigami.forEach(s => {
          if (Math.abs(s.x - p.x) < beamHalfW + 24) damageEnemy(s, 36 * ab.dmgScale);
        });
      }
    } else if (ab.type === 'aoi') {
      // 氷鏡バリア（半径68px絶対防御＋接触弾を星アイテム化）
      p.iceBarrierTimer = Math.max(0, ab.timer);
      const barrierR = 72;
      for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
        const eb = state.enemyBullets[i];
        if (Math.hypot(eb.x - p.x, eb.y - p.y) < barrierR + eb.r) {
          spawnItem(eb.x, eb.y, 'star', true);
          addBurst(eb.x, eb.y, '#7dd3fc', 4, 20, 90, 2.5, 'star');
          state.enemyBullets.splice(i, 1);
        }
      }
      if (ab.tick >= 0.18) {
        ab.tick = 0;
        if (state.boss && Math.hypot(state.boss.x - p.x, state.boss.y - p.y) < barrierR + 85) {
          damageEnemy(state.boss, 28 * ab.dmgScale);
        }
        state.shikigami.forEach(s => {
          if (Math.hypot(s.x - p.x, s.y - p.y) < barrierR + 65) damageEnemy(s, 35 * ab.dmgScale);
        });
      }
    } else if (ab.type === 'kaede') {
      if (ab.tick >= 0.16) {
        ab.tick = 0;
        const x1 = Math.random() * W;
        const y1 = Math.random() * (H * 0.75);
        const ang = (Math.random() - 0.5) * Math.PI;
        ab.slashes.push({ x1, y1, ang, life: 0.32, maxLife: 0.32 });
        sfx.hit();
        if (state.boss) damageEnemy(state.boss, 44 * ab.dmgScale);
        state.shikigami.forEach(s => damageEnemy(s, 55 * ab.dmgScale));
        // 斬撃で弾を間引きながら消去
        for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
          if (Math.random() < 0.45) {
            spawnItem(state.enemyBullets[i].x, state.enemyBullets[i].y, 'sakura', true);
            state.enemyBullets.splice(i, 1);
          }
        }
        state.enemyLasers.length = 0;
      }
      ab.slashes.forEach(sl => { sl.life -= dt; });
      ab.slashes = ab.slashes.filter(sl => sl.life > 0);
    } else if (ab.type === 'murasaki') {
      // 持続中も敵弾を星屑＆ボム欠片へ変換＋月光ダメージ
      for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
        const eb = state.enemyBullets[i];
        spawnItem(eb.x, eb.y, Math.random() < 0.18 ? 'bombShard' : 'star', true);
        state.enemyBullets.splice(i, 1);
      }
      state.enemyLasers.length = 0;
      if (ab.tick >= 0.14) {
        ab.tick = 0;
        if (state.boss) damageEnemy(state.boss, 30 * ab.dmgScale);
        state.shikigami.forEach(s => damageEnemy(s, 40 * ab.dmgScale));
      }
    }

    if (ab.timer <= 0) {
      state.player.iceBarrierTimer = 0;
      state.activeBomb = null;
    }
  }

  // =========================================================================
  // 11. メイン物理＆当たり判定ステップ
  // =========================================================================
  function handleBossDefeat() {
    const b = state.boss;
    if (!b) return;
    const bx = b.x;
    const by = b.y;
    const waveCleared = b.waveNum;

    // ボス撃破カタルシス：0.15秒ヒットストップ → 撃破爆発 → 全敵弾を光る桜・星アイテムへ変換し一気に吸引！
    state.hitstopTimer = 0.15;
    state.screenShake = 16;
    sfx.bossDefeat();

    const clearBonus = 15000 + waveCleared * 6000;
    state.score += clearBonus;
    addFloatText(bx, by - 16, L(`🌸 WAVE ${waveCleared} 撃破！ +${clearBonus.toLocaleString()}`, `🌸 WAVE ${waveCleared} CLEAR! +${clearBonus.toLocaleString()}`), '#fde047', 16, 1.6);

    // 豪華な和風爆発パーティクル
    addBurst(bx, by, b.def.themeColor, 46, 70, 290, 5.2, 'petal');
    addBurst(bx, by, '#fde047', 34, 50, 240, 4.4, 'star');
    addBurst(bx, by, '#ffffff', 22, 30, 180, 3.8, 'circle');

    // 式神も全消滅＋アイテム化
    state.shikigami.forEach(s => {
      addBurst(s.x, s.y, s.color, 12, 40, 150, 3.5, 'star');
      for (let k = 0; k < 3; k++) spawnItem(s.x, s.y, 'star', true);
    });
    state.shikigami.length = 0;

    // 全敵弾を光る桜・星アイテムに変換し自機へ自動吸引
    convertAllEnemyBulletsToItems('mixed', true, false);
    // 撃破シャワーアイテムを追加
    for (let i = 0; i < 18; i++) {
      spawnItem(bx + (Math.random() - 0.5) * 90, by + (Math.random() - 0.5) * 60, i % 5 === 0 ? 'bombShard' : (i % 2 === 0 ? 'sakura' : 'star'), true);
    }

    trackGA('wave_clear', {
      wave: waveCleared,
      boss_id: b.def.id,
      character: currentChar().id,
      score: state.score,
      graze: state.graze
    });

    state.boss = null;
    state.waveClearDelay = 1.25; // 全アイテムが吸引される爽快タイムの後に3択モーダルへ
    syncSidebarUI();
  }

  function triggerPlayerHit() {
    const p = state.player;
    if (p.invulnTimer > 0 || p.deathbombTimer > 0 || p.iceBarrierTimer > 0) return;

    if (state.bombs > 0) {
      // 喰らいボム猶予（0.15秒＝約9フレーム）
      p.deathbombTimer = DEATHBOMB_WINDOW;
      sfx.playerHit();
      state.screenShake = 8;
      addFloatText(p.x, p.y - 26, L('喰らいボム！ [X/Space]', 'DEATHBOMB! [X/Space]'), '#fb7185', 13, 0.4);
    } else {
      confirmPlayerDamage();
    }
  }

  function confirmPlayerDamage() {
    const p = state.player;
    p.deathbombTimer = 0;
    state.lives -= 1;
    sfx.playerHit();
    state.screenShake = 14;
    addBurst(p.x, p.y, '#fb7185', 32, 60, 240, 4.2, 'petal');
    addBurst(p.x, p.y, '#ffffff', 18, 40, 180, 3.5, 'circle');

    // 被弾時は画面内の敵弾を全消去＋2秒無敵時間
    state.enemyBullets.length = 0;
    state.enemyLasers.length = 0;
    p.invulnTimer = 2.0;

    if (state.lives <= 0) {
      enterGameOver();
    }
    syncSidebarUI();
  }

  function updateGameplay(dt) {
    state.time += dt;

    // 背景パララックスは常時更新
    bgStars.forEach(s => {
      s.y += s.speed * dt;
      if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
    });
    bgPetals.forEach(pt => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vrot * dt;
      if (pt.y > H + 12) { pt.y = -12; pt.x = Math.random() * (W + 80); }
      if (pt.x < -16) { pt.x = W + 16; }
    });

    if (state.screen !== 'PLAYING') return;

    if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 32);
    if (state.cutIn) {
      state.cutIn.timer -= dt;
      if (state.cutIn.timer <= 0) state.cutIn = null;
    }
    if (state.overdriveBanner) {
      state.overdriveBanner.timer -= dt;
      if (state.overdriveBanner.timer <= 0) state.overdriveBanner = null;
    }

    // ヒットストップ（ボス撃破瞬間の重み演出）
    if (state.hitstopTimer > 0) {
      state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
      return;
    }

    if (state.slowMoTimer > 0) state.slowMoTimer = Math.max(0, state.slowMoTimer - dt);
    const bulletScale = state.slowMoTimer > 0 ? 0.25 : 1.0;

    const p = state.player;
    const ch = currentChar();

    // 喰らいボム受付タイマー進行
    if (p.deathbombTimer > 0) {
      p.deathbombTimer -= dt;
      if (p.deathbombTimer <= 0) {
        confirmPlayerDamage();
        if (state.screen !== 'PLAYING') return;
      }
    }

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    // キーボード入力移動
    const keys = state.input.keys;
    const shiftFocus = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || state.input.touchFocusToggle);
    p.focus = shiftFocus;
    const targetFocusBlend = p.focus ? 1 : 0;
    p.focusBlend += (targetFocusBlend - p.focusBlend) * Math.min(1, dt * 14);

    let mx = 0;
    let my = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
    if (keys['ArrowUp'] || keys['KeyW']) my -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) my += 1;

    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      mx /= len;
      my /= len;
      const baseSpd = (p.focus ? ch.speedFocus : ch.speedNormal) * state.mods.speedMult;
      p.x += mx * baseSpd * dt;
      p.y += my * baseSpd * dt;
    }

    // 画面内クランプ
    p.x = Math.max(16, Math.min(W - 16, p.x));
    p.y = Math.max(46, Math.min(H - 22, p.y));

    // 移動時の傾き（滑らかに追従）
    const targetTilt = mx * 0.16;
    p.tilt += (targetTilt - p.tilt) * Math.min(1, dt * 14);

    // むらさき用：鬼火オプション追従＆集中時正面固定
    p.trail.unshift({ x: p.x, y: p.y });
    if (p.trail.length > 36) p.trail.length = 36;
    if (ch.id === 'murasaki') {
      const offsetsFocus = [{ x: -24, y: -24 }, { x: 0, y: -34 }, { x: 24, y: -24 }];
      for (let i = 0; i < 3; i++) {
        let tx, ty;
        if (p.focus) {
          tx = p.x + offsetsFocus[i].x;
          ty = p.y + offsetsFocus[i].y;
        } else {
          const hist = p.trail[Math.min(p.trail.length - 1, (i + 1) * 9)] || { x: p.x, y: p.y };
          const spreadX = (i - 1) * 26;
          tx = hist.x + spreadX;
          ty = hist.y + 14;
        }
        p.onibi[i].x += (tx - p.onibi[i].x) * Math.min(1, dt * 12);
        p.onibi[i].y += (ty - p.onibi[i].y) * Math.min(1, dt * 12);
      }
    }

    // ショット発射（オートON または Z押下）
    const wantShoot = state.autoShot || Boolean(keys['KeyZ']);
    if (wantShoot && p.deathbombTimer <= 0) {
      firePlayerWeapon(dt);
    }

    // 霊撃（ボム）更新
    updateActiveBomb(dt);

    // ほたる等の自機貫通レーザー更新＆ダメージ判定
    for (let i = state.playerBeams.length - 1; i >= 0; i--) {
      const bm = state.playerBeams[i];
      bm.x = p.x + (bm.x - p.x) * 0.25;
      bm.y = p.y - 14;
      if (!bm.applied) {
        bm.applied = true;
        const halfW = bm.width * 0.5;
        if (state.boss && !state.boss.entering && Math.abs(state.boss.x - bm.x) < halfW + 34 && state.boss.y < bm.y) {
          damageEnemy(state.boss, bm.dmg);
          addParticle(state.boss.x + (Math.random() - 0.5) * 24, state.boss.y + 14, (Math.random() - 0.5) * 60, 40, '#fde047', 3.5, 0.2, 'star');
        }
        for (const s of state.shikigami) {
          if (Math.abs(s.x - bm.x) < halfW + 18 && s.y < bm.y) {
            damageEnemy(s, bm.dmg);
          }
        }
      }
      bm.life -= dt;
      if (bm.life <= 0) state.playerBeams.splice(i, 1);
    }

    // 自機ショット更新＆衝突
    for (let i = state.playerBullets.length - 1; i >= 0; i--) {
      const pb = state.playerBullets[i];
      if (pb.homing) {
        const tgt = findNearestEnemy(pb.x, pb.y);
        if (tgt) {
          const desired = Math.atan2(tgt.y - pb.y, tgt.x - pb.x);
          const cur = Math.atan2(pb.vy, pb.vx);
          let diffA = desired - cur;
          while (diffA > Math.PI) diffA -= Math.PI * 2;
          while (diffA < -Math.PI) diffA += Math.PI * 2;
          const nextA = cur + Math.max(-pb.homing * dt, Math.min(pb.homing * dt, diffA));
          const spd = Math.hypot(pb.vx, pb.vy);
          pb.vx = Math.cos(nextA) * spd;
          pb.vy = Math.sin(nextA) * spd;
        }
      }
      const dx = pb.vx * dt;
      const dy = pb.vy * dt;
      pb.x += dx;
      pb.y += dy;
      if (pb.maxDist) {
        pb.traveled += Math.hypot(dx, dy);
        if (pb.traveled > pb.maxDist) {
          state.playerBullets.splice(i, 1);
          continue;
        }
      }
      if (pb.x < -30 || pb.x > W + 30 || pb.y < -30 || pb.y > H + 30) {
        state.playerBullets.splice(i, 1);
        continue;
      }

      let hit = false;
      // 式神への命中
      for (const s of state.shikigami) {
        if (Math.hypot(pb.x - s.x, pb.y - s.y) < 18 + pb.r) {
          const closeBonus = Boolean(pb.pointBlankBonus && Math.hypot(s.x - p.x, s.y - p.y) < 195);
          damageEnemy(s, pb.dmg * (closeBonus ? 1.5 : 1), closeBonus);
          addParticle(pb.x, pb.y, (Math.random() - 0.5) * 70, (Math.random() - 0.5) * 70, pb.color, 3, 0.22);
          hit = true;
          break;
        }
      }
      // ボスへの命中
      if (!hit && state.boss && !state.boss.entering) {
        if (Math.hypot(pb.x - state.boss.x, pb.y - state.boss.y) < 34 + pb.r) {
          const closeBonus = Boolean(pb.pointBlankBonus && Math.hypot(state.boss.x - p.x, state.boss.y - p.y) < 195);
          damageEnemy(state.boss, pb.dmg * (closeBonus ? 1.5 : 1), closeBonus);
          addParticle(pb.x, pb.y, (Math.random() - 0.5) * 80, 30 + Math.random() * 50, pb.color, 3, 0.2);
          hit = true;
        }
      }
      if (hit) state.playerBullets.splice(i, 1);
    }

    // ボス＆式神更新
    if (state.boss) {
      if (state.boss.hp <= 0) {
        handleBossDefeat();
      } else {
        updateBossAndPatterns(dt, bulletScale);
        updateShikigami(dt, bulletScale);
      }
    } else if (state.waveClearDelay > 0) {
      state.waveClearDelay -= dt;
      if (state.waveClearDelay <= 0) {
        applyAutoWaveOverdrive();
        return;
      }
    }

    // 敵弾更新・グレイズ・当たり判定（見た目半径の60%！）
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const eb = state.enemyBullets[i];
      const bDt = dt * bulletScale;
      eb.age += bDt;
      if (eb.waveAmp) {
        const perp = eb.baseAngle + Math.PI / 2;
        const waveSpd = Math.cos(eb.age * eb.waveFreq) * eb.waveAmp;
        eb.x += (Math.cos(eb.baseAngle) * eb.baseSpeed + Math.cos(perp) * waveSpd) * bDt;
        eb.y += (Math.sin(eb.baseAngle) * eb.baseSpeed + Math.sin(perp) * waveSpd) * bDt;
      } else {
        eb.vx += eb.ax * bDt;
        eb.vy += eb.ay * bDt;
        eb.x += eb.vx * bDt;
        eb.y += eb.vy * bDt;
      }

      if (eb.x < -36 || eb.x > W + 36 || eb.y < -36 || eb.y > H + 36) {
        state.enemyBullets.splice(i, 1);
        continue;
      }

      const dist = Math.hypot(eb.x - p.x, eb.y - p.y);
      const hitR = eb.r * 0.60 + PLAYER_HIT_R;
      const grazeR = eb.r * 0.60 + PLAYER_GRAZE_R;

      if (!eb.grazed && dist < grazeR) {
        eb.grazed = true;
        state.graze += 1;
        const gScore = Math.round(120 * state.mods.grazeMult);
        state.score += gScore;
        addBombGauge(2.6 * state.mods.grazeMult);
        sfx.graze();
        for (let k = 0; k < 4; k++) {
          const ang = Math.random() * Math.PI * 2;
          addParticle(p.x + (eb.x - p.x) * 0.4, p.y + (eb.y - p.y) * 0.4, Math.cos(ang) * 110, Math.sin(ang) * 110, '#fef08a', 2.4, 0.24, 'star');
        }
      }

      if (dist < hitR && p.invulnTimer <= 0 && p.deathbombTimer <= 0 && p.iceBarrierTimer <= 0) {
        state.enemyBullets.splice(i, 1);
        triggerPlayerHit();
        break;
      }
    }

    // 敵レーザー（予告線 → 照射）更新＆当たり判定
    for (let i = state.enemyLasers.length - 1; i >= 0; i--) {
      const lz = state.enemyLasers[i];
      const lDt = dt * bulletScale;
      if (lz.warnTimer > 0) {
        lz.warnTimer -= lDt;
      } else {
        lz.activeTimer -= lDt;
        // 点と線分の最短距離
        const dx = Math.cos(lz.angle);
        const dy = Math.sin(lz.angle);
        const relX = p.x - lz.x;
        const relY = p.y - lz.y;
        const proj = Math.max(0, Math.min(lz.length, relX * dx + relY * dy));
        const cx = lz.x + dx * proj;
        const cy = lz.y + dy * proj;
        const dist = Math.hypot(p.x - cx, p.y - cy);
        const coreHalfW = lz.width * 0.34;
        if (!lz.grazed && dist < coreHalfW + PLAYER_GRAZE_R) {
          lz.grazed = true;
          state.graze += 2;
          state.score += Math.round(240 * state.mods.grazeMult);
          addBombGauge(5.0 * state.mods.grazeMult);
          sfx.graze();
        }
        if (dist < coreHalfW + PLAYER_HIT_R && p.invulnTimer <= 0 && p.deathbombTimer <= 0 && p.iceBarrierTimer <= 0) {
          triggerPlayerHit();
        }
        if (lz.activeTimer <= 0) {
          state.enemyLasers.splice(i, 1);
        }
      }
    }

    // アイテム更新（自動吸引・回収）
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      it.rot += dt * 4;
      const dist = Math.hypot(p.x - it.x, p.y - it.y);
      if (it.autoCollect || dist < 110 || p.y < 210) {
        it.autoCollect = true;
        const ang = Math.atan2(p.y - it.y, p.x - it.x);
        const pullSpd = 540;
        it.vx = Math.cos(ang) * pullSpd;
        it.vy = Math.sin(ang) * pullSpd;
      } else {
        it.vy = Math.min(170, it.vy + 210 * dt);
        it.vx *= 0.96;
      }
      it.x += it.vx * dt;
      it.y += it.vy * dt;

      if (dist < 22) {
        sfx.item();
        if (it.type === 'bombShard') {
          state.score += 650;
          addBombGauge(11);
        } else if (it.type === 'star') {
          state.score += 500;
          addBombGauge(1.4);
        } else {
          state.score += 320;
          addBombGauge(1.0);
        }
        state.items.splice(i, 1);
      } else if (it.y > H + 30) {
        state.items.splice(i, 1);
      }
    }

    // パーティクル・フローティングテキスト更新
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      pt.rot += dt * 5;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const ft = state.floatTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatTexts.splice(i, 1);
    }
  }

  // =========================================================================
  // 12. 描画エンジン（和風パララックス・弾幕・ボス・ボムカットイン・HUD・▲BOSS）
  // =========================================================================
  function drawBackground() {
    // 深い藍〜墨色の和風夜空グラデーション
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#050816');
    grad.addColorStop(0.45, '#0c1330');
    grad.addColorStop(1, '#1a1030');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // ボスのテーマ色による淡い空間グロー
    if (state.boss) {
      const bgG = ctx.createRadialGradient(state.boss.x, state.boss.y, 20, state.boss.x, state.boss.y, 320);
      bgG.addColorStop(0, state.boss.def.bgTint);
      bgG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, W, H);
    }

    // 満月（右上奥）
    const moonX = W * 0.78;
    const moonY = 128;
    const moonHalo = ctx.createRadialGradient(moonX, moonY, 16, moonX, moonY, 115);
    moonHalo.addColorStop(0, 'rgba(254, 243, 199, 0.34)');
    moonHalo.addColorStop(0.5, 'rgba(251, 191, 36, 0.08)');
    moonHalo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 115, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 251, 235, 0.88)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
    ctx.fill();

    // 流れる星屑
    bgStars.forEach(s => {
      const tw = 0.45 + 0.55 * Math.sin(state.time * 2.5 + s.phase);
      ctx.fillStyle = `rgba(254, 249, 195, ${tw * 0.65})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 遠景の山並みシルエット
    ctx.fillStyle = 'rgba(13, 18, 42, 0.78)';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 180);
    ctx.quadraticCurveTo(120, H - 255, 245, H - 195);
    ctx.quadraticCurveTo(360, H - 140, W, H - 230);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // スクロールする鳥居シルエット（和風パララックス演出）
    const toriiScroll = (state.time * 26) % 320;
    for (let k = -1; k < 3; k++) {
      const ty = k * 320 + toriiScroll;
      ctx.save();
      ctx.translate(W * 0.5, ty);
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.13)';
      ctx.fillStyle = 'rgba(244, 63, 94, 0.09)';
      ctx.lineWidth = 4;
      // 笠木
      ctx.fillRect(-130, -8, 260, 8);
      ctx.fillRect(-110, 12, 220, 6);
      // 柱
      ctx.fillRect(-88, -2, 10, 118);
      ctx.fillRect(78, -2, 10, 118);
      ctx.restore();
    }

    // 舞い散る桜の花びら（背景レイヤー）
    bgPetals.forEach(pt => {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.fillStyle = `rgba(253, 164, 175, ${pt.alpha})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // スローモーション（かえでボム）時の紅暗転ベール
    if (state.slowMoTimer > 0) {
      ctx.fillStyle = 'rgba(136, 19, 55, 0.24)';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawMagicCircle(x, y, radius, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    // 八芒星・和紋
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.45, Math.sin(a) * radius * 0.45);
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBoss() {
    const b = state.boss;
    if (!b) return;
    const bob = Math.sin(state.time * 3.2) * 4;
    const bx = b.x;
    const by = b.y + bob;

    // 背後で回転する和紋魔法陣
    drawMagicCircle(bx, by, 54 + Math.sin(state.time * 4) * 3, b.def.themeColor, state.time * 0.9);
    drawMagicCircle(bx, by, 38, b.def.accentColor, -state.time * 1.4);

    ctx.save();
    ctx.translate(bx, by);

    // ボス固有のシルエット装飾（狐尾・雷太鼓・竹月輪・桜翼）
    if (b.def.id === 'tamamo') {
      for (let i = -3; i <= 3; i++) {
        ctx.save();
        ctx.rotate(i * 0.28 + Math.sin(state.time * 4 + i) * 0.08);
        ctx.fillStyle = 'rgba(216, 180, 254, 0.75)';
        ctx.beginPath();
        ctx.ellipse(0, -34, 6.5, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (b.def.id === 'raiga') {
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI + (i / 5) * Math.PI + Math.sin(state.time * 3) * 0.05;
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 36, Math.sin(a) * 30 - 6, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (b.def.id === 'kaguya') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -6, 36, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // 夜桜の翼
      [-1, 1].forEach(dir => {
        ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
        ctx.beginPath();
        ctx.ellipse(dir * 26, -2, 18, 9, dir * -0.4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // ボス本体（華やかな和装ちびボス）
    ctx.fillStyle = b.hitFlash > 0.35 ? '#ffffff' : b.def.themeColor;
    ctx.strokeStyle = '#140f1e';
    ctx.lineWidth = 2.4;
    // 衣装
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.lineTo(16, 4);
    ctx.lineTo(24, 30);
    ctx.lineTo(-24, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 顔
    ctx.fillStyle = b.hitFlash > 0.35 ? '#ffffff' : '#ffece2';
    ctx.beginPath();
    ctx.arc(0, -10, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // ボスの目（凛々しい光彩）
    if (b.hitFlash <= 0.35) {
      [-6.5, 6.5].forEach(ex => {
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.ellipse(ex, -9, 3.3, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.def.accentColor;
        ctx.beginPath();
        ctx.arc(ex, -8.5, 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 1, -10.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 髪＆冠
    ctx.fillStyle = b.hitFlash > 0.35 ? '#ffffff' : '#1e1b4b';
    ctx.beginPath();
    ctx.arc(0, -14, 18.2, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = b.def.accentColor;
    ctx.beginPath();
    ctx.moveTo(-10, -29);
    ctx.lineTo(0, -40);
    ctx.lineTo(10, -29);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawShikigami() {
    for (const s of state.shikigami) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(state.time * 2.8);
      ctx.fillStyle = s.hitFlash > 0.3 ? '#ffffff' : s.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      // 和風札・陰陽式神
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const ox = Math.cos(a) * 14;
        const oy = Math.sin(a) * 14;
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ミニHPバー
      const ratio = Math.max(0, s.hp / s.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(s.x - 14, s.y - 22, 28, 3.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(s.x - 14, s.y - 22, 28 * ratio, 3.5);
    }
  }

  function drawYinYangOrb(x, y, radius, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    // 外枠グロー
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 7;
    // 白ベース
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    // 赤の半円
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2);
    ctx.arc(0, radius * 0.5, radius * 0.5, Math.PI / 2, -Math.PI / 2, true);
    ctx.arc(0, -radius * 0.5, radius * 0.5, Math.PI / 2, -Math.PI / 2, false);
    ctx.closePath();
    ctx.fill();
    // 勾玉の目
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, -radius * 0.5, radius * 0.19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, radius * 0.5, radius * 0.19, 0, Math.PI * 2);
    ctx.fill();
    // 外輪郭
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlayerOptions(p, ch) {
    const fb = p.focusBlend || 0;
    if (ch.id === 'murasaki') {
      p.onibi.forEach((o, idx) => {
        const pulse = 7.5 + Math.sin(state.time * 8 + idx * 2) * 1.4;
        const g = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, pulse * 1.8);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.42, '#c084fc');
        g.addColorStop(1, 'rgba(168,85,247,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(o.x, o.y, pulse * 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
      return;
    }

    // 通常は自機左右に展開、低速（集中）で自機正面へスッと収束（東方紅魔郷・陰陽玉スタイル）
    const spreadX = 27 * (1 - fb) + 11 * fb;
    const offsetY = -4 * (1 - fb) - 24 * fb;
    [-1, 1].forEach((dir) => {
      const ox = p.x + dir * spreadX;
      const oy = p.y + offsetY + Math.sin(state.time * 6 + dir) * 1.4;

      if (ch.id === 'sakura') {
        drawYinYangOrb(ox, oy, 6.8, state.time * 4.5 * dir);
      } else if (ch.id === 'hotaru') {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(state.time * 3.5 * dir);
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.rect(-5, -5, 10, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ch.id === 'aoi') {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(state.time * 3.2 * dir);
        ctx.strokeStyle = '#e0f2fe';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ch.id === 'kaede') {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(state.time * 9 * dir);
        ctx.fillStyle = '#fb923c';
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? 7 : 2.6;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  function drawPlayerAndOptions() {
    const p = state.player;
    const ch = currentChar();

    // ほたる等の自機貫通レーザー描画
    for (const bm of state.playerBeams) {
      const a = bm.life / bm.maxLife;
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = bm.color;
      ctx.fillRect(bm.x - bm.width * 0.5, 0, bm.width, bm.y);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bm.x - bm.width * 0.22, 0, bm.width * 0.44, bm.y);
      ctx.restore();
    }

    // 東方風オプション（陰陽玉・鬼火・結晶など）
    drawPlayerOptions(p, ch);

    // 無敵点滅
    const blinkAlpha = p.invulnTimer > 0 && Math.floor(state.time * 20) % 2 === 0 ? 0.4 : 1;

    // 共通ちびキャラ描画エンジン（背面・東方見下ろし飛行スプライト）
    drawChibiCharacter(ctx, ch, {
      x: p.x,
      y: p.y,
      scale: 0.66,
      time: state.time,
      tilt: p.tilt,
      view: 'back',
      focusBlend: p.focusBlend || 0,
      alpha: blinkAlpha
    });

    // あおい：氷鏡バリア描画
    if (p.iceBarrierTimer > 0) {
      ctx.save();
      ctx.translate(p.x, p.y);
      const r = 70;
      const g = ctx.createRadialGradient(0, 0, r * 0.65, 0, 0, r);
      g.addColorStop(0, 'rgba(125, 211, 252, 0.05)');
      g.addColorStop(0.85, 'rgba(56, 189, 248, 0.35)');
      g.addColorStop(1, 'rgba(224, 242, 254, 0.85)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      // 六角氷結晶フレーム
      ctx.rotate(state.time * 1.2);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // --- 低速（集中）モード時の東方風・二重回転魔法陣リング ---
    const ringAlpha = Math.max(p.focusBlend || 0, p.deathbombTimer > 0 ? 1 : 0);
    if (ringAlpha > 0.03) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = ringAlpha * 0.88;

      // 外周の回転魔法陣（グレイズ圏 20px〜25px）
      ctx.save();
      ctx.rotate(state.time * 1.8);
      ctx.strokeStyle = p.deathbombTimer > 0 ? '#ff2a4b' : 'rgba(255, 228, 230, 0.88)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 19.5, Math.sin(a) * 19.5);
        ctx.lineTo(Math.cos(a) * 25.5, Math.sin(a) * 25.5);
        ctx.stroke();
      }
      ctx.restore();

      // 内周の逆回転リング
      ctx.save();
      ctx.rotate(-state.time * 2.6);
      ctx.strokeStyle = p.deathbombTimer > 0 ? '#fde047' : 'rgba(251, 113, 133, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    // --- 東方忠実再現：自機中央の当たり判定用ドット（白芯＋鮮やか赤縁・常時視認） ---
    ctx.save();
    const pulse = p.focus || p.deathbombTimer > 0 ? 1 + Math.sin(state.time * 16) * 0.07 : 1;
    const coreR = (PLAYER_HIT_R + 0.5) * pulse;   // 白芯 (約3.0px)
    const borderR = (PLAYER_HIT_R + 2.6) * pulse; // 鮮やか赤縁 (約5.1px)

    // どんな背景・衣装の上でもクッキリ浮かび上がる外側ソフトグロー＋極細暗輪郭
    ctx.globalAlpha = p.focus || p.deathbombTimer > 0 ? 1 : 0.9;
    ctx.shadowColor = '#ff1738';
    ctx.shadowBlur = p.focus ? 11 : 6;

    // 極細の暗縁（コントラスト確保）
    ctx.fillStyle = 'rgba(35, 0, 10, 0.9)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, borderR + 0.8, 0, Math.PI * 2);
    ctx.fill();

    // 鮮やかな真紅リング（妖精大戦争の中央判定マーク忠実再現）
    ctx.fillStyle = '#ff1738';
    ctx.beginPath();
    ctx.arc(p.x, p.y, borderR, 0, Math.PI * 2);
    ctx.fill();

    // 中央の純白コア（実当たり判定中心）
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlayerBullets() {
    for (const pb of state.playerBullets) {
      ctx.save();
      ctx.translate(pb.x, pb.y);
      ctx.rotate(Math.atan2(pb.vy, pb.vx) + Math.PI / 2);
      ctx.fillStyle = pb.color;
      if (pb.shape === 'ofuda') {
        ctx.fillRect(-3.5, -8, 7, 16);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-1.8, -5.5, 3.6, 11);
      } else if (pb.shape === 'icicle' || pb.shape === 'kunai') {
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(4.2, 4);
        ctx.lineTo(0, 8);
        ctx.lineTo(-4.2, 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(2, 3);
        ctx.lineTo(-2, 3);
        ctx.closePath();
        ctx.fill();
      } else if (pb.shape === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.2, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 0, 2, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, pb.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, pb.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawEnemyLasers() {
    for (const lz of state.enemyLasers) {
      ctx.save();
      ctx.translate(lz.x, lz.y);
      ctx.rotate(lz.angle);
      if (lz.warnTimer > 0) {
        // 予告線（破線＋点滅で安全に視認可能）
        const pulse = 0.45 + 0.55 * Math.sin(state.time * 28);
        ctx.strokeStyle = lz.color;
        ctx.globalAlpha = pulse * 0.85;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(lz.length, 0);
        ctx.stroke();
      } else {
        // 本照射（鮮やかな外光＋白芯）
        ctx.fillStyle = lz.color;
        ctx.globalAlpha = 0.78;
        ctx.fillRect(0, -lz.width * 0.5, lz.length, lz.width);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.96;
        ctx.fillRect(0, -lz.width * 0.24, lz.length, lz.width * 0.48);
      }
      ctx.restore();
    }
  }

  function drawEnemyBullets() {
    // 中心が白く発光した鮮やかな和色弾幕
    for (const eb of state.enemyBullets) {
      ctx.save();
      ctx.translate(eb.x, eb.y);
      if (eb.shape === 'petal' || eb.shape === 'wedge') {
        ctx.rotate(Math.atan2(eb.vy, eb.vx) + Math.PI / 2);
      }

      // 外光リング
      ctx.fillStyle = eb.color;
      if (eb.shape === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, eb.r * 0.72, eb.r * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 0, eb.r * 0.36, eb.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (eb.shape === 'wedge') {
        ctx.beginPath();
        ctx.moveTo(0, -eb.r * 1.35);
        ctx.lineTo(eb.r * 0.8, eb.r * 0.9);
        ctx.lineTo(0, eb.r * 0.45);
        ctx.lineTo(-eb.r * 0.8, eb.r * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -eb.r * 0.8);
        ctx.lineTo(eb.r * 0.4, eb.r * 0.45);
        ctx.lineTo(-eb.r * 0.4, eb.r * 0.45);
        ctx.closePath();
        ctx.fill();
      } else if (eb.shape === 'ring') {
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = eb.color;
        ctx.beginPath();
        ctx.arc(0, 0, eb.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, eb.r * 0.52, 0, Math.PI * 2);
        ctx.fill();
      } else if (eb.shape === 'star') {
        ctx.rotate(state.time * 4);
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? eb.r * 1.15 : eb.r * 0.52;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, eb.r * 0.46, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // orb
        ctx.beginPath();
        ctx.arc(0, 0, eb.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, eb.r * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawItemsAndParticles() {
    // 光る桜・星・ボム欠片アイテム
    for (const it of state.items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      if (it.type === 'bombShard') {
        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('B', 0, 0.5);
      } else if (it.type === 'star') {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? 6.5 : 2.8;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // パーティクル
    for (const pt of state.particles) {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size * 1.2, pt.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.shape === 'star') {
        ctx.fillRect(-pt.size * 0.7, -pt.size * 0.7, pt.size * 1.4, pt.size * 1.4);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawBombVFX() {
    const ab = state.activeBomb;
    if (!ab) return;
    const p = state.player;
    const ratio = ab.timer / ab.maxTimer;

    if (ab.type === 'sakura') {
      const expandR = (1 - ratio) * 420 + 60;
      ctx.save();
      ctx.strokeStyle = `rgba(253, 164, 175, ${ratio * 0.9})`;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, expandR, 0, Math.PI * 2);
      ctx.stroke();
      drawMagicCircle(W / 2, H / 2, Math.min(220, expandR * 0.7), '#fb7185', state.time * 3);
      ctx.restore();
    } else if (ab.type === 'hotaru') {
      // 極太「九尾閃光」ビーム
      const w = 96 * Math.min(1, ratio * 3.5);
      ctx.save();
      const g = ctx.createLinearGradient(p.x - w * 0.5, 0, p.x + w * 0.5, 0);
      g.addColorStop(0, 'rgba(250, 204, 21, 0)');
      g.addColorStop(0.2, 'rgba(250, 204, 21, 0.85)');
      g.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
      g.addColorStop(0.8, 'rgba(250, 204, 21, 0.85)');
      g.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - w * 0.5, 0, w, p.y);
      ctx.restore();
    } else if (ab.type === 'kaede') {
      // 画面全体斬撃ライン
      ab.slashes.forEach(sl => {
        const a = sl.life / sl.maxLife;
        ctx.save();
        ctx.translate(sl.x1, sl.y1);
        ctx.rotate(sl.ang);
        ctx.strokeStyle = `rgba(251, 113, 133, ${a})`;
        ctx.lineWidth = 10 * a;
        ctx.beginPath();
        ctx.moveTo(-260, 0);
        ctx.lineTo(260, 0);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
        ctx.lineWidth = 3.5 * a;
        ctx.stroke();
        ctx.restore();
      });
    } else if (ab.type === 'murasaki') {
      ctx.save();
      drawMagicCircle(W / 2, H / 2, 190 * (1.2 - ratio * 0.4), '#c084fc', -state.time * 3.2);
      ctx.restore();
    }
  }

  function drawBombCutIn() {
    const ci = state.cutIn;
    if (!ci) return;
    const progress = 1 - ci.timer / ci.maxTimer; // 0 -> 1
    let slideX = 0;
    let alpha = 1;
    if (progress < 0.18) {
      slideX = (1 - progress / 0.18) * -220;
    } else if (progress > 0.78) {
      const out = (progress - 0.78) / 0.22;
      slideX = out * 240;
      alpha = 1 - out;
    }

    const ch = ci.charData;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);

    // 斜め和風カットイン帯
    ctx.save();
    ctx.translate(0, H * 0.52);
    ctx.rotate(-0.08);
    const bandGrad = ctx.createLinearGradient(0, -68, W, 68);
    bandGrad.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
    bandGrad.addColorStop(0.55, ch.palette.outfitSub + 'cc');
    bandGrad.addColorStop(1, 'rgba(15, 23, 42, 0.92)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(-40, -64, W + 80, 128);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-40, -64); ctx.lineTo(W + 40, -64);
    ctx.moveTo(-40, 64); ctx.lineTo(W + 40, 64);
    ctx.stroke();
    ctx.restore();

    // 共通描画関数によるバストアップ拡大ちびキャラ！
    drawChibiCharacter(ctx, ch, {
      x: 96 + slideX,
      y: H * 0.535,
      scale: 1.85,
      time: state.time * 1.4,
      tilt: -0.05,
      bustUp: true,
      expression: 'fierce',
      alpha: Math.max(0, alpha)
    });

    // ボム名＆キャラ固有の和風セリフ
    ctx.save();
    ctx.translate(slideX * 0.45, 0);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde047';
    ctx.font = '900 13px sans-serif';
    const label = ci.isDeathbomb
      ? L('★ 喰らいボム発動！', '★ DEATHBOMB COUNTER!')
      : L('★ 霊撃発動', '★ SPIRIT BOMB');
    ctx.fillText(label, 174, H * 0.52 - 30);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px sans-serif';
    ctx.fillText(L(ch.bombNameJa, ch.bombNameEn), 174, H * 0.52 - 4);

    ctx.fillStyle = '#ffe4e6';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(L(ch.quoteJa, ch.quoteEn), 174, H * 0.52 + 24);
    ctx.restore();

    ctx.restore();
  }

  function drawInCanvasHUD() {
    if (state.screen === 'TITLE') return;

    // 上部半透明HUDバー（モバイルでも視認性抜群）
    ctx.save();
    ctx.fillStyle = 'rgba(7, 10, 22, 0.62)';
    ctx.fillRect(0, 0, W, 38);

    ctx.font = '800 12px ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde68a';
    ctx.fillText(`W${state.wave}`, 10, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${state.score.toLocaleString()}`, 48, 14);

    // 残機♥・ボム★・グレイズ
    ctx.fillStyle = '#fb7185';
    ctx.fillText('♥'.repeat(Math.max(0, state.lives)), 10, 29);
    ctx.fillStyle = '#fde047';
    ctx.fillText('★'.repeat(Math.max(0, state.bombs)), 78, 29);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(`GRAZE ${state.graze}`, W - 10, 14);

    // ミニ霊撃ゲージ
    const gw = 92;
    const gx = W - 10 - gw;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.fillRect(gx, 24, gw, 6);
    const gg = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    gg.addColorStop(0, '#38bdf8');
    gg.addColorStop(1, '#fde047');
    ctx.fillStyle = gg;
    ctx.fillRect(gx, 24, gw * (Math.min(100, state.bombGauge) / 100), 6);
    ctx.restore();

    // ボスHPバー＆スペルカード名表示
    if (state.boss) {
      const b = state.boss;
      const barX = 18;
      const barY = 44;
      const barW = W - 36;
      const hpRatio = Math.max(0, b.hp / b.maxHp);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillRect(barX, barY, barW, 8);
      const hpG = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      hpG.addColorStop(0, '#fb7185');
      hpG.addColorStop(0.5, b.def.themeColor);
      hpG.addColorStop(1, '#fde047');
      ctx.fillStyle = hpG;
      ctx.fillRect(barX, barY, barW * hpRatio, 8);
      // 50%フェーズ区切り目盛
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(barX + barW * 0.5 - 1, barY - 1, 2, 10);

      // ボス名＆スペルカード名
      const spell = b.def.spells[b.phase] || b.def.spells[0];
      ctx.font = '800 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fda4af';
      ctx.fillText(L(b.def.nameJa, b.def.nameEn), barX, barY + 19);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(L(spell.ja, spell.en), barX + barW, barY + 19);

      // スペルカード発動バナー
      if (b.spellBannerTimer > 0) {
        const a = Math.min(1, b.spellBannerTimer);
        ctx.globalAlpha = a * 0.92;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.fillRect(28, 76, W - 56, 28);
        ctx.strokeStyle = b.def.themeColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(28, 76, W - 56, 28);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde68a';
        ctx.font = '900 13px sans-serif';
        ctx.fillText(`✦ ${L(spell.ja, spell.en)} ✦`, W / 2, 91);
      }
      ctx.restore();

      // 必須UI：プレイエリア最下部の縁に動く ▲ BOSS マーカー！
      ctx.save();
      const mx = Math.max(24, Math.min(W - 24, b.x));
      ctx.fillStyle = 'rgba(244, 63, 94, 0.92)';
      ctx.beginPath();
      ctx.moveTo(mx, H - 15);
      ctx.lineTo(mx - 8, H - 3);
      ctx.lineTo(mx + 8, H - 3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.font = '900 9px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde68a';
      ctx.fillText('BOSS', mx, H - 18);
      ctx.restore();
    }

    // 喰らいボム受付中の赤い警告ビネット
    if (state.player.deathbombTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, W, H);
      ctx.restore();
    }

    // フローティングテキスト
    for (const ft of state.floatTexts) {
      const a = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${ft.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(5, 8, 22, 0.9)';
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function render() {
    ctx.save();
    if (state.screenShake > 0.2) {
      const sx = (Math.random() - 0.5) * state.screenShake;
      const sy = (Math.random() - 0.5) * state.screenShake;
      ctx.translate(sx, sy);
    }

    drawBackground();
    if (state.screen !== 'TITLE') {
      drawEnemyLasers();
      drawBoss();
      drawShikigami();
      drawPlayerBullets();
      drawPlayerAndOptions();
      drawEnemyBullets();
      drawItemsAndParticles();
      drawBombVFX();
      drawBombCutIn();
      drawOverdriveBanner();
      drawInCanvasHUD();
    }
    ctx.restore();

    // タイトル画面のバストアップアニメーション描画
    if (state.screen === 'TITLE') {
      previewBustCtx.clearRect(0, 0, previewBustCanvas.width, previewBustCanvas.height);
      drawChibiCharacter(previewBustCtx, currentChar(), {
        x: previewBustCanvas.width / 2,
        y: previewBustCanvas.height * 0.57,
        scale: 2.35,
        time: state.time,
        bustUp: true,
        expression: 'normal'
      });
    }

    // PC左パネルのキャラバスト描画
    if (window.innerWidth >= 980) {
      sideCharCtx.clearRect(0, 0, sideCharCanvas.width, sideCharCanvas.height);
      drawChibiCharacter(sideCharCtx, currentChar(), {
        x: sideCharCanvas.width / 2,
        y: sideCharCanvas.height * 0.58,
        scale: 1.42,
        time: state.time,
        bustUp: true,
        expression: state.player.focus ? 'focus' : 'normal'
      });
    }
  }

  // =========================================================================
  // 13. UI連携（キャラ選択・サイドパネル・Wave3択強化・ポーズ・ゲームオーバー）
  // =========================================================================
  function buildCharSelector() {
    const grid = document.getElementById('charGrid');
    grid.innerHTML = '';
    CHARACTERS.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char-tile' + (idx === state.selectedCharIdx ? ' selected' : '');
      btn.dataset.idx = String(idx);

      const c = document.createElement('canvas');
      c.width = 108;
      c.height = 108;
      const cctx = c.getContext('2d');
      drawChibiCharacter(cctx, ch, { x: 54, y: 63, scale: 1.15, time: idx * 0.7, bustUp: true });

      const lbl = document.createElement('div');
      lbl.className = 'char-tile-name';
      lbl.textContent = L(ch.nameJa, ch.nameEn);

      btn.appendChild(c);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        sfx.unlock();
        state.selectedCharIdx = idx;
        sfx.item();
        updateTitlePreview();
        syncSidebarUI();
      });
      grid.appendChild(btn);
    });
  }

  function updateTitlePreview() {
    const ch = currentChar();
    document.querySelectorAll('#charGrid .char-tile').forEach((el, idx) => {
      el.classList.toggle('selected', idx === state.selectedCharIdx);
      const nameEl = el.querySelector('.char-tile-name');
      if (nameEl) nameEl.textContent = L(CHARACTERS[idx].nameJa, CHARACTERS[idx].nameEn);
    });
    document.getElementById('previewName').textContent = L(ch.nameJa, ch.nameEn);
    document.getElementById('previewRole').textContent = L(ch.roleJa, ch.roleEn);
    document.getElementById('previewQuote').textContent = L(ch.quoteJa, ch.quoteEn);
    document.getElementById('previewNormal').textContent = L(ch.normalJa, ch.normalEn);
    document.getElementById('previewFocus').textContent = L(ch.focusJa, ch.focusEn);
    document.getElementById('previewBomb').textContent = L(ch.bombJa, ch.bombEn);

    const rec = getCharRecord(ch.id);
    document.getElementById('previewBest').textContent =
      `BEST: ${rec.score.toLocaleString()} | WAVE ${rec.wave} | GRAZE ${rec.graze}`;
  }

  function syncSideBossInfo() {
    const nameEl = document.getElementById('sideBossName');
    const spellEl = document.getElementById('sideSpellName');
    const tipEl = document.getElementById('sideBossTip');
    if (state.boss) {
      const b = state.boss;
      const spell = b.def.spells[b.phase] || b.def.spells[0];
      nameEl.textContent = L(b.def.nameJa, b.def.nameEn);
      spellEl.textContent = L(spell.ja, spell.en);
      tipEl.textContent = L(b.def.tipJa, b.def.tipEn);
    } else {
      nameEl.textContent = '—';
      spellEl.textContent = '—';
      tipEl.textContent = L(STG_DICT.ja.sideBossDefault, STG_DICT.en.sideBossDefault);
    }
  }

  function syncUpgradeHistoryUI() {
    const list = document.getElementById('sideUpgradeList');
    const entries = Object.entries(state.upgradeCounts);
    if (entries.length === 0) {
      list.innerHTML = `<div style="font-size:0.74rem; color:#94a3b8;">${L(STG_DICT.ja.noUpgradesYet, STG_DICT.en.noUpgradesYet)}</div>`;
      return;
    }
    list.innerHTML = '';
    entries.forEach(([id, cnt]) => {
      const u = UPGRADE_POOL.find(x => x.id === id);
      if (!u) return;
      const row = document.createElement('div');
      row.className = 'upg-chip';
      row.innerHTML = `<span>${u.icon} ${L(u.nameJa, u.nameEn)}</span><span class="upg-chip-count">×${cnt}</span>`;
      list.appendChild(row);
    });
  }

  function syncSidebarUI() {
    const ch = currentChar();
    const rec = getCharRecord(ch.id);
    document.getElementById('sideCharName').textContent = L(ch.nameJa, ch.nameEn);
    document.getElementById('sideCharTitle').textContent = L(ch.roleJa, ch.roleEn);
    document.getElementById('sideWave').textContent = `WAVE ${state.wave}`;
    document.getElementById('sideScore').textContent = state.score.toLocaleString();
    document.getElementById('sideBest').textContent = Math.max(rec.score, state.score).toLocaleString();
    document.getElementById('sideLives').textContent = '♥'.repeat(Math.max(0, state.lives)) || '—';
    document.getElementById('sideBombs').textContent = '★'.repeat(Math.max(0, state.bombs)) || '—';
    document.getElementById('sideGraze').textContent = state.graze.toLocaleString();
    const pct = Math.floor(Math.min(100, state.bombGauge));
    document.getElementById('sideGaugePct').textContent = `${pct}%`;
    document.getElementById('sideGaugeFill').style.width = `${pct}%`;

    // タッチボタン表示同期
    touchBombCount.textContent = `★${state.bombs}`;
    btnTouchBomb.classList.toggle('ready', state.bombs > 0);
    btnTouchBomb.classList.toggle('empty', state.bombs <= 0);
    btnTouchFocus.classList.toggle('is-on', state.input.touchFocusToggle);
    touchFocusState.textContent = state.input.touchFocusToggle ? 'ON' : 'OFF';
  }

  function drawOverdriveBanner() {
    const ob = state.overdriveBanner;
    if (!ob) return;
    const prog = 1 - ob.timer / ob.maxTimer;
    let alpha = 1;
    let slideX = 0;
    if (prog < 0.14) {
      slideX = (1 - prog / 0.14) * -190;
      alpha = prog / 0.14;
    } else if (prog > 0.80) {
      const out = (prog - 0.80) / 0.20;
      slideX = out * 190;
      alpha = 1 - out;
    }

    const u = ob.upgrade;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);

    // 斜め和風ゴールド×紅の覚醒カットイン帯（操作を止めずに脳汁演出！）
    ctx.save();
    ctx.translate(0, H * 0.34);
    ctx.rotate(-0.045);
    const grad = ctx.createLinearGradient(0, -48, W, 48);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
    grad.addColorStop(0.5, 'rgba(159, 18, 57, 0.92)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0.94)');
    ctx.fillStyle = grad;
    ctx.fillRect(-36, -46, W + 72, 92);

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-36, -46); ctx.lineTo(W + 36, -46);
    ctx.moveTo(-36, 46); ctx.lineTo(W + 36, 46);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(slideX, 0);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '900 11px ui-monospace, monospace';
    ctx.fillText(`✦ WAVE ${ob.waveCleared} CLEAR — AUTO OVERDRIVE ✦`, W / 2, H * 0.34 - 22);

    ctx.fillStyle = '#fde047';
    ctx.font = '900 16px sans-serif';
    ctx.fillText(`${u.icon} ${L(u.bannerJa, u.bannerEn)}`, W / 2, H * 0.34 + 3);

    ctx.fillStyle = '#ffe4e6';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(L(u.descJa, u.descEn), W / 2, H * 0.34 + 25);
    ctx.restore();

    ctx.restore();
  }

  function chooseBestOverdriveUpgrade(clearedWave) {
    const findById = (id) => UPGRADE_POOL.find(x => x.id === id) || UPGRADE_POOL[0];

    // ピンチ時は最優先で奇跡の自動回復覚醒！
    if (state.lives <= 1 && state.lives < 5) {
      return findById('emergency_life');
    }
    // ボム切れ時は最優先で霊撃極大化＆即補充！
    if (state.bombs <= 0) {
      return findById('bomb_overdrive');
    }

    // Wave 1〜5 は最も視覚的・爽快感の大きい順に自動解放して脳汁MAXへ！
    const showcaseOrder = ['multi_way', 'homing_barrage', 'crit_burst', 'hyper_rate', 'graze_fever'];
    if (clearedWave <= showcaseOrder.length) {
      return findById(showcaseOrder[clearedWave - 1]);
    }

    // Wave 6 以降は火力・弾幕密度がさらに爆発する高インフレ強化を自動ローテーション
    const chaosLoop = ['multi_way', 'crit_burst', 'homing_barrage', 'hyper_rate', 'bomb_overdrive', 'graze_fever'];
    for (let i = 0; i < chaosLoop.length; i++) {
      const id = chaosLoop[(clearedWave + i) % chaosLoop.length];
      if (id === 'multi_way' && (state.mods.extraStreams || 0) >= 4) continue;
      if (id === 'homing_barrage' && (state.mods.homingVolley || 0) >= 4) continue;
      if (id === 'crit_burst' && (state.mods.critChance || 0) >= 0.8) continue;
      return findById(id);
    }
    return findById('hyper_rate');
  }

  function applyAutoWaveOverdrive() {
    const clearedWave = state.wave;
    const u = chooseBestOverdriveUpgrade(clearedWave);
    sfx.upgrade();
    u.apply(state);
    state.upgradeCounts[u.id] = (state.upgradeCounts[u.id] || 0) + 1;
    if (clearedWave >= 6) {
      state.score += 10000;
    }

    // 自機周囲に黄金＆桜の覚醒オーラ爆散！
    addBurst(state.player.x, state.player.y, '#fde047', 26, 70, 240, 4.4, 'star');
    addBurst(state.player.x, state.player.y, currentChar().palette.aura, 20, 50, 190, 4.0, 'petal');
    state.screenShake = Math.max(state.screenShake, 8);

    state.overdriveBanner = {
      upgrade: u,
      waveCleared: clearedWave,
      timer: 1.75,
      maxTimer: 1.75
    };

    trackGA('upgrade_select', {
      upgrade_id: u.id,
      wave: clearedWave,
      character: currentChar().id,
      auto_granted: true
    });

    upgradeOverlay.classList.add('hidden');
    state.wave += 1;
    state.screen = 'PLAYING';
    spawnBossForWave(state.wave);
    syncUpgradeHistoryUI();
    syncSidebarUI();
  }

  function openUpgradeModal() {
    // 選択の手間を省き、自動で最も爽快な霊力覚醒へ直行
    applyAutoWaveOverdrive();
  }

  function startNewRun() {
    sfx.unlock();
    state.screen = 'PLAYING';
    state.wave = 1;
    state.score = 0;
    state.graze = 0;
    state.lives = 3;
    state.bombs = 3;
    state.bombGauge = 0;
    state.hitstopTimer = 0;
    state.screenShake = 0;
    state.slowMoTimer = 0;
    state.waveClearDelay = 0;
    state.cutIn = null;
    state.overdriveBanner = null;
    state.activeBomb = null;
    state.shikigami.length = 0;
    state.playerBullets.length = 0;
    state.playerBeams.length = 0;
    state.enemyBullets.length = 0;
    state.enemyLasers.length = 0;
    state.items.length = 0;
    state.particles.length = 0;
    state.floatTexts.length = 0;
    state.mods = {
      damageMult: 1,
      fireRateMult: 1,
      grazeMult: 1,
      bombPowerMult: 1,
      speedMult: 1,
      extraStreams: 0,
      homingVolley: 0,
      critChance: 0
    };
    state.upgradeCounts = {};

    const p = state.player;
    p.x = W / 2;
    p.y = H - 115;
    p.tilt = 0;
    p.focus = false;
    p.focusBlend = 0;
    p.invulnTimer = 1.4;
    p.deathbombTimer = 0;
    p.shotCooldown = 0;
    p.iceBarrierTimer = 0;
    p.trail = [];
    p.onibi = [
      { x: p.x - 28, y: p.y + 10 },
      { x: p.x, y: p.y + 22 },
      { x: p.x + 28, y: p.y + 10 }
    ];
    state.input.touchFocusToggle = false;
    state.input.dragPointerId = null;

    titleOverlay.classList.add('hidden');
    upgradeOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    touchControls.classList.remove('hidden');

    spawnBossForWave(1);
    syncUpgradeHistoryUI();
    syncSidebarUI();

    trackGA('game_start', {
      character: currentChar().id,
      auto_shot: state.autoShot
    });
  }

  function enterGameOver() {
    state.screen = 'GAMEOVER';
    state.input.dragPointerId = null;
    touchControls.classList.add('hidden');

    const ch = currentChar();
    const prevChar = getCharRecord(ch.id);
    const isNewBest = state.score > prevChar.score;

    records.byChar[ch.id] = {
      score: Math.max(prevChar.score, state.score),
      wave: Math.max(prevChar.wave, state.wave),
      graze: Math.max(prevChar.graze, state.graze)
    };
    records.overall = {
      score: Math.max(records.overall.score, state.score),
      wave: Math.max(records.overall.wave, state.wave),
      graze: Math.max(records.overall.graze, state.graze)
    };
    saveRecords(records);

    document.getElementById('newBestBanner').classList.toggle('hidden', !isNewBest);
    document.getElementById('resScore').textContent = state.score.toLocaleString();
    document.getElementById('resWave').textContent = `WAVE ${state.wave}`;
    document.getElementById('resGraze').textContent = state.graze.toLocaleString();
    document.getElementById('resCharBest').textContent = records.byChar[ch.id].score.toLocaleString();

    gameoverOverlay.classList.remove('hidden');
    trackGA('game_over', {
      character: ch.id,
      score: state.score,
      wave: state.wave,
      max_graze: state.graze,
      is_new_best: isNewBest
    });
    if (window.ScoreAPI && state.score > 0) {
      window.ScoreAPI.recordAndNotify({
        gameId: 'stg',
        score: state.score,
        order: 'desc',
        meta: {
          character: ch.id,
          wave: state.wave,
          graze: state.graze
        }
      });
    }
  }

  function returnToTitle() {
    state.screen = 'TITLE';
    state.boss = null;
    state.input.dragPointerId = null;
    pauseOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    upgradeOverlay.classList.add('hidden');
    touchControls.classList.add('hidden');
    titleOverlay.classList.remove('hidden');
    updateTitlePreview();
    syncSideBossInfo();
    syncSidebarUI();
  }

  function togglePause() {
    if (state.screen === 'PLAYING') {
      state.screen = 'PAUSED';
      state.input.dragPointerId = null;
      pauseOverlay.classList.remove('hidden');
    } else if (state.screen === 'PAUSED') {
      state.screen = 'PLAYING';
      pauseOverlay.classList.add('hidden');
    }
  }

  // =========================================================================
  // 14. 入力イベント（PCキーボード ＆ スマホ相対ドラッグ＋マルチタッチボタン）
  // =========================================================================
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (state.screen === 'PLAYING' || state.screen === 'PAUSED') e.preventDefault();
    }
    state.input.keys[e.code] = true;

    if (e.repeat) return;
    if (e.code === 'KeyX' || e.code === 'Space') {
      if (state.screen === 'PLAYING') {
        sfx.unlock();
        triggerBomb(state.player.deathbombTimer > 0);
      }
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state.screen === 'PLAYING' || state.screen === 'PAUSED') {
        togglePause();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    state.input.keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    state.input.keys = {};
    state.input.dragPointerId = null;
  });

  // キャンバス上の相対ドラッグ移動（指で自機が隠れない・マルチタッチ分離）
  canvas.addEventListener('pointerdown', (e) => {
    if (state.screen !== 'PLAYING') return;
    sfx.unlock();
    if (state.input.dragPointerId === null) {
      state.input.dragPointerId = e.pointerId;
      state.input.lastPointerX = e.clientX;
      state.input.lastPointerY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (state.screen !== 'PLAYING') return;
    if (e.pointerId !== state.input.dragPointerId) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const dx = (e.clientX - state.input.lastPointerX) * scaleX;
    const dy = (e.clientY - state.input.lastPointerY) * scaleY;
    state.input.lastPointerX = e.clientX;
    state.input.lastPointerY = e.clientY;

    // 集中モード時は微調整しやすいよう感度を0.58倍に
    const sens = state.player.focus ? 0.58 : 1.05;
    state.player.x = Math.max(16, Math.min(W - 16, state.player.x + dx * sens));
    state.player.y = Math.max(46, Math.min(H - 22, state.player.y + dy * sens));
    state.player.tilt = Math.max(-0.22, Math.min(0.22, dx * 0.025));
  });

  function releaseDragPointer(e) {
    if (e.pointerId === state.input.dragPointerId) {
      state.input.dragPointerId = null;
    }
  }
  canvas.addEventListener('pointerup', releaseDragPointer);
  canvas.addEventListener('pointercancel', releaseDragPointer);

  // モバイル下隅ボタン（マルチタッチ独立・伝播停止）
  btnTouchFocus.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    sfx.unlock();
    state.input.touchFocusToggle = !state.input.touchFocusToggle;
    syncSidebarUI();
  });

  btnTouchBomb.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    sfx.unlock();
    triggerBomb(state.player.deathbombTimer > 0);
  });

  // 上部ツールバー＆各種モーダルボタン
  btnAutoShot.addEventListener('click', () => {
    state.autoShot = !state.autoShot;
    btnAutoShot.classList.toggle('active', state.autoShot);
    btnAutoShot.textContent = state.autoShot
      ? L(STG_DICT.ja.autoShotOn, STG_DICT.en.autoShotOn)
      : L(STG_DICT.ja.autoShotOff, STG_DICT.en.autoShotOff);
  });

  const bindStgAction =
    window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
      ? window.PAudioUI.bindAction
      : (el, fn) => el && el.addEventListener('click', fn);

  function syncMuteBtnUI() {
    const muted = sfx.muted;
    btnMute.textContent = muted ? '🔇' : '🔊';
    btnMute.classList.toggle('active', !muted);
    btnMute.setAttribute('aria-pressed', muted ? 'false' : 'true');
  }
  syncMuteBtnUI();
  bindStgAction(btnMute, () => {
    const muted = sfx.toggleMute();
    if (!muted) sfx.unlock();
    syncMuteBtnUI();
  }, { cooldownMs: 180 });

  bindStgAction(btnPause, togglePause, { cooldownMs: 200 });
  bindStgAction(document.getElementById('btnStartGame'), startNewRun);
  bindStgAction(document.getElementById('btnResume'), togglePause, { cooldownMs: 200 });
  bindStgAction(document.getElementById('btnPauseTitle'), returnToTitle);
  bindStgAction(document.getElementById('btnRetry'), startNewRun);
  bindStgAction(document.getElementById('btnGameoverTitle'), returnToTitle);
  if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
    window.PAudioUI.bindPortalBackLinks('stg_danmaku');
  }

  // =========================================================================
  // 15. 多言語切替の即時反映 ＆ 安定60fpsループ起動
  // =========================================================================
  function applyLanguage() {
    if (window.I18N) {
      window.I18N.applyDom(STG_DICT);
    }
    btnAutoShot.textContent = state.autoShot
      ? L(STG_DICT.ja.autoShotOn, STG_DICT.en.autoShotOn)
      : L(STG_DICT.ja.autoShotOff, STG_DICT.en.autoShotOff);
    updateTitlePreview();
    syncSideBossInfo();
    syncUpgradeHistoryUI();
    syncSidebarUI();
  }

  buildCharSelector();
  if (window.I18N) {
    window.I18N.mountToggle('#langHost', { compact: true });
    window.I18N.onChange(applyLanguage, true);
  } else {
    applyLanguage();
  }

  let lastTs = 0;
  let uiSyncAccum = 0;
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    updateGameplay(dt);
    render();

    uiSyncAccum += dt;
    if (state.screen === 'PLAYING' && uiSyncAccum >= 0.1) {
      uiSyncAccum = 0;
      syncSidebarUI();
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
