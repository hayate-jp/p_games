'use strict';

(() => {
  /* ========================================================================
     1. Constants, Difficulties & Bilingual Dictionary (JA / EN)
     ======================================================================== */

  const DIFFICULTIES = {
    beginner: { rows: 9, cols: 9, mines: 10, maxTries: 100, budgetMs: 55 },
    intermediate: { rows: 16, cols: 16, mines: 40, maxTries: 75, budgetMs: 95 },
    expert: { rows: 16, cols: 30, mines: 99, maxTries: 45, budgetMs: 135 }
  };

  const I18N_DICT = {
    ja: {
      page_title: 'AI論理ナビ付きマインスイーパー | ブラウザゲームコレクション',
      back_home: '一覧へ',
      app_title: '論理マインスイーパー',
      difficulty_label: '難易度',
      diff_beginner: '初級 (9×9 / 10)',
      diff_intermediate: '中級 (16×16 / 40)',
      diff_expert: '上級 (16×30 / 99)',
      diff_name_beginner: '初級',
      diff_name_intermediate: '中級',
      diff_name_expert: '上級',
      mines_label: '地雷',
      time_label: '時間',
      mode_dig: '掘る',
      mode_flag: '旗',
      ai_nav_btn: 'AI論理ナビ',
      ai_nav_btn_on: 'AIナビ ON',
      ai_badge_ready: '論理ナビ待機中',
      ai_badge_safe: '安全確定',
      ai_badge_mine: '地雷確定',
      ai_badge_mixed: '安全＋地雷確定',
      ai_badge_prob: '参考候補（推測）',
      ai_badge_warn: '旗の矛盾を検知',
      ai_intro: '最初の1マスは必ず安全に開きます。迷ったら「AI論理ナビ」を押すと、確定マスと推理根拠をガイド表示します。',
      ai_first_move: '最初の1マスは必ず安全に開きます。盤面の好きなマスをクリックして開始してください。',
      ai_apply: 'この手を実行',
      ai_apply_safe: '安全マスを開く',
      ai_apply_mine: '確定地雷に旗を立てる',
      ai_apply_mixed: '確定手を一括適用',
      ai_apply_prob: '候補マスを開く',
      quality_full: '論理検証済 100%',
      quality_opt: '論理最適化済 {pct}%',
      legend_source: '根拠数字',
      legend_safe: '安全確定',
      legend_mine: '地雷確定',
      legend_related: '関連/候補',
      controls_tip: '左クリック/タップ: 開放 ｜ 右クリック/長押し: 旗 ｜ 数字タップ: 一括開放（コード）',
      modal_win_title: 'クリア！',
      modal_win_desc: 'すべての安全マスを見事に開放しました！',
      modal_lose_title: '爆発！',
      modal_lose_desc: '地雷を踏んでしまいました。盤面を確認して再挑戦できます。',
      modal_stat_diff: '難易度',
      modal_stat_time: 'タイム',
      modal_stat_nav: 'ナビ使用',
      modal_replay: 'もう一度プレイ',
      modal_review: '盤面を見る',
      lang_btn: 'EN'
    },
    en: {
      page_title: 'AI Logic Minesweeper | Browser Game Collection',
      back_home: 'Games',
      app_title: 'Logic Minesweeper',
      difficulty_label: 'Difficulty',
      diff_beginner: 'Beginner (9×9 / 10)',
      diff_intermediate: 'Intermediate (16×16 / 40)',
      diff_expert: 'Expert (16×30 / 99)',
      diff_name_beginner: 'Beginner',
      diff_name_intermediate: 'Intermediate',
      diff_name_expert: 'Expert',
      mines_label: 'Mines',
      time_label: 'Time',
      mode_dig: 'Dig',
      mode_flag: 'Flag',
      ai_nav_btn: 'AI Logic Nav',
      ai_nav_btn_on: 'AI Nav ON',
      ai_badge_ready: 'Logic Nav Ready',
      ai_badge_safe: 'Safe Deduced',
      ai_badge_mine: 'Mine Deduced',
      ai_badge_mixed: 'Safe + Mine Deduced',
      ai_badge_prob: 'Best Guess (Ref)',
      ai_badge_warn: 'Flag Conflict',
      ai_intro: 'Your first click is always safe. Press "AI Logic Nav" anytime for visual proof lines and step-by-step deduction.',
      ai_first_move: 'Your first click is guaranteed safe with a clean opening. Tap any cell to start.',
      ai_apply: 'Apply Move',
      ai_apply_safe: 'Open Safe Cell(s)',
      ai_apply_mine: 'Flag Mine(s)',
      ai_apply_mixed: 'Apply Deduced Moves',
      ai_apply_prob: 'Open Candidate',
      quality_full: 'Logic-Verified 100%',
      quality_opt: 'Logic-Optimized {pct}%',
      legend_source: 'Evidence #',
      legend_safe: 'Safe',
      legend_mine: 'Mine',
      legend_related: 'Related / Ref',
      controls_tip: 'Click/Tap: Open | Right-click/Long-press: Flag | Tap Number: Chord',
      modal_win_title: 'Cleared!',
      modal_win_desc: 'You logically cleared every safe cell on the board!',
      modal_lose_title: 'Boom!',
      modal_lose_desc: 'You hit a mine. Inspect the board or try a fresh logic deal.',
      modal_stat_diff: 'Difficulty',
      modal_stat_time: 'Time',
      modal_stat_nav: 'AI Nav Used',
      modal_replay: 'Play Again',
      modal_review: 'View Board',
      lang_btn: '日本語'
    }
  };

  /* ========================================================================
     2. Unified GA4 & Storage Bridge (GaTracker / PStorage)
     ======================================================================== */

  const mnsStore = window.PStorage ? window.PStorage.namespace('mns') : null;

  function initAnalytics(lang) {
    if (window.GaTracker && typeof window.GaTracker.init === 'function') {
      window.GaTracker.init({
        gameName: 'minesweeper',
        configPaths: ['../config.ini'],
        config: {
          send_page_view: true,
          page_title: 'AI Logic Minesweeper',
          page_path: '/front/mns/index.html'
        },
        defaultParams: {
          game_name: 'minesweeper',
          language: lang
        }
      });
    }
  }

  function trackAnalytics(eventName, params) {
    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track(
        eventName,
        Object.assign({ game_name: 'minesweeper' }, params || {})
      );
    }
  }

  /* ========================================================================
     3. Web Audio API Synthesized Sound Engine (Common PAudioUI Backend)
     ======================================================================== */

  class SoundEngine {
    constructor() {
      this.controller =
        window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
          ? window.PAudioUI.createSoundManager({ gameId: 'mns' })
          : null;
      this._fallbackCtx = null;
      this._fallbackEnabled = true;
      this.noiseBuffer = null;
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
        const activeCtx = this.controller.unlock();
        if (activeCtx && !this.noiseBuffer) {
          this.noiseBuffer = this.controller.getNoiseBuffer(0.45);
        }
        return activeCtx;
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
        if (!this.noiseBuffer && this._fallbackCtx) {
          const len = Math.floor(this._fallbackCtx.sampleRate * 0.45);
          const buf = this._fallbackCtx.createBuffer(1, len, this._fallbackCtx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            ch[i] = Math.random() * 2 - 1;
          }
          this.noiseBuffer = buf;
        }
        return this._fallbackCtx;
      } catch (_err) {
        return null;
      }
    }

    playOpen(openedCount = 1) {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';

      const base = openedCount > 5 ? 520 : 420;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.055);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);

      if (openedCount > 6) {
        const osc2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(784, now + 0.035);
        osc2.frequency.exponentialRampToValueAtTime(1046.5, now + 0.13);
        g2.gain.setValueAtTime(0.0001, now + 0.035);
        g2.gain.linearRampToValueAtTime(0.065, now + 0.05);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc2.connect(g2);
        g2.connect(ctx.destination);
        osc2.start(now + 0.035);
        osc2.stop(now + 0.17);
      }
    }

    playFlag(isRemoved = false) {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isRemoved ? 460 : 660, now);
      osc.frequency.exponentialRampToValueAtTime(isRemoved ? 300 : 880, now + 0.065);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playNav(kind) {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = kind === 'mine'
        ? [587.33, 440]
        : kind === 'warn'
          ? [330, 293.66]
          : kind === 'prob'
            ? [523.25, 659.25]
            : [659.25, 987.77];

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.065;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.08, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    }

    playVictory() {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.08;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.52);
      });
    }

    playExplosion() {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;

      // Low sub boom
      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.38);
      oGain.gain.setValueAtTime(0.18, now);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(oGain);
      oGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.44);

      // Filtered noise blast
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(980, now);
        lp.frequency.exponentialRampToValueAtTime(120, now + 0.4);

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.22, now);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.43);

        src.connect(lp);
        lp.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.45);
      }
    }
  }

  /* ========================================================================
     4. Grid Helpers & Logic-Solvable Board Generator
     ======================================================================== */

  function getNeighbors(r, c, rows, cols) {
    const res = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          res.push(nr * cols + nc);
        }
      }
    }
    return res;
  }

  function buildNeighborTable(rows, cols) {
    const total = rows * cols;
    const table = new Array(total);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        table[r * cols + c] = getNeighbors(r, c, rows, cols);
      }
    }
    return table;
  }

  function computeNumbers(mines, rows, cols, neighborTable) {
    const total = rows * cols;
    const nums = new Uint8Array(total);
    for (let idx = 0; idx < total; idx++) {
      if (mines[idx]) continue;
      let count = 0;
      const nbs = neighborTable[idx];
      for (let i = 0; i < nbs.length; i++) {
        if (mines[nbs[i]]) count++;
      }
      nums[idx] = count;
    }
    return nums;
  }

  function placeRandomMines(rows, cols, totalMines, safeIdx, neighborTable) {
    const total = rows * cols;
    const excluded = new Uint8Array(total);
    excluded[safeIdx] = 1;
    const safeNbs = neighborTable[safeIdx];
    for (let i = 0; i < safeNbs.length; i++) {
      excluded[safeNbs[i]] = 1;
    }

    const pool = [];
    for (let i = 0; i < total; i++) {
      if (!excluded[i]) pool.push(i);
    }

    // Fisher-Yates partial shuffle
    const count = Math.min(totalMines, pool.length);
    for (let i = 0; i < count; i++) {
      const j = i + Math.floor(Math.random() * (pool.length - i));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    const mines = new Uint8Array(total);
    for (let i = 0; i < count; i++) {
      mines[pool[i]] = 1;
    }
    return mines;
  }

  /**
   * Simulates a deterministic human/logic solver (Single-cell + Subset / Coupled Pair
   * including 1-2-1 & 1-2-2-1 + Global mine-count endgame) from the first click.
   * Returns { solved: boolean, ratio: number } measuring logical solvability.
   */
  function evaluateLogicalSolvability(mines, nums, rows, cols, totalMines, startIdx, neighborTable) {
    const total = rows * cols;
    const safeGoal = total - totalMines;
    const revealed = new Uint8Array(total);
    const flagged = new Uint8Array(total);
    let revealedCount = 0;
    let flaggedCount = 0;

    const revealQueue = [startIdx];
    const openCell = (idx) => {
      if (revealed[idx] || flagged[idx]) return;
      revealed[idx] = 1;
      revealedCount++;
      if (nums[idx] === 0) {
        const nbs = neighborTable[idx];
        for (let i = 0; i < nbs.length; i++) {
          if (!revealed[nbs[i]] && !flagged[nbs[i]]) {
            revealQueue.push(nbs[i]);
          }
        }
      }
    };

    const flushReveal = () => {
      while (revealQueue.length > 0) {
        openCell(revealQueue.pop());
      }
    };

    flushReveal();

    while (revealedCount < safeGoal) {
      let progress = false;
      const frontier = [];

      // Pass 1: Single-cell rules
      for (let idx = 0; idx < total; idx++) {
        if (!revealed[idx] || nums[idx] === 0) continue;
        const nbs = neighborTable[idx];
        let fl = 0;
        const unk = [];
        for (let i = 0; i < nbs.length; i++) {
          const nb = nbs[i];
          if (flagged[nb]) fl++;
          else if (!revealed[nb]) unk.push(nb);
        }
        if (unk.length === 0) continue;

        const rem = nums[idx] - fl;
        if (rem === 0) {
          for (let i = 0; i < unk.length; i++) revealQueue.push(unk[i]);
          progress = true;
        } else if (rem === unk.length) {
          for (let i = 0; i < unk.length; i++) {
            if (!flagged[unk[i]]) {
              flagged[unk[i]] = 1;
              flaggedCount++;
            }
          }
          progress = true;
        } else {
          frontier.push({ idx, rem, unk, unkSet: new Set(unk) });
        }
      }

      if (progress) {
        flushReveal();
        continue;
      }

      // Pass 2: Subset & General Coupled-Pair Rules (solves 1-2-1, 1-2, wall subsets)
      const fLen = frontier.length;
      for (let i = 0; i < fLen && !progress; i++) {
        const a = frontier[i];
        const rA = Math.floor(a.idx / cols);
        const cA = a.idx % cols;

        for (let j = i + 1; j < fLen; j++) {
          const b = frontier[j];
          const rB = Math.floor(b.idx / cols);
          const cB = b.idx % cols;
          // Cells more than 2 rows or 2 cols apart cannot share any neighbor
          if (Math.abs(rA - rB) > 2 || Math.abs(cA - cB) > 2) continue;

          const onlyA = [];
          const onlyB = [];
          let sharedCount = 0;

          for (let k = 0; k < a.unk.length; k++) {
            if (b.unkSet.has(a.unk[k])) sharedCount++;
            else onlyA.push(a.unk[k]);
          }
          if (sharedCount === 0) continue;

          for (let k = 0; k < b.unk.length; k++) {
            if (!a.unkSet.has(b.unk[k])) onlyB.push(b.unk[k]);
          }

          // General coupled constraint:
          // (b.rem - a.rem) <= |onlyB| and (a.rem - b.rem) <= |onlyA|
          if (b.rem - a.rem === onlyB.length && (onlyB.length > 0 || onlyA.length > 0)) {
            for (let k = 0; k < onlyB.length; k++) {
              if (!flagged[onlyB[k]]) {
                flagged[onlyB[k]] = 1;
                flaggedCount++;
              }
            }
            for (let k = 0; k < onlyA.length; k++) {
              revealQueue.push(onlyA[k]);
            }
            progress = true;
            break;
          }

          if (a.rem - b.rem === onlyA.length && (onlyA.length > 0 || onlyB.length > 0)) {
            for (let k = 0; k < onlyA.length; k++) {
              if (!flagged[onlyA[k]]) {
                flagged[onlyA[k]] = 1;
                flaggedCount++;
              }
            }
            for (let k = 0; k < onlyB.length; k++) {
              revealQueue.push(onlyB[k]);
            }
            progress = true;
            break;
          }
        }
      }

      if (progress) {
        flushReveal();
        continue;
      }

      // Pass 3: Global remaining mine-count rule
      const remMinesGlobal = totalMines - flaggedCount;
      const remUnkCount = total - revealedCount - flaggedCount;
      if (remMinesGlobal === 0) {
        for (let idx = 0; idx < total; idx++) {
          if (!revealed[idx] && !flagged[idx]) revealQueue.push(idx);
        }
        flushReveal();
        continue;
      }
      if (remMinesGlobal === remUnkCount && remUnkCount > 0) {
        for (let idx = 0; idx < total; idx++) {
          if (!revealed[idx] && !flagged[idx]) {
            flagged[idx] = 1;
            flaggedCount++;
          }
        }
        continue;
      }

      break;
    }

    return {
      solved: revealedCount >= safeGoal,
      ratio: safeGoal > 0 ? revealedCount / safeGoal : 1
    };
  }

  function generateLogicBoard(rows, cols, totalMines, startIdx, neighborTable, config) {
    const t0 = performance.now();
    let bestCandidate = null;
    let bestRatio = -1;

    for (let attempt = 0; attempt < config.maxTries; attempt++) {
      const mines = placeRandomMines(rows, cols, totalMines, startIdx, neighborTable);
      const nums = computeNumbers(mines, rows, cols, neighborTable);
      const result = evaluateLogicalSolvability(mines, nums, rows, cols, totalMines, startIdx, neighborTable);

      if (result.solved) {
        return { mines, nums, solved: true, ratio: 1 };
      }

      if (result.ratio > bestRatio) {
        bestRatio = result.ratio;
        bestCandidate = { mines, nums, solved: false, ratio: result.ratio };
      }

      if (performance.now() - t0 > config.budgetMs && attempt >= 6) {
        break;
      }
    }

    // Guaranteed fallback so the game never stalls
    if (bestCandidate) return bestCandidate;
    const mines = placeRandomMines(rows, cols, totalMines, startIdx, neighborTable);
    const nums = computeNumbers(mines, rows, cols, neighborTable);
    return { mines, nums, solved: false, ratio: 0 };
  }

  /* ========================================================================
     5. AI Logical Deduction Engine (Player-Visible Information Only)
     ======================================================================== */

  function coordStr(idx, cols) {
    const r = Math.floor(idx / cols) + 1;
    const c = (idx % cols) + 1;
    return `(${r}, ${c})`;
  }

  function analyzePlayerBoard(state) {
    const { rows, cols, totalMines, revealed, flagged, nums, neighborTable } = state;
    const total = rows * cols;
    let flaggedCount = 0;
    let revealedCount = 0;

    for (let i = 0; i < total; i++) {
      if (flagged[i]) flaggedCount++;
      if (revealed[i]) revealedCount++;
    }

    // Before first move
    if (revealedCount === 0) {
      return {
        kind: 'first_move',
        sources: [],
        safeTargets: [],
        mineTargets: [],
        related: [],
        buildText: (lang) => I18N_DICT[lang].ai_first_move
      };
    }

    const frontier = [];

    // 1. Check flag contradictions & single-cell deductions
    let singleMineMove = null;
    let singleSafeMove = null;

    for (let idx = 0; idx < total; idx++) {
      if (!revealed[idx] || nums[idx] === 0) continue;
      const nbs = neighborTable[idx];
      const unk = [];
      const flCells = [];
      for (let i = 0; i < nbs.length; i++) {
        const nb = nbs[i];
        if (flagged[nb]) flCells.push(nb);
        else if (!revealed[nb]) unk.push(nb);
      }

      const val = nums[idx];
      const fl = flCells.length;

      if (fl > val) {
        return {
          kind: 'warn',
          sources: [idx],
          safeTargets: [],
          mineTargets: [],
          related: flCells,
          buildText: (lang) => lang === 'ja'
            ? `矛盾を検知：${coordStr(idx, cols)} の「${val}」の周囲に旗が${fl}つ立っています。誤った旗を外してください。`
            : `Contradiction: Cell ${coordStr(idx, cols)} shows '${val}' but has ${fl} flags around it. Please remove an incorrect flag.`
        };
      }

      if (unk.length === 0) continue;
      const rem = val - fl;

      if (rem === unk.length && !singleMineMove) {
        singleMineMove = {
          kind: 'mine',
          sources: [idx],
          safeTargets: [],
          mineTargets: unk.slice(),
          related: flCells,
          buildText: (lang) => {
            const pos = coordStr(idx, cols);
            const u = unk.length;
            if (lang === 'ja') {
              const flagNote = fl > 0 ? `、すでに${fl}つ旗が立っているため` : 'ため';
              return `${pos} の「${val}」の周囲で未開放マスが残り${u}つ${flagNote}、残り${u}マスは地雷確定です。`;
            }
            const flagPhrase = fl > 0 ? ` with ${fl} flag(s) placed and` : ' with';
            return `Cell ${pos} shows '${val}'${flagPhrase} ${u} unrevealed neighbor(s) left, so the remaining ${u} cell(s) must be mines.`;
          }
        };
      } else if (rem === 0 && !singleSafeMove) {
        singleSafeMove = {
          kind: 'safe',
          sources: [idx],
          safeTargets: unk.slice(),
          mineTargets: [],
          related: flCells,
          buildText: (lang) => {
            const pos = coordStr(idx, cols);
            const u = unk.length;
            if (lang === 'ja') {
              return `${pos} の「${val}」の周囲にすでに${fl}つの旗が揃っているため、残りの未開放${u}マスはすべて安全確定です（数字タップで一括開放可能）。`;
            }
            return `Cell ${pos} shows '${val}' and already has all ${fl} flag(s) placed, so the remaining ${u} unrevealed neighbor(s) are guaranteed safe (tap the number to chord).`;
          }
        };
      } else if (rem > 0 && rem < unk.length) {
        frontier.push({ idx, val, fl, rem, unk, unkSet: new Set(unk) });
      }
    }

    // Prefer opening guaranteed safe cells first (fast progress), or flagging obvious mines
    if (singleSafeMove) return singleSafeMove;
    if (singleMineMove) return singleMineMove;

    // 2. Subset & Coupled-Pair Rules (1-2-1, 1-2, subset difference)
    const fLen = frontier.length;
    for (let i = 0; i < fLen; i++) {
      const a = frontier[i];
      const rA = Math.floor(a.idx / cols);
      const cA = a.idx % cols;

      for (let j = i + 1; j < fLen; j++) {
        const b = frontier[j];
        const rB = Math.floor(b.idx / cols);
        const cB = b.idx % cols;
        if (Math.abs(rA - rB) > 2 || Math.abs(cA - cB) > 2) continue;

        const shared = [];
        const onlyA = [];
        const onlyB = [];

        for (let k = 0; k < a.unk.length; k++) {
          if (b.unkSet.has(a.unk[k])) shared.push(a.unk[k]);
          else onlyA.push(a.unk[k]);
        }
        if (shared.length === 0) continue;

        for (let k = 0; k < b.unk.length; k++) {
          if (!a.unkSet.has(b.unk[k])) onlyB.push(b.unk[k]);
        }

        // Helper to build deduction for pair (small -> big) where big.rem - small.rem === |onlyBig|
        const checkPair = (small, big, onlySmall, onlyBig) => {
          // Contradiction check: proper subset with impossible mine count
          if (onlySmall.length === 0 && big.rem < small.rem) {
            return {
              kind: 'warn',
              sources: [small.idx, big.idx],
              safeTargets: [],
              mineTargets: [],
              related: shared,
              buildText: (lang) => lang === 'ja'
                ? `矛盾を検知：${coordStr(small.idx, cols)} と ${coordStr(big.idx, cols)} の周囲の旗配置に矛盾があります。旗を見直してください。`
                : `Contradiction between ${coordStr(small.idx, cols)} and ${coordStr(big.idx, cols)}: nearby flags are inconsistent. Please re-check flags.`
            };
          }

          // Case A: Proper subset, equal remaining mines -> onlyBig are all SAFE
          if (onlySmall.length === 0 && onlyBig.length > 0 && big.rem === small.rem) {
            return {
              kind: 'safe',
              sources: [small.idx, big.idx],
              safeTargets: onlyBig.slice(),
              mineTargets: [],
              related: shared,
              buildText: (lang) => {
                const pS = coordStr(small.idx, cols);
                const pB = coordStr(big.idx, cols);
                if (lang === 'ja') {
                  return `【包含ルール】${pS}（残地雷${small.rem}）の未開放マスはすべて ${pB}（残地雷${big.rem}）の周囲に含まれます。共有領域で地雷数が満たされるため、${pB} 側の残り${onlyBig.length}マスは安全確定です。`;
                }
                return `[Subset Rule] All unrevealed neighbors of ${pS} (${small.rem} mine(s) left) lie inside ${pB} (${big.rem} mine(s) left). Since the shared cells account for all mines, the extra ${onlyBig.length} cell(s) around ${pB} are guaranteed safe.`;
              }
            };
          }

          // Case B: Proper subset, diff === |onlyBig| -> onlyBig are all MINES
          if (onlySmall.length === 0 && onlyBig.length > 0 && big.rem - small.rem === onlyBig.length) {
            return {
              kind: 'mine',
              sources: [small.idx, big.idx],
              safeTargets: [],
              mineTargets: onlyBig.slice(),
              related: shared,
              buildText: (lang) => {
                const pS = coordStr(small.idx, cols);
                const pB = coordStr(big.idx, cols);
                if (lang === 'ja') {
                  return `【包含ルール】${pS} と ${pB} の共有マスには最大${small.rem}個しか地雷が入らないため、${pB} 側の残り${onlyBig.length}マスはすべて地雷確定です。`;
                }
                return `[Subset Rule] The shared cells between ${pS} and ${pB} can hold at most ${small.rem} mine(s), so all ${onlyBig.length} exclusive neighbor(s) of ${pB} must be mines.`;
              }
            };
          }

          // Case C: General coupled overlap (e.g. 1-2-1 / 1-2 edge pattern):
          // big.rem - small.rem === |onlyBig| with both onlySmall & onlyBig non-empty
          if (onlySmall.length > 0 && onlyBig.length > 0 && big.rem - small.rem === onlyBig.length) {
            return {
              kind: 'mixed',
              sources: [small.idx, big.idx],
              safeTargets: onlySmall.slice(),
              mineTargets: onlyBig.slice(),
              related: shared,
              buildText: (lang) => {
                const pS = coordStr(small.idx, cols);
                const pB = coordStr(big.idx, cols);
                if (lang === 'ja') {
                  return `【連動ペア推論】${pB}（残地雷${big.rem}）と ${pS}（残地雷${small.rem}）の差が${big.rem - small.rem}個で ${pB} 固有マス数と一致するため、${pB} 側${onlyBig.length}マスは地雷確定、${pS} 側${onlySmall.length}マスは安全確定です。`;
                }
                return `[Coupled Pair] The mine difference between ${pB} (${big.rem} left) and ${pS} (${small.rem} left) equals ${onlyBig.length}, so ${onlyBig.length} exclusive cell(s) of ${pB} are mines and ${onlySmall.length} exclusive cell(s) of ${pS} are safe.`;
              }
            };
          }

          return null;
        };

        const res1 = checkPair(a, b, onlyA, onlyB);
        if (res1) return res1;
        const res2 = checkPair(b, a, onlyB, onlyA);
        if (res2) return res2;
      }
    }

    // 3. Global Remaining Mine-Count Rule
    const unrevealedAll = [];
    for (let i = 0; i < total; i++) {
      if (!revealed[i] && !flagged[i]) unrevealedAll.push(i);
    }
    const remGlobal = totalMines - flaggedCount;

    if (remGlobal < 0) {
      return {
        kind: 'warn',
        sources: [],
        safeTargets: [],
        mineTargets: [],
        related: [],
        buildText: (lang) => lang === 'ja'
          ? `矛盾を検知：総地雷数（${totalMines}）より多くの旗（${flaggedCount}）が立っています。不要な旗を外してください。`
          : `Contradiction: You placed ${flaggedCount} flags, exceeding the total mine count (${totalMines}). Please remove extra flags.`
      };
    }

    if (remGlobal === 0 && unrevealedAll.length > 0) {
      return {
        kind: 'safe',
        sources: [],
        safeTargets: unrevealedAll,
        mineTargets: [],
        related: [],
        buildText: (lang) => lang === 'ja'
          ? `【残地雷カウント】すべての地雷（${totalMines}個）に旗が立っているため、残りの未開放${unrevealedAll.length}マスはすべて安全確定です！`
          : `[Mine Count Rule] All ${totalMines} mines are flagged, so the remaining ${unrevealedAll.length} unrevealed cell(s) are guaranteed safe!`
      };
    }

    if (remGlobal === unrevealedAll.length && unrevealedAll.length > 0) {
      return {
        kind: 'mine',
        sources: [],
        safeTargets: [],
        mineTargets: unrevealedAll,
        related: [],
        buildText: (lang) => lang === 'ja'
          ? `【残地雷カウント】残りの未開放マス（${unrevealedAll.length}個）が残地雷数と一致するため、すべて地雷確定です。`
          : `[Mine Count Rule] The ${unrevealedAll.length} remaining unrevealed cell(s) equal the remaining mine count, so all of them are mines.`
      };
    }

    // 4. Honest Probabilistic Fallback (No 100% deterministic deduction found)
    const globalRisk = unrevealedAll.length > 0 ? remGlobal / unrevealedAll.length : 0.5;
    let bestCell = unrevealedAll[0];
    let bestRisk = 1.1;
    let bestSources = [];

    for (let k = 0; k < unrevealedAll.length; k++) {
      const cellIdx = unrevealedAll[k];
      const nbs = neighborTable[cellIdx];
      let sumRisk = 0;
      let maxRisk = 0;
      let count = 0;
      const adjNums = [];

      for (let i = 0; i < nbs.length; i++) {
        const nb = nbs[i];
        if (!revealed[nb] || nums[nb] === 0) continue;
        const nbNbs = neighborTable[nb];
        let fl = 0;
        let unk = 0;
        for (let m = 0; m < nbNbs.length; m++) {
          if (flagged[nbNbs[m]]) fl++;
          else if (!revealed[nbNbs[m]]) unk++;
        }
        if (unk > 0) {
          const r = Math.max(0, Math.min(1, (nums[nb] - fl) / unk));
          sumRisk += r;
          if (r > maxRisk) maxRisk = r;
          count++;
          adjNums.push(nb);
        }
      }

      // Blend local frontier constraints with global density for interior cells
      const estRisk = count > 0
        ? (sumRisk / count) * 0.65 + maxRisk * 0.35
        : globalRisk;

      if (estRisk < bestRisk) {
        bestRisk = estRisk;
        bestCell = cellIdx;
        bestSources = adjNums;
      }
    }

    const pct = Math.max(1, Math.min(99, Math.round(bestRisk * 100)));
    return {
      kind: 'prob',
      sources: bestSources,
      safeTargets: [],
      mineTargets: [],
      related: bestCell !== undefined ? [bestCell] : [],
      probTarget: bestCell,
      buildText: (lang) => {
        const pos = coordStr(bestCell, cols);
        return lang === 'ja'
          ? `現在の盤面からは論理的に100%確定できる手がありません。最もリスクが低いと推定される候補マス ${pos}（推定地雷率 約${pct}%）を参考表示します。`
          : `No 100% deterministic move is available right now. Highlighting the lowest-risk candidate ${pos} (est. mine risk ~${pct}%) for reference.`;
      }
    };
  }

  /* ========================================================================
     6. Main Minesweeper Application Controller
     ======================================================================== */

  class LogicMinesweeperApp {
    constructor() {
      this.sound = new SoundEngine();

      // Required DOM references (contract-verified IDs)
      this.boardContainer = document.getElementById('board-container');
      this.boardGrid = document.getElementById('board-grid');
      this.navSvgOverlay = document.getElementById('nav-svg-overlay');
      this.mineCounterEl = document.getElementById('mine-counter');
      this.timerDisplayEl = document.getElementById('timer-display');
      this.difficultySelect = document.getElementById('difficulty-select');
      this.langToggleBtn = document.getElementById('lang-toggle-btn');
      this.soundToggleBtn = document.getElementById('sound-toggle-btn');
      this.resetBtn = document.getElementById('reset-btn');
      this.modeDigBtn = document.getElementById('mode-dig-btn');
      this.modeFlagBtn = document.getElementById('mode-flag-btn');
      this.qmarkToggleBtn = document.getElementById('qmark-toggle-btn');
      this.aiNavBtn = document.getElementById('ai-nav-btn');
      this.aiNavPanel = document.getElementById('ai-nav-panel');
      this.aiNavBadge = document.getElementById('ai-nav-badge');
      this.boardQualityBadge = document.getElementById('board-quality-badge');
      this.aiNavText = document.getElementById('ai-nav-text');
      this.aiApplyBtn = document.getElementById('ai-apply-btn');
      this.gameoverModal = document.getElementById('gameover-modal');
      this.modalEmoji = document.getElementById('modal-emoji');
      this.modalTitle = document.getElementById('modal-title');
      this.modalDesc = document.getElementById('modal-desc');
      this.modalDiff = document.getElementById('modal-diff');
      this.modalTime = document.getElementById('modal-time');
      this.modalNavCount = document.getElementById('modal-nav-count');
      this.modalReplayBtn = document.getElementById('modal-replay-btn');
      this.modalCloseBtn = document.getElementById('modal-close-btn');

      // Settings & Runtime State
      this.lang = this.detectInitialLanguage();
      this.difficulty = 'beginner';
      this.inputMode = 'dig'; // 'dig' | 'flag'
      this.useQuestionMark = true;
      this.aiNavActive = false;
      this.currentDeduction = null;
      this.navUsedCount = 0;
      this.lastOutcome = null; // 'win' | 'lose' | null
      this.boardQuality = null;

      // Board state
      this.rows = 9;
      this.cols = 9;
      this.totalMines = 10;
      this.neighborTable = [];
      this.mines = new Uint8Array(0);
      this.nums = new Uint8Array(0);
      this.revealed = new Uint8Array(0);
      this.flagged = new Uint8Array(0);
      this.questioned = new Uint8Array(0);
      this.cellEls = [];
      this.initialized = false;
      this.gameOver = false;
      this.elapsedSec = 0;
      this.timerId = null;

      // Long-press touch tracking
      this.longPressTimer = null;
      this.longPressTriggered = false;

      if (mnsStore) {
        const savedDiff = mnsStore.getEnum(
          'difficulty',
          ['beginner', 'intermediate', 'expert'],
          this.difficulty
        );
        this.difficulty = savedDiff;
        this.difficultySelect.value = savedDiff;
      }
      if (this.soundToggleBtn) {
        this.soundToggleBtn.textContent = this.sound.enabled ? '🔊' : '🔇';
        this.soundToggleBtn.setAttribute('aria-pressed', this.sound.enabled ? 'true' : 'false');
      }

      this.applyLanguage(this.lang, false);
      this.bindEvents();
      if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
        window.PAudioUI.bindPortalBackLinks('minesweeper');
      }
      if (window.I18N && typeof window.I18N.onChange === 'function') {
        window.I18N.onChange((newLang) => {
          if (newLang && newLang !== this.lang) {
            this.applyLanguage(newLang, false);
          }
        }, false);
      }
      initAnalytics(this.lang);
      trackAnalytics('app_loaded', { language: this.lang, difficulty: this.difficulty });
      this.startNewGame();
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
      const table = I18N_DICT[this.lang] || I18N_DICT.ja;
      let text = table[key] !== undefined ? table[key] : key;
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
        if (key === 'ai_nav_btn') {
          el.textContent = this.aiNavActive ? this.t('ai_nav_btn_on') : this.t('ai_nav_btn');
        } else {
          el.textContent = this.t(key);
        }
      });

      this.langToggleBtn.textContent = this.t('lang_btn');
      this.updateQualityBadge();
      this.refreshAiNavPanelText();

      if (this.lastOutcome && !this.gameoverModal.classList.contains('hidden')) {
        this.populateModal(this.lastOutcome);
      }
    }

    /* ----------------------------------------------------------------------
       Event Bindings
       ---------------------------------------------------------------------- */

    bindEvents() {
      const bindBtn =
        window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
          ? window.PAudioUI.bindAction
          : (el, fn) => el && el.addEventListener('click', fn);

      this.difficultySelect.addEventListener('change', () => {
        this.sound.unlock();
        this.difficulty = this.difficultySelect.value;
        if (mnsStore) mnsStore.setString('difficulty', this.difficulty);
        this.startNewGame();
      });

      bindBtn(
        this.langToggleBtn,
        () => {
          this.applyLanguage(this.lang === 'ja' ? 'en' : 'ja', true);
        },
        { cooldownMs: 180 }
      );

      bindBtn(
        this.soundToggleBtn,
        () => {
          this.sound.enabled = !this.sound.enabled;
          this.soundToggleBtn.textContent = this.sound.enabled ? '🔊' : '🔇';
          this.soundToggleBtn.setAttribute('aria-pressed', this.sound.enabled ? 'true' : 'false');
          if (this.sound.enabled) {
            this.sound.unlock();
            this.sound.playFlag(false);
          }
        },
        { cooldownMs: 180 }
      );

      bindBtn(this.resetBtn, () => {
        this.sound.unlock();
        this.startNewGame();
      });

      this.modeDigBtn.addEventListener('click', () => this.setInputMode('dig'));
      this.modeFlagBtn.addEventListener('click', () => this.setInputMode('flag'));

      this.qmarkToggleBtn.addEventListener('click', () => {
        this.useQuestionMark = !this.useQuestionMark;
        this.qmarkToggleBtn.setAttribute('aria-pressed', this.useQuestionMark ? 'true' : 'false');
      });

      this.aiNavBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.toggleAiNav();
      });

      this.aiApplyBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.applyCurrentDeduction();
      });

      bindBtn(this.modalReplayBtn, () => {
        this.sound.unlock();
        this.gameoverModal.classList.add('hidden');
        this.startNewGame();
      });

      this.modalCloseBtn.addEventListener('click', () => {
        this.gameoverModal.classList.add('hidden');
      });

      // Delegated Board Grid Events
      this.boardGrid.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const cell = e.target.closest('.cell');
        if (!cell) return;
        this.sound.unlock();
        this.handleFlagToggle(Number(cell.dataset.row), Number(cell.dataset.col));
      });

      this.boardGrid.addEventListener('auxclick', (e) => {
        if (e.button !== 1) return;
        const cell = e.target.closest('.cell');
        if (!cell) return;
        e.preventDefault();
        this.sound.unlock();
        this.handleChord(Number(cell.dataset.row), Number(cell.dataset.col));
      });

      this.boardGrid.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        const cell = e.target.closest('.cell');
        if (!cell) return;
        const r = Number(cell.dataset.row);
        const c = Number(cell.dataset.col);
        const idx = r * this.cols + c;
        if (this.revealed[idx]) return;

        this.longPressTriggered = false;
        clearTimeout(this.longPressTimer);
        this.longPressTimer = setTimeout(() => {
          this.longPressTriggered = true;
          this.sound.unlock();
          if (navigator.vibrate) {
            try { navigator.vibrate(18); } catch (err) {}
          }
          this.handleFlagToggle(r, c);
        }, 380);
      });

      const cancelLongPress = () => {
        clearTimeout(this.longPressTimer);
      };
      this.boardGrid.addEventListener('pointerup', cancelLongPress);
      this.boardGrid.addEventListener('pointermove', cancelLongPress);
      this.boardGrid.addEventListener('pointercancel', cancelLongPress);

      this.boardGrid.addEventListener('click', (e) => {
        if (this.longPressTriggered) {
          this.longPressTriggered = false;
          return;
        }
        const cell = e.target.closest('.cell');
        if (!cell) return;
        this.sound.unlock();
        this.handlePrimaryCellAction(Number(cell.dataset.row), Number(cell.dataset.col));
      });

      // Keep SVG guide lines and responsive cell sizing synced on resize
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          this.updateDynamicCellSize();
          if (this.aiNavActive && this.currentDeduction) {
            this.renderNavSvgLines(this.currentDeduction);
          }
        }, 70);
      });
    }

    setInputMode(mode) {
      this.inputMode = mode === 'flag' ? 'flag' : 'dig';
      this.modeDigBtn.classList.toggle('active', this.inputMode === 'dig');
      this.modeFlagBtn.classList.toggle('active', this.inputMode === 'flag');
    }

    /* ----------------------------------------------------------------------
       Game Initialization & Responsive Cell Sizing
       ---------------------------------------------------------------------- */

    getEffectiveDimensions() {
      const cfg = DIFFICULTIES[this.difficulty] || DIFFICULTIES.beginner;
      // On narrow mobile portrait screens, rotate Expert (16x30 -> 30x16) so 16 cols fit comfortably
      if (this.difficulty === 'expert' && window.innerWidth <= 680) {
        return { rows: cfg.cols, cols: cfg.rows, mines: cfg.mines, cfg };
      }
      return { rows: cfg.rows, cols: cfg.cols, mines: cfg.mines, cfg };
    }

    updateDynamicCellSize() {
      const gap = 2;
      const availW = Math.max(260, Math.min(window.innerWidth - 36, 1120));
      const maxSize = this.difficulty === 'beginner' ? 44 : this.difficulty === 'intermediate' ? 35 : 32;
      const minSize = this.difficulty === 'beginner' ? 30 : 21;
      const ideal = Math.floor((availW - (this.cols - 1) * gap - 22) / this.cols);
      const cellSize = Math.max(minSize, Math.min(maxSize, ideal));

      this.boardContainer.style.setProperty('--cols', String(this.cols));
      this.boardContainer.style.setProperty('--rows', String(this.rows));
      this.boardContainer.style.setProperty('--cell-size', `${cellSize}px`);
    }

    startNewGame() {
      this.stopTimer();
      const dim = this.getEffectiveDimensions();
      this.rows = dim.rows;
      this.cols = dim.cols;
      this.totalMines = dim.mines;
      this.diffConfig = dim.cfg;

      const total = this.rows * this.cols;
      this.neighborTable = buildNeighborTable(this.rows, this.cols);
      this.mines = new Uint8Array(total);
      this.nums = new Uint8Array(total);
      this.revealed = new Uint8Array(total);
      this.flagged = new Uint8Array(total);
      this.questioned = new Uint8Array(total);

      this.initialized = false;
      this.gameOver = false;
      this.elapsedSec = 0;
      this.navUsedCount = 0;
      this.lastOutcome = null;
      this.boardQuality = null;

      this.boardContainer.dataset.difficulty = this.difficulty;
      this.updateDynamicCellSize();
      this.resetBtn.textContent = '🙂';
      this.gameoverModal.classList.add('hidden');
      this.clearAiNavVisuals();
      this.aiNavActive = false;
      this.aiNavBtn.classList.remove('active');
      this.aiNavBtn.setAttribute('aria-pressed', 'false');
      this.updateAiNavButtonLabel();
      this.updateQualityBadge();
      this.setAiPanelIdle();

      this.renderFreshGrid();
      this.updateMineCounter();
      this.updateTimerDisplay();
    }

    renderFreshGrid() {
      const frag = document.createDocumentFragment();
      this.cellEls = new Array(this.rows * this.cols);

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const idx = r * this.cols + c;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cell';
          btn.dataset.row = String(r);
          btn.dataset.col = String(c);
          btn.setAttribute('role', 'gridcell');
          btn.setAttribute('aria-label', `${r + 1}-${c + 1}`);
          frag.appendChild(btn);
          this.cellEls[idx] = btn;
        }
      }

      this.boardGrid.innerHTML = '';
      this.boardGrid.appendChild(frag);
    }

    /* ----------------------------------------------------------------------
       Timers & Counters
       ---------------------------------------------------------------------- */

    startTimer() {
      this.stopTimer();
      this.timerId = setInterval(() => {
        if (!this.gameOver && this.elapsedSec < 999) {
          this.elapsedSec++;
          this.updateTimerDisplay();
        }
      }, 1000);
    }

    stopTimer() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }

    updateTimerDisplay() {
      this.timerDisplayEl.textContent = String(this.elapsedSec).padStart(3, '0');
    }

    updateMineCounter() {
      let flags = 0;
      for (let i = 0; i < this.flagged.length; i++) {
        if (this.flagged[i]) flags++;
      }
      const rem = this.totalMines - flags;
      const sign = rem < 0 ? '-' : '';
      this.mineCounterEl.textContent = sign + String(Math.abs(rem)).padStart(3, '0');
    }

    updateQualityBadge() {
      if (!this.boardQuality) {
        this.boardQualityBadge.classList.add('hidden');
        return;
      }
      this.boardQualityBadge.classList.remove('hidden');
      if (this.boardQuality.solved) {
        this.boardQualityBadge.textContent = this.t('quality_full');
      } else {
        const pct = Math.max(50, Math.round(this.boardQuality.ratio * 100));
        this.boardQualityBadge.textContent = this.t('quality_opt', { pct });
      }
    }

    /* ----------------------------------------------------------------------
       Core Gameplay Actions: Open, Flag, Chord
       ---------------------------------------------------------------------- */

    handlePrimaryCellAction(r, c) {
      if (this.gameOver) return;
      const idx = r * this.cols + c;

      // Tapping an already revealed number triggers Chording!
      if (this.revealed[idx]) {
        if (this.nums[idx] > 0) {
          this.handleChord(r, c);
        }
        return;
      }

      // When AI Nav highlights this cell as a guaranteed mine, tapping it directly safely flags it!
      if (this.aiNavActive && this.currentDeduction && this.currentDeduction.mineTargets.includes(idx)) {
        if (!this.flagged[idx]) {
          this.setFlagState(idx, true);
          this.afterBoardMutation();
          return;
        }
      }

      if (this.inputMode === 'flag') {
        this.handleFlagToggle(r, c);
      } else {
        this.openAt(r, c);
      }
    }

    handleFlagToggle(r, c) {
      if (this.gameOver) return;
      const idx = r * this.cols + c;
      if (this.revealed[idx]) return;

      if (!this.flagged[idx] && !this.questioned[idx]) {
        this.flagged[idx] = 1;
        this.questioned[idx] = 0;
        this.sound.playFlag(false);
      } else if (this.flagged[idx]) {
        this.flagged[idx] = 0;
        if (this.useQuestionMark) {
          this.questioned[idx] = 1;
        }
        this.sound.playFlag(true);
      } else {
        this.questioned[idx] = 0;
        this.sound.playFlag(true);
      }

      this.syncCellDOM(idx);
      this.updateMineCounter();
      this.afterBoardMutation();
    }

    setFlagState(idx, shouldFlag) {
      if (this.revealed[idx]) return;
      this.flagged[idx] = shouldFlag ? 1 : 0;
      this.questioned[idx] = 0;
      this.sound.playFlag(!shouldFlag);
      this.syncCellDOM(idx);
      this.updateMineCounter();
    }

    handleChord(r, c) {
      if (this.gameOver || !this.initialized) return;
      const idx = r * this.cols + c;
      if (!this.revealed[idx] || this.nums[idx] === 0) return;

      const nbs = this.neighborTable[idx];
      let flagCount = 0;
      const unrevealedNbs = [];

      for (let i = 0; i < nbs.length; i++) {
        const nb = nbs[i];
        if (this.flagged[nb]) flagCount++;
        else if (!this.revealed[nb]) unrevealedNbs.push(nb);
      }

      if (unrevealedNbs.length === 0) return;

      if (flagCount !== this.nums[idx]) {
        // Brief tactile preview of remaining unrevealed neighbors
        unrevealedNbs.forEach((nb) => {
          const el = this.cellEls[nb];
          el.classList.add('chord-preview');
          setTimeout(() => el.classList.remove('chord-preview'), 180);
        });
        return;
      }

      let openedTotal = 0;
      let hitMineIdx = -1;
      for (let i = 0; i < unrevealedNbs.length; i++) {
        const nb = unrevealedNbs[i];
        if (this.mines[nb]) {
          hitMineIdx = nb;
          break;
        }
        openedTotal += this.floodReveal(nb);
      }

      if (hitMineIdx !== -1) {
        this.triggerLoss(hitMineIdx);
        return;
      }

      if (openedTotal > 0) {
        this.sound.playOpen(openedTotal);
        this.afterBoardMutation();
      }
    }

    openAt(r, c) {
      if (this.gameOver) return;
      const idx = r * this.cols + c;
      if (this.revealed[idx] || this.flagged[idx]) return;

      // First click: generate logic-solvable board with guaranteed safe 3x3 opening
      if (!this.initialized) {
        const gen = generateLogicBoard(
          this.rows,
          this.cols,
          this.totalMines,
          idx,
          this.neighborTable,
          this.diffConfig
        );
        this.mines = gen.mines;
        this.nums = gen.nums;
        this.boardQuality = { solved: gen.solved, ratio: gen.ratio };
        this.initialized = true;
        this.updateQualityBadge();
        this.startTimer();
        trackAnalytics('game_start', {
          difficulty: this.difficulty,
          logic_verified: gen.solved,
          language: this.lang
        });
      }

      if (this.mines[idx]) {
        this.triggerLoss(idx);
        return;
      }

      const opened = this.floodReveal(idx);
      if (opened > 0) {
        this.sound.playOpen(opened);
        this.afterBoardMutation();
      }
    }

    floodReveal(startIdx) {
      const queue = [startIdx];
      let count = 0;

      while (queue.length > 0) {
        const idx = queue.pop();
        if (this.revealed[idx] || this.flagged[idx] || this.mines[idx]) continue;

        this.revealed[idx] = 1;
        this.questioned[idx] = 0;
        count++;
        this.syncCellDOM(idx);

        if (this.nums[idx] === 0) {
          const nbs = this.neighborTable[idx];
          for (let i = 0; i < nbs.length; i++) {
            const nb = nbs[i];
            if (!this.revealed[nb] && !this.flagged[nb]) {
              queue.push(nb);
            }
          }
        }
      }

      return count;
    }

    syncCellDOM(idx) {
      const el = this.cellEls[idx];
      if (!el) return;

      el.classList.remove('revealed', 'flagged', 'questioned', 'mine-revealed', 'exploded', 'wrong-flag');
      el.removeAttribute('data-num');
      el.textContent = '';

      if (this.revealed[idx]) {
        el.classList.add('revealed');
        const val = this.nums[idx];
        if (val > 0) {
          el.dataset.num = String(val);
          el.textContent = String(val);
        }
      } else if (this.flagged[idx]) {
        el.classList.add('flagged');
        el.textContent = '🚩';
      } else if (this.questioned[idx]) {
        el.classList.add('questioned');
        el.textContent = '?';
      }
    }

    afterBoardMutation() {
      if (this.checkVictory()) return;

      if (this.aiNavActive) {
        this.runAiNavigation(false);
      } else {
        this.clearAiNavVisuals();
      }
    }

    checkVictory() {
      if (!this.initialized || this.gameOver) return false;
      const safeGoal = this.rows * this.cols - this.totalMines;
      let rev = 0;
      for (let i = 0; i < this.revealed.length; i++) {
        if (this.revealed[i]) rev++;
      }
      if (rev < safeGoal) return false;

      this.gameOver = true;
      this.lastOutcome = 'win';
      this.stopTimer();
      this.clearAiNavVisuals();
      this.aiNavActive = false;
      this.aiNavBtn.classList.remove('active');
      this.aiNavBtn.setAttribute('aria-pressed', 'false');
      this.updateAiNavButtonLabel();

      // Auto-flag remaining mines visually on win
      for (let i = 0; i < this.mines.length; i++) {
        if (this.mines[i] && !this.flagged[i]) {
          this.flagged[i] = 1;
          this.questioned[i] = 0;
          this.syncCellDOM(i);
        }
      }
      this.updateMineCounter();
      this.resetBtn.textContent = '😎';
      this.sound.playVictory();

      trackAnalytics('game_clear', {
        difficulty: this.difficulty,
        time_sec: this.elapsedSec,
        ai_nav_used: this.navUsedCount,
        language: this.lang
      });
      if (window.ScoreAPI && this.elapsedSec >= 1) {
        window.ScoreAPI.recordAndNotify({
          gameId: 'mns',
          score: this.elapsedSec,
          order: 'asc',
          meta: {
            difficulty: this.difficulty,
            aiNavUsed: this.navUsedCount
          }
        });
      }

      this.populateModal('win');
      setTimeout(() => {
        if (this.lastOutcome === 'win') {
          this.gameoverModal.classList.remove('hidden');
        }
      }, 360);

      return true;
    }

    triggerLoss(hitIdx) {
      this.gameOver = true;
      this.lastOutcome = 'lose';
      this.stopTimer();
      this.clearAiNavVisuals();
      this.aiNavActive = false;
      this.aiNavBtn.classList.remove('active');
      this.aiNavBtn.setAttribute('aria-pressed', 'false');
      this.updateAiNavButtonLabel();

      for (let i = 0; i < this.mines.length; i++) {
        const el = this.cellEls[i];
        if (i === hitIdx) {
          el.classList.add('revealed', 'exploded');
          el.textContent = '💥';
        } else if (this.mines[i] && !this.flagged[i]) {
          el.classList.add('revealed', 'mine-revealed');
          el.textContent = '💣';
        } else if (!this.mines[i] && this.flagged[i]) {
          el.classList.add('revealed', 'wrong-flag');
          el.textContent = '✕';
        }
      }

      this.resetBtn.textContent = '😵';
      this.sound.playExplosion();

      trackAnalytics('game_over', {
        difficulty: this.difficulty,
        time_sec: this.elapsedSec,
        ai_nav_used: this.navUsedCount,
        language: this.lang
      });

      this.populateModal('lose');
      setTimeout(() => {
        if (this.lastOutcome === 'lose') {
          this.gameoverModal.classList.remove('hidden');
        }
      }, 520);
    }

    populateModal(outcome) {
      const isWin = outcome === 'win';
      this.modalEmoji.textContent = isWin ? '🏆' : '💥';
      this.modalTitle.textContent = isWin ? this.t('modal_win_title') : this.t('modal_lose_title');
      this.modalDesc.textContent = isWin ? this.t('modal_win_desc') : this.t('modal_lose_desc');
      this.modalDiff.textContent = this.t(`diff_name_${this.difficulty}`);
      this.modalTime.textContent = `${this.elapsedSec}s`;
      this.modalNavCount.textContent = String(this.navUsedCount);
    }

    /* ----------------------------------------------------------------------
       AI Logic Navigator: Highlighting, SVG Guide Lines & One-Click Apply
       ---------------------------------------------------------------------- */

    updateAiNavButtonLabel() {
      const span = this.aiNavBtn.querySelector('[data-i18n="ai_nav_btn"]');
      if (span) {
        span.textContent = this.aiNavActive ? this.t('ai_nav_btn_on') : this.t('ai_nav_btn');
      }
    }

    toggleAiNav() {
      if (this.gameOver) return;
      this.aiNavActive = !this.aiNavActive;
      this.aiNavBtn.classList.toggle('active', this.aiNavActive);
      this.aiNavBtn.setAttribute('aria-pressed', this.aiNavActive ? 'true' : 'false');
      this.updateAiNavButtonLabel();

      if (this.aiNavActive) {
        this.navUsedCount++;
        trackAnalytics('ai_nav_used', {
          difficulty: this.difficulty,
          count: this.navUsedCount,
          language: this.lang
        });
        this.runAiNavigation(true);
      } else {
        this.clearAiNavVisuals();
        this.setAiPanelIdle();
      }
    }

    setAiPanelIdle() {
      this.currentDeduction = null;
      this.aiNavPanel.classList.remove('state-safe', 'state-mine', 'state-prob', 'state-warn');
      this.aiNavBadge.textContent = this.t('ai_badge_ready');
      this.aiNavText.textContent = this.t('ai_intro');
      this.aiApplyBtn.classList.add('hidden');
    }

    clearAiNavVisuals() {
      for (let i = 0; i < this.cellEls.length; i++) {
        this.cellEls[i].classList.remove('nav-source', 'nav-safe', 'nav-mine', 'nav-related');
      }
      this.navSvgOverlay.innerHTML = '';
    }

    runAiNavigation(playAudio = true) {
      if (this.gameOver) return;
      this.clearAiNavVisuals();

      const deduction = analyzePlayerBoard({
        rows: this.rows,
        cols: this.cols,
        totalMines: this.totalMines,
        revealed: this.revealed,
        flagged: this.flagged,
        nums: this.nums,
        neighborTable: this.neighborTable
      });

      this.currentDeduction = deduction;

      // Apply highlight classes to cells
      deduction.sources.forEach((idx) => this.cellEls[idx].classList.add('nav-source'));
      deduction.related.forEach((idx) => this.cellEls[idx].classList.add('nav-related'));
      deduction.safeTargets.forEach((idx) => this.cellEls[idx].classList.add('nav-safe'));
      deduction.mineTargets.forEach((idx) => this.cellEls[idx].classList.add('nav-mine'));

      this.renderNavSvgLines(deduction);
      this.refreshAiNavPanelText();

      if (playAudio && deduction.kind !== 'first_move') {
        this.sound.playNav(deduction.kind);
      }
    }

    refreshAiNavPanelText() {
      const d = this.currentDeduction;
      if (!d) {
        this.setAiPanelIdle();
        return;
      }

      this.aiNavPanel.classList.remove('state-safe', 'state-mine', 'state-prob', 'state-warn');
      this.aiApplyBtn.classList.remove('is-mine');

      if (d.kind === 'first_move') {
        this.aiNavBadge.textContent = this.t('ai_badge_ready');
        this.aiApplyBtn.classList.add('hidden');
      } else if (d.kind === 'safe') {
        this.aiNavPanel.classList.add('state-safe');
        this.aiNavBadge.textContent = this.t('ai_badge_safe');
        this.aiApplyBtn.textContent = this.t('ai_apply_safe');
        this.aiApplyBtn.classList.remove('hidden');
      } else if (d.kind === 'mine') {
        this.aiNavPanel.classList.add('state-mine');
        this.aiNavBadge.textContent = this.t('ai_badge_mine');
        this.aiApplyBtn.textContent = this.t('ai_apply_mine');
        this.aiApplyBtn.classList.add('is-mine');
        this.aiApplyBtn.classList.remove('hidden');
      } else if (d.kind === 'mixed') {
        this.aiNavPanel.classList.add('state-safe');
        this.aiNavBadge.textContent = this.t('ai_badge_mixed');
        this.aiApplyBtn.textContent = this.t('ai_apply_mixed');
        this.aiApplyBtn.classList.remove('hidden');
      } else if (d.kind === 'prob') {
        this.aiNavPanel.classList.add('state-prob');
        this.aiNavBadge.textContent = this.t('ai_badge_prob');
        this.aiApplyBtn.textContent = this.t('ai_apply_prob');
        this.aiApplyBtn.classList.remove('hidden');
      } else if (d.kind === 'warn') {
        this.aiNavPanel.classList.add('state-warn');
        this.aiNavBadge.textContent = this.t('ai_badge_warn');
        this.aiApplyBtn.classList.add('hidden');
      }

      this.aiNavText.textContent = d.buildText(this.lang);
    }

    renderNavSvgLines(deduction) {
      const svg = this.navSvgOverlay;
      svg.innerHTML = '';
      if (!deduction || deduction.sources.length === 0) return;

      const targets = [];
      deduction.safeTargets.forEach((idx) => targets.push({ idx, cls: 'safe' }));
      deduction.mineTargets.forEach((idx) => targets.push({ idx, cls: 'mine' }));
      if (targets.length === 0 && deduction.probTarget !== undefined) {
        targets.push({ idx: deduction.probTarget, cls: 'related' });
      }
      if (targets.length === 0) return;

      const gridOffsetLeft = this.boardGrid.offsetLeft;
      const gridOffsetTop = this.boardGrid.offsetTop;

      const getCenter = (idx) => {
        const el = this.cellEls[idx];
        return {
          x: gridOffsetLeft + el.offsetLeft + el.offsetWidth * 0.5,
          y: gridOffsetTop + el.offsetTop + el.offsetHeight * 0.5
        };
      };

      const ns = 'http://www.w3.org/2000/svg';
      const frag = document.createDocumentFragment();

      // Limit lines cleanly when many targets exist (e.g. global rule)
      const cappedTargets = targets.slice(0, 10);

      for (const sIdx of deduction.sources) {
        const sPt = getCenter(sIdx);
        for (const t of cappedTargets) {
          const tPt = getCenter(t.idx);
          const mx = (sPt.x + tPt.x) * 0.5;
          const my = (sPt.y + tPt.y) * 0.5;
          const dx = tPt.x - sPt.x;
          const dy = tPt.y - sPt.y;
          // Subtle perpendicular curve offset for clarity
          const curve = Math.min(14, Math.hypot(dx, dy) * 0.16);
          const len = Math.max(1, Math.hypot(dx, dy));
          const cx = mx - (dy / len) * curve;
          const cy = my + (dx / len) * curve;

          const path = document.createElementNS(ns, 'path');
          path.setAttribute('d', `M ${sPt.x.toFixed(1)} ${sPt.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${tPt.x.toFixed(1)} ${tPt.y.toFixed(1)}`);
          path.setAttribute('class', `nav-line line-${t.cls}`);
          frag.appendChild(path);
        }

        const sDot = document.createElementNS(ns, 'circle');
        sDot.setAttribute('cx', sPt.x.toFixed(1));
        sDot.setAttribute('cy', sPt.y.toFixed(1));
        sDot.setAttribute('r', '4');
        sDot.setAttribute('class', 'nav-dot-source');
        frag.appendChild(sDot);
      }

      for (const t of cappedTargets) {
        const tPt = getCenter(t.idx);
        const tDot = document.createElementNS(ns, 'circle');
        tDot.setAttribute('cx', tPt.x.toFixed(1));
        tDot.setAttribute('cy', tPt.y.toFixed(1));
        tDot.setAttribute('r', '4.2');
        tDot.setAttribute('class', `nav-dot-target dot-${t.cls}`);
        frag.appendChild(tDot);
      }

      svg.appendChild(frag);
    }

    applyCurrentDeduction() {
      const d = this.currentDeduction;
      if (!d || this.gameOver) return;

      if (d.kind === 'mine') {
        d.mineTargets.forEach((idx) => {
          if (!this.flagged[idx]) this.setFlagState(idx, true);
        });
        this.afterBoardMutation();
        return;
      }

      if (d.kind === 'safe') {
        let opened = 0;
        for (const idx of d.safeTargets) {
          if (this.mines[idx]) {
            this.triggerLoss(idx);
            return;
          }
          opened += this.floodReveal(idx);
        }
        if (opened > 0) this.sound.playOpen(opened);
        this.afterBoardMutation();
        return;
      }

      if (d.kind === 'mixed') {
        d.mineTargets.forEach((idx) => {
          if (!this.flagged[idx]) this.setFlagState(idx, true);
        });
        let opened = 0;
        for (const idx of d.safeTargets) {
          if (this.mines[idx]) {
            this.triggerLoss(idx);
            return;
          }
          opened += this.floodReveal(idx);
        }
        if (opened > 0) this.sound.playOpen(opened);
        this.afterBoardMutation();
        return;
      }

      if (d.kind === 'prob' && d.probTarget !== undefined) {
        const r = Math.floor(d.probTarget / this.cols);
        const c = d.probTarget % this.cols;
        this.openAt(r, c);
      }
    }
  }

  /* ========================================================================
     7. Bootstrap
     ======================================================================== */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      new LogicMinesweeperApp();
    });
  } else {
    new LogicMinesweeperApp();
  }
})();
