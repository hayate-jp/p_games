'use strict';

(() => {
  /* ==========================================================================
     1. Constants, Bilingual Dictionary (JA / EN) & Difficulty Profiles
     ========================================================================== */

  const ALL_DIGITS_MASK = 0x3fe; // Bits 1..9 set (0b11_1111_1110)
  const MAX_UNDO_STEPS = 250;
  const IME_SENTINEL = '\u200b';

  const LEGACY_STORAGE_KEYS = {
    records: 'sudoku_ai_records_v1',
    prefs: 'sudoku_ai_prefs_v1'
  };
  const sudokuStore = window.PStorage
    ? window.PStorage.namespace('sudoku')
    : null;

  const BOX_NAMES = {
    ja: [
      '左上ブロック',
      '上段中央ブロック',
      '右上ブロック',
      '中段左ブロック',
      '中央ブロック',
      '中段右ブロック',
      '左下ブロック',
      '下段中央ブロック',
      '右下ブロック'
    ],
    en: [
      'Top-Left Box',
      'Top-Center Box',
      'Top-Right Box',
      'Middle-Left Box',
      'Center Box',
      'Middle-Right Box',
      'Bottom-Left Box',
      'Bottom-Center Box',
      'Bottom-Right Box'
    ]
  };

  const I18N_DICT = {
    ja: {
      page_title: 'AI解説つき数独（ナンプレ） | ブラウザゲームコレクション',
      meta_desc: '一意解保証の盤面生成と、なぜその数字が入るのかを論理ステップと視覚ハイライトで丁寧に解説するAIステップ解説付き数独（ナンプレ）。',
      back_home: '一覧へ',
      back_home_aria: 'ポータルトップへ戻る',
      app_title: 'AI解説 数独',
      app_subtitle: 'LOGIC STEP SUDOKU',
      difficulty_sr: '難易度選択',
      diff_opt_beginner: '初級（やさしい）',
      diff_opt_intermediate: '中級（標準）',
      diff_opt_advanced: '上級（手ごたえ）',
      diff_opt_master: '達人（高難度）',
      diff_name_beginner: '初級',
      diff_name_intermediate: '中級',
      diff_name_advanced: '上級',
      diff_name_master: '達人',
      new_game_btn: '新しい問題',
      new_game_title: '新しい問題を作成',
      theme_group_aria: 'テーマ切替',
      theme_light_short: '明',
      theme_dark_short: '暗',
      theme_wafu_short: '和',
      theme_light_title: 'ライトテーマ',
      theme_dark_title: 'ダークテーマ',
      theme_wafu_title: '和風テーマ',
      lang_btn_label: 'EN',
      lang_btn_title: 'Switch to English',
      sound_btn_title: 'サウンド ON/OFF',
      stat_time: '経過時間',
      stat_remaining: '残りマス',
      stat_best: '最短記録',
      stat_clears: 'クリア数',
      count_times: '{n}回',
      badge_conflict: '重複あり',
      badge_unique: '一意解保証',
      board_aria: '9×9 数独盤面',
      legend_target: '確定・注目マス',
      legend_eliminator: '制約している数字',
      legend_unit: '関連する行・列・ブロック',
      legend_candidate: '候補メモ注目',
      ai_panel_title: 'AIステップ解説',
      ai_badge_idle: '待機中',
      ai_close_btn: '閉じる',
      ai_intro_text: '詰まったときは「AI解説（次の一手）」を押してください。なぜそのマスに数字が入るのか、消去根拠と盤面ハイライトで論理的に解説します。',
      ai_explain_btn: 'AI解説（次の一手）',
      ai_apply_default: 'この手を反映',
      ai_board_full: 'すべてのマスが埋まっています。',
      tool_undo: '戻す',
      tool_undo_title: '一手戻す (Ctrl+Z)',
      tool_memo: 'メモ',
      tool_memo_title: '候補数字メモモード (Mキー)',
      tool_check: '入力チェック',
      tool_check_title: '現在の入力に誤りがないか確認',
      tool_auto_memo: '候補整理',
      tool_auto_memo_title: '全空きマスに論理的な候補メモを自動記入',
      auto_clean_memo_label: '数字確定時に関連行・列・ブロックの同じメモを自動消去',
      pad_aria: '数字入力パッド',
      pad_erase: '消去',
      pad_erase_aria: 'マスの入力を消去',
      pad_remain: '残{n}',
      pad_done: '完',
      ime_input_aria: '{coord} 数字入力',
      keyboard_hint: 'セルをクリックするとIME（テンキー）で直接入力できます ／ M でメモ切替 ／ Backspace・Delete で消去 ／ 矢印キーで移動',
      cell_aria_given: '{coord} {val} (固定)',
      cell_aria_user: '{coord} {val} (入力済)',
      cell_aria_empty: '{coord} 空きマス',
      cell_aria_memo: '{coord} メモ {memos}',
      check_badge_idle: '入力チェック',
      check_empty_msg: 'まだ数字が入力されていません。空きマスを選んで1〜9を入力してみましょう。',
      check_badge_err: '誤入力 {n}件',
      check_err_msg: '入力チェック結果: {n}か所のマスに誤りがあります（赤枠でハイライトされたマスを確認してください）。',
      check_badge_ok: '異常なし',
      check_ok_msg: '入力チェック結果: 現在入力されている{n}マスに誤りはありません！順調に進んでいます。',
      auto_memo_badge: '候補整理完了',
      auto_memo_msg: 'すべての空きマスに、現在の行・列・3×3ブロックの制約から導かれる候補数字メモを自動記入しました。',
      applied_place_msg: '{coord}に『{digit}』を反映しました。続けて考えるか、もう一度「AI解説」で次のステップを確認できます。',
      applied_clear_msg: '{coord}の誤入力を消去しました。改めて「AI解説」を押すと次の論理ステップを確認できます。',
      applied_all_memos_msg: '空きマスに候補メモを記入しました。ペアや交差に注目して候補を絞り込んでみましょう。',
      applied_pair_msg: 'ペア・交差ルールに基づき、関連マスの候補メモから不要な候補を除外しました。もう一度「AI解説」を押すと次の手を確認できます。',
      clear_badge_panel: '完全制覇',
      clear_panel_msg: 'おめでとうございます！全81マスを矛盾なく論理的に完成させました！',
      modal_new_record: 'NEW BEST RECORD!',
      modal_title: '数独クリア！',
      modal_subtitle: 'すべてのマスを論理的に解き明かしました。',
      modal_stat_diff: '難易度',
      modal_stat_time: 'クリアタイム',
      modal_stat_best: '最短記録',
      modal_stat_count: '通算クリア数',
      modal_stat_ai: 'AI解説利用',
      modal_stat_mistakes: '誤入力検知',
      modal_next_btn: '新しい問題に挑戦',
      modal_close_btn: '盤面を振り返る'
    },
    en: {
      page_title: 'AI Step-Explained Sudoku | Browser Game Collection',
      meta_desc: 'Play unique-solution Sudoku across 4 difficulty tiers with an AI deduction advisor that visually highlights and explains why each number fits.',
      back_home: 'Games',
      back_home_aria: 'Back to Game Portal',
      app_title: 'AI Logic Sudoku',
      app_subtitle: 'LOGIC STEP SUDOKU',
      difficulty_sr: 'Select Difficulty',
      diff_opt_beginner: 'Beginner (Easy)',
      diff_opt_intermediate: 'Intermediate (Normal)',
      diff_opt_advanced: 'Advanced (Hard)',
      diff_opt_master: 'Master (Expert)',
      diff_name_beginner: 'Beginner',
      diff_name_intermediate: 'Intermediate',
      diff_name_advanced: 'Advanced',
      diff_name_master: 'Master',
      new_game_btn: 'New Puzzle',
      new_game_title: 'Generate a new unique-solution puzzle',
      theme_group_aria: 'Switch Theme',
      theme_light_short: 'Light',
      theme_dark_short: 'Dark',
      theme_wafu_short: 'Wafu',
      theme_light_title: 'Light Theme',
      theme_dark_title: 'Dark Theme',
      theme_wafu_title: 'Japanese Washi Theme',
      lang_btn_label: '日本語',
      lang_btn_title: '日本語に切り替え',
      sound_btn_title: 'Toggle Sound ON/OFF',
      stat_time: 'Time',
      stat_remaining: 'Left',
      stat_best: 'Best',
      stat_clears: 'Clears',
      count_times: '{n}',
      badge_conflict: 'Conflict',
      badge_unique: 'Unique Solution',
      board_aria: '9x9 Sudoku Board',
      legend_target: 'Target Cell',
      legend_eliminator: 'Blocking Digits',
      legend_unit: 'Related Row/Col/Box',
      legend_candidate: 'Candidate Focus',
      ai_panel_title: 'AI Step Advisor',
      ai_badge_idle: 'Ready',
      ai_close_btn: 'Close',
      ai_intro_text: 'Stuck on a move? Press "AI Step Guide" to see visual proof highlights and a clear logical explanation of why the next number fits.',
      ai_explain_btn: 'AI Step Guide',
      ai_apply_default: 'Apply Move',
      ai_board_full: 'All cells on the board are filled.',
      tool_undo: 'Undo',
      tool_undo_title: 'Undo last change (Ctrl+Z)',
      tool_memo: 'Notes',
      tool_memo_title: 'Candidate Notes Mode (M key)',
      tool_check: 'Check',
      tool_check_title: 'Check current entries for mistakes',
      tool_auto_memo: 'Auto Notes',
      tool_auto_memo_title: 'Fill logical candidate notes in all empty cells',
      auto_clean_memo_label: 'Auto-remove matching notes in peer row, col & box on placement',
      pad_aria: 'Number Input Pad',
      pad_erase: 'Erase',
      pad_erase_aria: 'Erase selected cell',
      pad_remain: '{n} left',
      pad_done: '✓',
      ime_input_aria: '{coord} Number Input',
      keyboard_hint: 'Click/tap any cell to type via IME or keypad / M to toggle Notes / Backspace or Delete to erase / Arrow keys to move',
      cell_aria_given: '{coord}, {val} (Given)',
      cell_aria_user: '{coord}, {val} (Entered)',
      cell_aria_empty: '{coord}, Empty',
      cell_aria_memo: '{coord}, Notes {memos}',
      check_badge_idle: 'Board Check',
      check_empty_msg: 'No digits entered yet. Select an empty cell and enter 1–9 to get started.',
      check_badge_err: '{n} Mistake(s)',
      check_err_msg: 'Check Result: Found {n} incorrect cell(s) highlighted in red. Review those entries before proceeding.',
      check_badge_ok: 'All Correct',
      check_ok_msg: 'Check Result: All {n} entered digit(s) so far match the solution! Keep going.',
      auto_memo_badge: 'Notes Filled',
      auto_memo_msg: 'Populated all empty cells with logical candidate notes based on current row, column, and 3×3 box constraints.',
      applied_place_msg: 'Placed "{digit}" at {coord}. Continue solving or press "AI Step Guide" for the next deduction.',
      applied_clear_msg: 'Cleared the mistaken entry at {coord}. Press "AI Step Guide" again to see the next logical move.',
      applied_all_memos_msg: 'Filled candidate notes across empty cells. Look for pairs or box-line intersections to narrow them down.',
      applied_pair_msg: 'Eliminated ruled-out candidate notes via the pair/intersection rule. Press "AI Step Guide" again for the next step.',
      clear_badge_panel: 'Puzzle Solved!',
      clear_panel_msg: 'Congratulations! You logically solved all 81 cells without a single conflict!',
      modal_new_record: 'NEW BEST RECORD!',
      modal_title: 'Sudoku Cleared!',
      modal_subtitle: 'You logically deduced every cell on the board.',
      modal_stat_diff: 'Difficulty',
      modal_stat_time: 'Clear Time',
      modal_stat_best: 'Best Record',
      modal_stat_count: 'Total Clears',
      modal_stat_ai: 'AI Guides Used',
      modal_stat_mistakes: 'Mistakes Found',
      modal_next_btn: 'Play New Puzzle',
      modal_close_btn: 'Review Board'
    }
  };

  const DIFFICULTY_CONFIG = {
    beginner: {
      id: 'beginner',
      targetClues: 44,
      maxClues: 46,
      requireSinglesOnly: true,
      preferHiddenSingle: false,
      maxBudgetMs: 90,
      maxAttempts: 10
    },
    intermediate: {
      id: 'intermediate',
      targetClues: 35,
      maxClues: 37,
      requireSinglesOnly: true,
      preferHiddenSingle: true,
      maxBudgetMs: 110,
      maxAttempts: 12
    },
    advanced: {
      id: 'advanced',
      targetClues: 29,
      maxClues: 31,
      requireSinglesOnly: false,
      preferHiddenSingle: true,
      maxBudgetMs: 130,
      maxAttempts: 10
    },
    master: {
      id: 'master',
      targetClues: 24,
      maxClues: 26,
      requireSinglesOnly: false,
      preferHarderThanSingles: true,
      maxBudgetMs: 150,
      maxAttempts: 10
    }
  };

  // Verified 100%-unique-solution fallback seeds (isomorphically shuffled if needed)
  const FALLBACK_SEEDS = {
    beginner:
      '530070000600195000098000060800060003400803001700020006060000280000419005000080079' +
      ':534678912672195348198342567859761423426853791713924856961537284287419635345286179',
    intermediate:
      '000260701680070090190004500820100040004602900050003028009300074040050036703018000' +
      ':435269781682571493197834562826195347374682915951743628519326874248957136763418259',
    advanced:
      '000000907000420180000705026100904000050000040000507009920108000034059000507000000' +
      ':462831957795426183381795426173984265659312748248567319926178534834259671517643892',
    master:
      '800000000003600000070090200050007000000045700000100030001000068008500010090000400' +
      ':812753649943682175675491283154237896369845721287169534521974368438526917796318452'
  };

  /* Precomputed board topology tables for fast bitmask & unit operations */
  const CELL_ROW = new Int8Array(81);
  const CELL_COL = new Int8Array(81);
  const CELL_BOX = new Int8Array(81);
  const ROW_CELLS = Array.from({ length: 9 }, () => []);
  const COL_CELLS = Array.from({ length: 9 }, () => []);
  const BOX_CELLS = Array.from({ length: 9 }, () => []);
  const PEER_CELLS = Array.from({ length: 81 }, () => []);

  for (let idx = 0; idx < 81; idx++) {
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    CELL_ROW[idx] = r;
    CELL_COL[idx] = c;
    CELL_BOX[idx] = b;
    ROW_CELLS[r].push(idx);
    COL_CELLS[c].push(idx);
    BOX_CELLS[b].push(idx);
  }

  for (let idx = 0; idx < 81; idx++) {
    const r = CELL_ROW[idx];
    const c = CELL_COL[idx];
    const b = CELL_BOX[idx];
    const set = new Set([...ROW_CELLS[r], ...COL_CELLS[c], ...BOX_CELLS[b]]);
    set.delete(idx);
    PEER_CELLS[idx] = Array.from(set);
  }

  /* ==========================================================================
     2. Unified GA4 Common Module Bridge (GaTracker)
     ========================================================================== */

  const Analytics = {
    init(lang) {
      if (window.GaTracker && typeof window.GaTracker.init === 'function') {
        window.GaTracker.init({
          gameName: 'sudoku',
          configPaths: ['../config.ini'],
          config: {
            page_title: 'AI Step-Explained Sudoku',
            page_path: '/front/sudoku/index.html'
          },
          defaultParams: {
            game_name: 'sudoku',
            language: lang
          }
        });
      }
    },
    track(eventName, params) {
      if (window.GaTracker && typeof window.GaTracker.track === 'function') {
        window.GaTracker.track(
          eventName,
          Object.assign({ game_name: 'sudoku' }, params || {})
        );
      }
    }
  };

  /* ==========================================================================
     3. Web Audio API Sound Synthesizer (Common PAudioUI Backend)
     ========================================================================== */

  class SoundEngine {
    constructor() {
      this.controller =
        window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
          ? window.PAudioUI.createSoundManager({ gameId: 'sudoku' })
          : null;
      this._fallbackEnabled = true;
      this._fallbackCtx = null;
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
        return this.controller.unlock();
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
        return this._fallbackCtx;
      } catch (_err) {
        return null;
      }
    }

    playTone(freq, durationSec, type = 'sine', peakGain = 0.11, delaySec = 0, endFreq = null) {
      const ctx = this.unlock();
      if (!ctx) return;
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.015);
    }

    playDigit(digit) {
      const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66];
      const base = scale[(digit - 1) % scale.length] || 659.25;
      this.playTone(base, 0.11, 'triangle', 0.13, 0, base * 1.01);
    }

    playMemo() {
      this.playTone(1180, 0.05, 'sine', 0.07, 0, 920);
    }

    playErase() {
      this.playTone(390, 0.08, 'triangle', 0.09, 0, 230);
    }

    playModeToggle(isOn) {
      this.playTone(isOn ? 740 : 540, 0.07, 'sine', 0.08);
    }

    playError() {
      this.playTone(195, 0.11, 'sawtooth', 0.07, 0, 165);
      this.playTone(170, 0.14, 'sawtooth', 0.07, 0.09, 142);
    }

    playAiExplain() {
      this.playTone(659.25, 0.12, 'sine', 0.1, 0);
      this.playTone(987.77, 0.19, 'triangle', 0.11, 0.08);
    }

    playCheckOk() {
      this.playTone(523.25, 0.1, 'triangle', 0.1, 0);
      this.playTone(659.25, 0.1, 'triangle', 0.1, 0.07);
      this.playTone(783.99, 0.18, 'triangle', 0.11, 0.14);
    }

    playClearFanfare() {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      notes.forEach((freq, idx) => {
        this.playTone(freq, 0.24 + idx * 0.05, 'triangle', 0.13, idx * 0.09);
      });
      this.playTone(523.25, 0.55, 'sine', 0.08, 0.36);
      this.playTone(659.25, 0.55, 'sine', 0.07, 0.36);
    }
  }

  /* ==========================================================================
     4. Bitmask Utilities, Complete Generator & Unique-Solution Solver
     ========================================================================== */

  function bitCount9(mask) {
    let x = mask;
    let count = 0;
    while (x) {
      x &= x - 1;
      count++;
    }
    return count;
  }

  function singleBitToDigit(mask) {
    for (let d = 1; d <= 9; d++) {
      if (mask === (1 << d)) return d;
    }
    return 0;
  }

  function maskToDigits(mask) {
    const out = [];
    for (let d = 1; d <= 9; d++) {
      if (mask & (1 << d)) out.push(d);
    }
    return out;
  }

  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function initMasksFromGrid(grid) {
    const rowMask = new Uint16Array(9);
    const colMask = new Uint16Array(9);
    const boxMask = new Uint16Array(9);

    for (let idx = 0; idx < 81; idx++) {
      const val = grid[idx];
      if (val === 0) continue;
      const bit = 1 << val;
      const r = CELL_ROW[idx];
      const c = CELL_COL[idx];
      const b = CELL_BOX[idx];
      if ((rowMask[r] & bit) || (colMask[c] & bit) || (boxMask[b] & bit)) {
        return null;
      }
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
    }
    return { rowMask, colMask, boxMask };
  }

  /**
   * Counts valid Sudoku solutions up to `limit` (default 2) using Bitmask + MRV.
   */
  function countSolutions(gridInput, limit = 2) {
    const grid = Int8Array.from(gridInput);
    const masks = initMasksFromGrid(grid);
    if (!masks) return 0;
    const { rowMask, colMask, boxMask } = masks;

    const emptyIndices = [];
    for (let i = 0; i < 81; i++) {
      if (grid[i] === 0) emptyIndices.push(i);
    }

    let solutions = 0;
    const totalEmpty = emptyIndices.length;

    function dfs(depth) {
      if (solutions >= limit) return;
      if (depth === totalEmpty) {
        solutions++;
        return;
      }

      let bestPos = -1;
      let bestCandMask = 0;
      let minCount = 10;

      for (let i = depth; i < totalEmpty; i++) {
        const idx = emptyIndices[i];
        const used = rowMask[CELL_ROW[idx]] | colMask[CELL_COL[idx]] | boxMask[CELL_BOX[idx]];
        const candMask = ALL_DIGITS_MASK & ~used;
        if (candMask === 0) return;
        const cnt = bitCount9(candMask);
        if (cnt < minCount) {
          minCount = cnt;
          bestPos = i;
          bestCandMask = candMask;
          if (cnt === 1) break;
        }
      }

      const chosenIdx = emptyIndices[bestPos];
      emptyIndices[bestPos] = emptyIndices[depth];
      emptyIndices[depth] = chosenIdx;

      const r = CELL_ROW[chosenIdx];
      const c = CELL_COL[chosenIdx];
      const b = CELL_BOX[chosenIdx];

      let mask = bestCandMask;
      while (mask !== 0 && solutions < limit) {
        const bit = mask & -mask;
        mask ^= bit;

        rowMask[r] |= bit;
        colMask[c] |= bit;
        boxMask[b] |= bit;

        dfs(depth + 1);

        rowMask[r] ^= bit;
        colMask[c] ^= bit;
        boxMask[b] ^= bit;
      }

      emptyIndices[depth] = emptyIndices[bestPos];
      emptyIndices[bestPos] = chosenIdx;
    }

    dfs(0);
    return solutions;
  }

  /**
   * Generates a randomized, complete 9x9 valid Sudoku solution.
   */
  function generateCompleteSolution() {
    const grid = new Int8Array(81);
    const rowMask = new Uint16Array(9);
    const colMask = new Uint16Array(9);
    const boxMask = new Uint16Array(9);

    function fillCell(depth) {
      if (depth === 81) return true;

      let bestIdx = -1;
      let bestMask = 0;
      let minCnt = 10;

      for (let idx = 0; idx < 81; idx++) {
        if (grid[idx] !== 0) continue;
        const cand = ALL_DIGITS_MASK & ~(rowMask[CELL_ROW[idx]] | colMask[CELL_COL[idx]] | boxMask[CELL_BOX[idx]]);
        if (cand === 0) return false;
        const cnt = bitCount9(cand);
        if (cnt < minCnt) {
          minCnt = cnt;
          bestIdx = idx;
          bestMask = cand;
          if (cnt === 1) break;
        }
      }

      const digits = shuffleInPlace(maskToDigits(bestMask));
      const r = CELL_ROW[bestIdx];
      const c = CELL_COL[bestIdx];
      const b = CELL_BOX[bestIdx];

      for (let i = 0; i < digits.length; i++) {
        const d = digits[i];
        const bit = 1 << d;
        grid[bestIdx] = d;
        rowMask[r] |= bit;
        colMask[c] |= bit;
        boxMask[b] |= bit;

        if (fillCell(depth + 1)) return true;

        grid[bestIdx] = 0;
        rowMask[r] ^= bit;
        colMask[c] ^= bit;
        boxMask[b] ^= bit;
      }
      return false;
    }

    fillCell(0);
    return grid;
  }

  /**
   * Fast human-rule grader (Naked Singles + Hidden Singles) to calibrate difficulty.
   */
  function evaluateHumanLogic(puzzleInput) {
    const work = Int8Array.from(puzzleInput);
    const masks = initMasksFromGrid(work);
    if (!masks) return { solvedBySingles: false, hiddenSingles: 0, nakedSingles: 0, remaining: 81 };
    const { rowMask, colMask, boxMask } = masks;

    let nakedSingles = 0;
    let hiddenSingles = 0;

    let progressed = true;
    while (progressed) {
      progressed = false;

      for (let idx = 0; idx < 81; idx++) {
        if (work[idx] !== 0) continue;
        const cand = ALL_DIGITS_MASK & ~(rowMask[CELL_ROW[idx]] | colMask[CELL_COL[idx]] | boxMask[CELL_BOX[idx]]);
        if (bitCount9(cand) === 1) {
          const d = singleBitToDigit(cand);
          const bit = 1 << d;
          work[idx] = d;
          rowMask[CELL_ROW[idx]] |= bit;
          colMask[CELL_COL[idx]] |= bit;
          boxMask[CELL_BOX[idx]] |= bit;
          nakedSingles++;
          progressed = true;
        }
      }
      if (progressed) continue;

      const unitCollections = [BOX_CELLS, ROW_CELLS, COL_CELLS];
      for (let uType = 0; uType < unitCollections.length && !progressed; uType++) {
        const units = unitCollections[uType];
        for (let u = 0; u < 9 && !progressed; u++) {
          const cells = units[u];
          for (let d = 1; d <= 9; d++) {
            const bit = 1 << d;
            let alreadyPlaced = false;
            let candidateIdx = -1;
            let count = 0;

            for (let k = 0; k < 9; k++) {
              const idx = cells[k];
              if (work[idx] === d) {
                alreadyPlaced = true;
                break;
              }
              if (work[idx] === 0) {
                const used = rowMask[CELL_ROW[idx]] | colMask[CELL_COL[idx]] | boxMask[CELL_BOX[idx]];
                if ((used & bit) === 0) {
                  candidateIdx = idx;
                  count++;
                  if (count > 1) break;
                }
              }
            }

            if (!alreadyPlaced && count === 1 && candidateIdx !== -1) {
              work[candidateIdx] = d;
              rowMask[CELL_ROW[candidateIdx]] |= bit;
              colMask[CELL_COL[candidateIdx]] |= bit;
              boxMask[CELL_BOX[candidateIdx]] |= bit;
              hiddenSingles++;
              progressed = true;
              break;
            }
          }
        }
      }
    }

    let remaining = 0;
    for (let i = 0; i < 81; i++) {
      if (work[i] === 0) remaining++;
    }

    return {
      solvedBySingles: remaining === 0,
      nakedSingles,
      hiddenSingles,
      remaining
    };
  }

  /**
   * Isomorphic randomizer for fallback seed puzzles (preserves strict uniqueness).
   */
  function buildFromFallbackSeed(diffKey) {
    const raw = FALLBACK_SEEDS[diffKey] || FALLBACK_SEEDS.beginner;
    const [puzStr, solStr] = raw.split(':');
    const basePuz = new Int8Array(81);
    const baseSol = new Int8Array(81);
    for (let i = 0; i < 81; i++) {
      basePuz[i] = Number(puzStr[i]) || 0;
      baseSol[i] = Number(solStr[i]) || 0;
    }

    const digitMap = [0, ...shuffleInPlace([1, 2, 3, 4, 5, 6, 7, 8, 9])];

    const bandOrder = shuffleInPlace([0, 1, 2]);
    const rowPerm = [];
    for (const band of bandOrder) {
      const inner = shuffleInPlace([0, 1, 2]);
      for (const offset of inner) rowPerm.push(band * 3 + offset);
    }

    const stackOrder = shuffleInPlace([0, 1, 2]);
    const colPerm = [];
    for (const stack of stackOrder) {
      const inner = shuffleInPlace([0, 1, 2]);
      for (const offset of inner) colPerm.push(stack * 3 + offset);
    }

    const transpose = Math.random() < 0.5;
    const puzzle = new Int8Array(81);
    const solution = new Int8Array(81);

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const srcIdx = rowPerm[r] * 9 + colPerm[c];
        const dstIdx = transpose ? c * 9 + r : r * 9 + c;
        puzzle[dstIdx] = digitMap[basePuz[srcIdx]];
        solution[dstIdx] = digitMap[baseSol[srcIdx]];
      }
    }

    return { puzzle, solution };
  }

  /**
   * Generates a puzzle + unique solution tailored to the requested difficulty.
   */
  function generatePuzzle(diffKey) {
    const cfg = DIFFICULTY_CONFIG[diffKey] || DIFFICULTY_CONFIG.beginner;
    const startTime = performance.now();
    let bestCandidate = null;
    let bestScore = -Infinity;

    for (let attempt = 0; attempt < cfg.maxAttempts; attempt++) {
      if (attempt > 0 && performance.now() - startTime > cfg.maxBudgetMs) break;

      const solution = generateCompleteSolution();
      const puzzle = Int8Array.from(solution);
      let clues = 81;

      const symPairs = [];
      for (let idx = 0; idx <= 40; idx++) {
        symPairs.push([idx, 80 - idx]);
      }
      shuffleInPlace(symPairs);

      for (let p = 0; p < symPairs.length && clues > cfg.targetClues; p++) {
        const [a, b] = symPairs[p];
        const removeCount = a === b ? 1 : 2;
        if (clues - removeCount < cfg.targetClues) continue;

        const savedA = puzzle[a];
        const savedB = puzzle[b];
        puzzle[a] = 0;
        puzzle[b] = 0;

        if (countSolutions(puzzle, 2) === 1) {
          clues -= removeCount;
        } else {
          puzzle[a] = savedA;
          puzzle[b] = savedB;
        }
      }

      if (clues > cfg.targetClues) {
        const remainingFilled = [];
        for (let idx = 0; idx < 81; idx++) {
          if (puzzle[idx] !== 0) remainingFilled.push(idx);
        }
        shuffleInPlace(remainingFilled);

        for (let k = 0; k < remainingFilled.length && clues > cfg.targetClues; k++) {
          if (performance.now() - startTime > cfg.maxBudgetMs) break;
          const idx = remainingFilled[k];
          const saved = puzzle[idx];
          puzzle[idx] = 0;
          if (countSolutions(puzzle, 2) === 1) {
            clues--;
          } else {
            puzzle[idx] = saved;
          }
        }
      }

      const grade = evaluateHumanLogic(puzzle);

      if (cfg.requireSinglesOnly && !grade.solvedBySingles) {
        const missing = [];
        for (let i = 0; i < 81; i++) {
          if (puzzle[i] === 0) missing.push(i);
        }
        shuffleInPlace(missing);
        while (!evaluateHumanLogic(puzzle).solvedBySingles && missing.length > 0 && clues < cfg.maxClues) {
          const restoreIdx = missing.pop();
          puzzle[restoreIdx] = solution[restoreIdx];
          clues++;
        }
      }

      const finalGrade = evaluateHumanLogic(puzzle);
      let score = -Math.abs(clues - cfg.targetClues) * 4;
      if (cfg.requireSinglesOnly) {
        score += finalGrade.solvedBySingles ? 50 : -100;
      }
      if (cfg.preferHiddenSingle && finalGrade.hiddenSingles > 0) {
        score += Math.min(25, finalGrade.hiddenSingles * 3);
      }
      if (cfg.preferHarderThanSingles && !finalGrade.solvedBySingles) {
        score += 35;
      }

      if (score > bestScore) {
        bestScore = score;
        bestCandidate = { puzzle, solution };
      }

      const cluesOk = clues <= cfg.maxClues;
      const logicOk = !cfg.requireSinglesOnly || finalGrade.solvedBySingles;
      const challengeOk = !cfg.preferHarderThanSingles || !finalGrade.solvedBySingles || clues <= cfg.targetClues + 1;
      if (cluesOk && logicOk && challengeOk) {
        break;
      }
    }

    if (bestCandidate && countSolutions(bestCandidate.puzzle, 2) === 1) {
      return bestCandidate;
    }

    return buildFromFallbackSeed(diffKey);
  }

  /* ==========================================================================
     5. Bilingual AI Step Explanation & Logical Deduction Engine
     ========================================================================== */

  function rowLabel(r, lang) {
    return lang === 'en' ? `Row ${r + 1}` : `第${r + 1}行`;
  }

  function colLabel(c, lang) {
    return lang === 'en' ? `Col ${c + 1}` : `第${c + 1}列`;
  }

  function boxLabel(b, lang) {
    const names = BOX_NAMES[lang === 'en' ? 'en' : 'ja'];
    return names[b];
  }

  function coordText(idx, lang) {
    const r = CELL_ROW[idx] + 1;
    const c = CELL_COL[idx] + 1;
    return lang === 'en' ? `Row ${r}, Col ${c}` : `第${r}行・第${c}列`;
  }

  function formatDigitsQuoted(digits) {
    return digits.join(', ');
  }

  /**
   * Computes real-time duplicate conflicts across all rows, cols, and 3x3 boxes.
   */
  function detectConflicts(board, givens, lang = 'ja') {
    const conflictSet = new Set();
    let firstPair = null;

    function scanUnits(units, getLabel) {
      for (let u = 0; u < 9; u++) {
        const seen = new Map();
        const cells = units[u];
        for (let k = 0; k < 9; k++) {
          const idx = cells[k];
          const val = board[idx];
          if (val === 0) continue;
          if (!seen.has(val)) {
            seen.set(val, [idx]);
          } else {
            const list = seen.get(val);
            list.push(idx);
            for (const cIdx of list) conflictSet.add(cIdx);
            if (!firstPair) {
              const userIdx = list.find((i) => !givens[i]) ?? idx;
              const otherIdx = list.find((i) => i !== userIdx) ?? list[0];
              firstPair = {
                userIdx,
                otherIdx,
                digit: val,
                unitLabel: getLabel(u),
                unitCells: cells.slice()
              };
            }
          }
        }
      }
    }

    scanUnits(ROW_CELLS, (r) => rowLabel(r, lang));
    scanUnits(COL_CELLS, (c) => colLabel(c, lang));
    scanUnits(BOX_CELLS, (b) => boxLabel(b, lang));

    return { conflictSet, firstPair };
  }

  /**
   * Computes legal candidate bitmasks for every empty cell from current board constraints.
   */
  function computeCandidateMasks(board) {
    const cands = new Uint16Array(81);
    for (let idx = 0; idx < 81; idx++) {
      if (board[idx] !== 0) continue;
      let used = 0;
      const peers = PEER_CELLS[idx];
      for (let i = 0; i < peers.length; i++) {
        const v = board[peers[i]];
        if (v !== 0) used |= 1 << v;
      }
      cands[idx] = ALL_DIGITS_MASK & ~used;
    }
    return cands;
  }

  /**
   * Rule 1: Naked Single Detector (消去法による単数確定)
   */
  function findNakedSingleStep(board, selectedIdx, lang) {
    const isEn = lang === 'en';
    const candidatesFound = [];

    for (let idx = 0; idx < 81; idx++) {
      if (board[idx] !== 0) continue;
      const r = CELL_ROW[idx];
      const c = CELL_COL[idx];
      const b = CELL_BOX[idx];

      const rowMap = new Map();
      const colMap = new Map();
      const boxMap = new Map();

      for (const p of ROW_CELLS[r]) {
        if (p !== idx && board[p] !== 0 && !rowMap.has(board[p])) rowMap.set(board[p], p);
      }
      for (const p of COL_CELLS[c]) {
        if (p !== idx && board[p] !== 0 && !colMap.has(board[p])) colMap.set(board[p], p);
      }
      for (const p of BOX_CELLS[b]) {
        if (p !== idx && board[p] !== 0 && !boxMap.has(board[p])) boxMap.set(board[p], p);
      }

      const unionDigits = new Set([...rowMap.keys(), ...colMap.keys(), ...boxMap.keys()]);
      if (unionDigits.size !== 8) continue;

      let targetDigit = 0;
      for (let d = 1; d <= 9; d++) {
        if (!unionDigits.has(d)) {
          targetDigit = d;
          break;
        }
      }
      if (targetDigit === 0) continue;

      const maxSingleUnitCount = Math.max(rowMap.size, colMap.size, boxMap.size);
      const priority = (idx === selectedIdx ? 1000 : 0) + maxSingleUnitCount * 10;
      candidatesFound.push({ idx, r, c, b, targetDigit, rowMap, colMap, boxMap, priority });
    }

    if (candidatesFound.length === 0) return null;
    candidatesFound.sort((a, b) => b.priority - a.priority || a.idx - b.idx);
    const best = candidatesFound[0];
    const { idx, r, c, b, targetDigit, rowMap, colMap, boxMap } = best;

    // Special case: Full House (8 digits already present in one unit)
    const singleUnits = [
      { map: boxMap, name: boxLabel(b, lang), cells: BOX_CELLS[b] },
      { map: rowMap, name: rowLabel(r, lang), cells: ROW_CELLS[r] },
      { map: colMap, name: colLabel(c, lang), cells: COL_CELLS[c] }
    ];

    for (const unit of singleUnits) {
      if (unit.map.size === 8) {
        const digitsSorted = Array.from(unit.map.keys()).sort((x, y) => x - y);
        const eliminators = Array.from(unit.map.values());
        return {
          ruleType: 'naked_single_full_house',
          badgeText: isEn ? 'Naked Single' : 'ネイキッド・シングル',
          badgeTone: 'is-active',
          text: isEn
            ? `[Naked Single (Last Cell)] Focus on ${coordText(idx, lang)}. ${unit.name} already contains 8 digits "${formatDigitsQuoted(digitsSorted)}", leaving "${targetDigit}" as the only missing number. Therefore, "${targetDigit}" is confirmed.`
            : `【ネイキッド・シングル（残り1マス確定）】${coordText(idx, lang)}に注目します。${unit.name}にはすでに8個の数字『${formatDigitsQuoted(digitsSorted)}』が埋まっており、残る未配置の数字は『${targetDigit}』だけなので『${targetDigit}』が確定します。`,
          targetCells: [idx],
          previewDigit: targetDigit,
          eliminatorCells: eliminators,
          relatedUnitCells: unit.cells.slice(),
          candidateFocusCells: [],
          focusMemoDigits: new Map(),
          eliminatedMemoDigits: new Map(),
          applyLabel: isEn ? `Place "${targetDigit}"` : `『${targetDigit}』を盤面に反映`,
          action: { type: 'place_digit', idx, digit: targetDigit }
        };
      }
    }

    // Combined Row + Col + Box elimination attribution
    const covered = new Set();
    const eliminatorCells = [];
    const relatedSet = new Set();
    const reasonParts = [];

    const orderedSources = [
      { label: rowLabel(r, lang), map: rowMap, unitCells: ROW_CELLS[r] },
      { label: colLabel(c, lang), map: colMap, unitCells: COL_CELLS[c] },
      { label: boxLabel(b, lang), map: boxMap, unitCells: BOX_CELLS[b] }
    ];

    for (const src of orderedSources) {
      const contributedDigits = [];
      const sortedKeys = Array.from(src.map.keys()).sort((x, y) => x - y);
      for (const d of sortedKeys) {
        if (!covered.has(d)) {
          covered.add(d);
          contributedDigits.push(d);
          eliminatorCells.push(src.map.get(d));
        }
      }
      if (contributedDigits.length > 0) {
        if (isEn) {
          reasonParts.push(`${src.label} ("${formatDigitsQuoted(contributedDigits)}")`);
        } else {
          reasonParts.push(`${src.label}の『${formatDigitsQuoted(contributedDigits)}』`);
        }
        for (const uIdx of src.unitCells) relatedSet.add(uIdx);
      }
    }

    return {
      ruleType: 'naked_single',
      badgeText: isEn ? 'Naked Single' : 'ネイキッド・シングル',
      badgeTone: 'is-active',
      text: isEn
        ? `[Naked Single (Elimination)] At ${coordText(idx, lang)}, ${reasonParts.join(', ')} are already filled, ruling out 8 digits and leaving "${targetDigit}" as the sole candidate. Therefore, "${targetDigit}" is confirmed.`
        : `【ネイキッド・シングル（消去法）】${coordText(idx, lang)}は、${reasonParts.join('、')}がすでに埋まっており、1〜9のうち残る候補が『${targetDigit}』だけになるため『${targetDigit}』が確定します。`,
      targetCells: [idx],
      previewDigit: targetDigit,
      eliminatorCells,
      relatedUnitCells: Array.from(relatedSet),
      candidateFocusCells: [],
      focusMemoDigits: new Map(),
      eliminatedMemoDigits: new Map(),
      applyLabel: isEn ? `Place "${targetDigit}"` : `『${targetDigit}』を盤面に反映`,
      action: { type: 'place_digit', idx, digit: targetDigit }
    };
  }

  /**
   * Finds a concrete existing digit `d` cell that forbids `d` from being placed at `emptyIdx`.
   */
  function findBlockerForCell(board, emptyIdx, digit, currentUnitType, lang) {
    const r = CELL_ROW[emptyIdx];
    const c = CELL_COL[emptyIdx];
    const b = CELL_BOX[emptyIdx];

    let checks;
    if (currentUnitType === 'box') {
      checks = [
        { cells: ROW_CELLS[r], reason: rowLabel(r, lang) },
        { cells: COL_CELLS[c], reason: colLabel(c, lang) },
        { cells: BOX_CELLS[b], reason: boxLabel(b, lang) }
      ];
    } else {
      checks = [
        { cells: BOX_CELLS[b], reason: boxLabel(b, lang) },
        { cells: ROW_CELLS[r], reason: rowLabel(r, lang) },
        { cells: COL_CELLS[c], reason: colLabel(c, lang) }
      ];
    }

    for (const chk of checks) {
      for (const peerIdx of chk.cells) {
        if (board[peerIdx] === digit) {
          return {
            blockerIdx: peerIdx,
            reasonUnit: chk.reason,
            lineCells: chk.cells
          };
        }
      }
    }
    return null;
  }

  /**
   * Rule 2: Hidden Single Detector (ユニット内の唯一配置)
   */
  function findHiddenSingleStep(board, cands, selectedIdx, lang) {
    const isEn = lang === 'en';
    const unitSpecs = [];

    for (let b = 0; b < 9; b++) {
      unitSpecs.push({
        type: 'box',
        index: b,
        name: boxLabel(b, lang),
        cells: BOX_CELLS[b],
        selectedMatch: selectedIdx >= 0 && CELL_BOX[selectedIdx] === b
      });
    }
    for (let r = 0; r < 9; r++) {
      unitSpecs.push({
        type: 'row',
        index: r,
        name: rowLabel(r, lang),
        cells: ROW_CELLS[r],
        selectedMatch: selectedIdx >= 0 && CELL_ROW[selectedIdx] === r
      });
    }
    for (let c = 0; c < 9; c++) {
      unitSpecs.push({
        type: 'col',
        index: c,
        name: colLabel(c, lang),
        cells: COL_CELLS[c],
        selectedMatch: selectedIdx >= 0 && CELL_COL[selectedIdx] === c
      });
    }

    unitSpecs.sort((a, b) => Number(b.selectedMatch) - Number(a.selectedMatch));

    for (const unit of unitSpecs) {
      const emptyCells = unit.cells.filter((idx) => board[idx] === 0);
      if (emptyCells.length < 2) continue;

      for (let d = 1; d <= 9; d++) {
        if (unit.cells.some((idx) => board[idx] === d)) continue;
        const bit = 1 << d;
        const possible = emptyCells.filter((idx) => (cands[idx] & bit) !== 0);
        if (possible.length !== 1) continue;

        const targetIdx = possible[0];
        const otherEmpty = emptyCells.filter((idx) => idx !== targetIdx);

        const blockerSet = new Set();
        const reasonLabels = new Set();
        const relatedSet = new Set(unit.cells);

        for (const emptyIdx of otherEmpty) {
          const info = findBlockerForCell(board, emptyIdx, d, unit.type, lang);
          if (info) {
            blockerSet.add(info.blockerIdx);
            reasonLabels.add(info.reasonUnit);
            for (const lIdx of info.lineCells) relatedSet.add(lIdx);
          }
        }

        const reasonArr = Array.from(reasonLabels).slice(0, 4);
        let text;
        if (isEn) {
          const reasonEn = reasonArr.length > 0 ? reasonArr.join(', ') : 'crossing rows/columns/boxes';
          text =
            `[Hidden Single (Only Spot in Unit)] Within ${unit.name}, ${coordText(targetIdx, lang)} is the only empty cell where "${d}" can be placed ` +
            `(the other ${otherEmpty.length} empty cell(s) are blocked by "${d}" in ${reasonEn}). Therefore, "${d}" is confirmed.`;
        } else {
          const reasonJa = reasonArr.length > 0 ? `${reasonArr.join('・')}にある『${d}』の制約で` : '行・列・ブロックの制約で';
          text =
            `【ヒドゥン・シングル（唯一配置）】${unit.name}内で『${d}』を置ける空きマスは` +
            `${coordText(targetIdx, lang)}のみです（他の空きマス${otherEmpty.length}か所は${reasonJa}` +
            `『${d}』を置けないため）。したがって『${d}』が確定します。`;
        }

        return {
          ruleType: 'hidden_single',
          badgeText: isEn ? 'Hidden Single' : 'ヒドゥン・シングル',
          badgeTone: 'is-active',
          text,
          targetCells: [targetIdx],
          previewDigit: d,
          eliminatorCells: Array.from(blockerSet),
          relatedUnitCells: Array.from(relatedSet),
          candidateFocusCells: [],
          focusMemoDigits: new Map(),
          eliminatedMemoDigits: new Map(),
          applyLabel: isEn ? `Place "${d}"` : `『${d}』を盤面に反映`,
          action: { type: 'place_digit', idx: targetIdx, digit: d }
        };
      }
    }

    return null;
  }

  /**
   * Checks for Naked Pair or Pointing Pair / Box-Line Intersection on candidate sets.
   */
  function findPairOrIntersectionInsight(board, baseCands, currentMemos, lang) {
    const isEn = lang === 'en';
    const activeCands = new Uint16Array(81);
    for (let i = 0; i < 81; i++) {
      if (board[i] !== 0) continue;
      const m = currentMemos[i];
      activeCands[i] = m !== 0 && (m & ~baseCands[i]) === 0 ? m : baseCands[i];
    }

    const allUnits = [
      ...BOX_CELLS.map((cells, i) => ({ name: boxLabel(i, lang), cells })),
      ...ROW_CELLS.map((cells, i) => ({ name: rowLabel(i, lang), cells })),
      ...COL_CELLS.map((cells, i) => ({ name: colLabel(i, lang), cells }))
    ];

    for (const unit of allUnits) {
      const twoCandCells = unit.cells.filter((idx) => board[idx] === 0 && bitCount9(activeCands[idx]) === 2);
      for (let i = 0; i < twoCandCells.length; i++) {
        for (let j = i + 1; j < twoCandCells.length; j++) {
          const idxA = twoCandCells[i];
          const idxB = twoCandCells[j];
          if (activeCands[idxA] !== activeCands[idxB]) continue;

          const pairMask = activeCands[idxA];
          const affected = [];
          const elimMap = new Map();

          for (const otherIdx of unit.cells) {
            if (otherIdx === idxA || otherIdx === idxB || board[otherIdx] !== 0) continue;
            const overlap = activeCands[otherIdx] & pairMask;
            if (overlap !== 0) {
              affected.push(otherIdx);
              elimMap.set(otherIdx, maskToDigits(overlap));
            }
          }

          if (affected.length > 0) {
            const pairDigits = maskToDigits(pairMask);
            const focusMap = new Map();
            focusMap.set(idxA, pairDigits);
            focusMap.set(idxB, pairDigits);

            const detailText = isEn
              ? `In ${unit.name}, ${coordText(idxA, lang)} and ${coordText(idxB, lang)} both restrict candidates to "${formatDigitsQuoted(pairDigits)}" (Naked Pair), so "${formatDigitsQuoted(pairDigits)}" can be eliminated from other empty cells in ${unit.name}.`
              : `${unit.name}の${coordText(idxA, lang)}と${coordText(idxB, lang)}はどちらも候補が『${formatDigitsQuoted(pairDigits)}』の2つだけです（ネイキッド・ペア）。そのため、${unit.name}内の他の空きマスから候補『${formatDigitsQuoted(pairDigits)}』を除外できます。`;

            return {
              kind: 'naked_pair',
              pairCells: [idxA, idxB],
              affectedCells: affected,
              unitCells: unit.cells.slice(),
              pairMask,
              focusMap,
              elimMap,
              detailText
            };
          }
        }
      }
    }

    for (let b = 0; b < 9; b++) {
      const bCells = BOX_CELLS[b];
      for (let d = 1; d <= 9; d++) {
        if (bCells.some((idx) => board[idx] === d)) continue;
        const bit = 1 << d;
        const holders = bCells.filter((idx) => board[idx] === 0 && (activeCands[idx] & bit) !== 0);
        if (holders.length < 2 || holders.length > 3) continue;

        const sameRow = holders.every((idx) => CELL_ROW[idx] === CELL_ROW[holders[0]]);
        const sameCol = holders.every((idx) => CELL_COL[idx] === CELL_COL[holders[0]]);

        if (sameRow || sameCol) {
          const lineCells = sameRow ? ROW_CELLS[CELL_ROW[holders[0]]] : COL_CELLS[CELL_COL[holders[0]]];
          const lineName = sameRow ? rowLabel(CELL_ROW[holders[0]], lang) : colLabel(CELL_COL[holders[0]], lang);
          const affected = lineCells.filter(
            (idx) => CELL_BOX[idx] !== b && board[idx] === 0 && (activeCands[idx] & bit) !== 0
          );

          if (affected.length > 0) {
            const focusMap = new Map();
            for (const h of holders) focusMap.set(h, [d]);
            const elimMap = new Map();
            for (const a of affected) elimMap.set(a, [d]);

            const detailText = isEn
              ? `In ${boxLabel(b, lang)}, candidate "${d}" is confined to ${holders.length} cells along ${lineName} (Pointing Intersection). Thus, "${d}" can be removed from candidate notes along ${lineName} outside ${boxLabel(b, lang)}.`
              : `${boxLabel(b, lang)}内で候補『${d}』が入れるマスは${lineName}上の${holders.length}マスに限られています（ブロックとラインの交差）。したがって、${lineName}の他ブロックにある空きマスから候補『${d}』を除外できます。`;

            return {
              kind: 'pointing_pair',
              pairCells: holders,
              affectedCells: affected,
              unitCells: Array.from(new Set([...bCells, ...lineCells])),
              bitMaskToClear: bit,
              focusMap,
              elimMap,
              detailText
            };
          }
        }
      }
    }

    return null;
  }

  /**
   * Main Bilingual AI Deduction Orchestrator
   */
  function analyzeNextLogicalStep(board, givens, solution, memos, selectedIdx, lang = 'ja') {
    const isEn = lang === 'en';

    // 0A. Active visible duplicate conflict
    const { firstPair } = detectConflicts(board, givens, lang);
    if (firstPair) {
      return {
        ruleType: 'conflict_fix',
        badgeText: isEn ? 'Resolve Conflict' : '重複の解消',
        badgeTone: 'is-warn',
        text: isEn
          ? `[Duplicate Detected] "${firstPair.digit}" entered at ${coordText(firstPair.userIdx, lang)} duplicates "${firstPair.digit}" at ${coordText(firstPair.otherIdx, lang)} in the same ${firstPair.unitLabel}. Erase this duplicate first to resolve the contradiction.`
          : `【重複の検出】${coordText(firstPair.userIdx, lang)}に入力された『${firstPair.digit}』が、同じ${firstPair.unitLabel}にある${coordText(firstPair.otherIdx, lang)}の『${firstPair.digit}』と重複しています。先にこの重複を消去して矛盾を解消しましょう。`,
        targetCells: [firstPair.userIdx],
        previewDigit: null,
        eliminatorCells: [firstPair.otherIdx],
        relatedUnitCells: firstPair.unitCells,
        candidateFocusCells: [],
        focusMemoDigits: new Map(),
        eliminatedMemoDigits: new Map(),
        applyLabel: isEn ? 'Erase Duplicate Cell' : '重複マスを消去する',
        action: { type: 'clear_cell', idx: firstPair.userIdx }
      };
    }

    // 0B. Prior non-duplicate mistake that breaks solvability toward the unique solution
    for (let idx = 0; idx < 81; idx++) {
      if (!givens[idx] && board[idx] !== 0 && board[idx] !== solution[idx]) {
        return {
          ruleType: 'mistake_fix',
          badgeText: isEn ? 'Fix Mistake' : '誤入力の修正',
          badgeTone: 'is-warn',
          text: isEn
            ? `[Consistency Check] "${board[idx]}" at ${coordText(idx, lang)} does not match the unique solution and will cause downstream cells to run out of valid candidates. Erase this cell first to return to a valid logical path.`
            : `【整合性チェック】現在の盤面を確認したところ、${coordText(idx, lang)}に入力されている『${board[idx]}』に誤りがあります（このまま進めると後続の空きマスで候補が消滅し矛盾が生じます）。まずこのマスを消去して正しい推論に戻しましょう。`,
          targetCells: [idx],
          previewDigit: null,
          eliminatorCells: [],
          relatedUnitCells: PEER_CELLS[idx].slice(),
          candidateFocusCells: [],
          focusMemoDigits: new Map(),
          eliminatedMemoDigits: new Map(),
          applyLabel: isEn ? 'Erase Incorrect Cell' : '誤入力を消去する',
          action: { type: 'clear_cell', idx }
        };
      }
    }

    // 1. Naked Single
    const nakedStep = findNakedSingleStep(board, selectedIdx, lang);
    if (nakedStep) return nakedStep;

    // 2. Hidden Single
    const baseCands = computeCandidateMasks(board);
    const hiddenStep = findHiddenSingleStep(board, baseCands, selectedIdx, lang);
    if (hiddenStep) return hiddenStep;

    // 2B. Single isolated via previously narrowed candidate memos
    for (let idx = 0; idx < 81; idx++) {
      if (board[idx] !== 0) continue;
      const m = memos[idx];
      if (m !== 0 && (m & (1 << solution[idx])) !== 0 && bitCount9(m) === 1 && (m & ~baseCands[idx]) === 0) {
        const d = singleBitToDigit(m);
        return {
          ruleType: 'memo_narrowed_single',
          badgeText: isEn ? 'Narrowed Single' : '候補絞り込み確定',
          badgeTone: 'is-active',
          text: isEn
            ? `[Confirmed via Notes] Thanks to pair/intersection candidate narrowing, "${d}" is the only valid candidate note left at ${coordText(idx, lang)}. Therefore, "${d}" is confirmed.`
            : `【候補整理からの確定】ペア・交差による候補絞り込みの結果、${coordText(idx, lang)}に残された有効な候補メモは『${d}』の1つだけになりました。したがって『${d}』が確定します。`,
          targetCells: [idx],
          previewDigit: d,
          eliminatorCells: [],
          relatedUnitCells: Array.from(
            new Set([...ROW_CELLS[CELL_ROW[idx]], ...COL_CELLS[CELL_COL[idx]], ...BOX_CELLS[CELL_BOX[idx]]])
          ),
          candidateFocusCells: [idx],
          focusMemoDigits: new Map([[idx, [d]]]),
          eliminatedMemoDigits: new Map(),
          applyLabel: isEn ? `Place "${d}"` : `『${d}』を盤面に反映`,
          action: { type: 'place_digit', idx, digit: d }
        };
      }
    }

    // 3. Honest High-Difficulty Response (No immediate basic single exists)
    const pairInsight = findPairOrIntersectionInsight(board, baseCands, memos, lang);
    if (pairInsight) {
      return {
        ruleType: pairInsight.kind,
        badgeText: isEn ? 'Pair / Intersection' : '候補整理・絞り込み',
        badgeTone: 'is-memo-hint',
        text: isEn
          ? `Basic single-cell rules alone cannot immediately confirm a digit here — organize candidate notes (memos) to narrow down pairs and intersections. [Narrowing Hint] ${pairInsight.detailText}`
          : `現在の盤面では基本ルールだけでは即確定できないため、候補数字（メモ）を整理してペア・交差を絞り込む局面です。【絞り込みヒント】${pairInsight.detailText}`,
        targetCells: [pairInsight.affectedCells[0]],
        previewDigit: null,
        eliminatorCells: [],
        relatedUnitCells: pairInsight.unitCells,
        candidateFocusCells: [...pairInsight.pairCells, ...pairInsight.affectedCells],
        focusMemoDigits: pairInsight.focusMap,
        eliminatedMemoDigits: pairInsight.elimMap,
        applyLabel: isEn ? 'Update & Narrow Notes' : '候補メモを整理・除外する',
        action: {
          type: 'apply_pair_narrowing',
          baseCands,
          pairInsight
        }
      };
    }

    // 3B. General fewest-candidate cell guidance + auto-memo update helper
    let minIdx = -1;
    let minCount = 10;
    for (let idx = 0; idx < 81; idx++) {
      if (board[idx] !== 0) continue;
      const cnt = bitCount9(baseCands[idx]);
      const preferSelected = idx === selectedIdx ? -0.2 : 0;
      if (cnt + preferSelected < minCount) {
        minCount = cnt;
        minIdx = idx;
      }
    }

    if (minIdx === -1) return null;

    const r = CELL_ROW[minIdx];
    const c = CELL_COL[minIdx];
    const b = CELL_BOX[minIdx];
    const candDigits = maskToDigits(baseCands[minIdx]);

    const excludedEliminators = [];
    const seenDigits = new Set();
    for (const peerIdx of PEER_CELLS[minIdx]) {
      const val = board[peerIdx];
      if (val !== 0 && !seenDigits.has(val)) {
        seenDigits.add(val);
        excludedEliminators.push(peerIdx);
      }
    }

    return {
      ruleType: 'candidate_focus_hint',
      badgeText: isEn ? 'Organize Notes' : '候補メモ整理局面',
      badgeTone: 'is-memo-hint',
      text: isEn
        ? `Basic single-cell rules alone cannot immediately confirm a digit here — organize candidate notes (memos) to narrow down pairs and intersections. One of the cells with the fewest candidates is ${coordText(minIdx, lang)} (${candDigits.length} candidates left: "${formatDigitsQuoted(candDigits)}"). Fill candidate notes across empty cells to spot patterns.`
        : `現在の盤面では基本ルールだけでは即確定できないため、候補数字（メモ）を整理してペア・交差を絞り込む局面です。現在もっとも候補が少ないマスのひとつは${coordText(minIdx, lang)}（残り候補『${formatDigitsQuoted(candDigits)}』の${candDigits.length}つ）です。まずは全空きマスの候補メモを整えて、共通候補や連鎖の手がかりを探しましょう。`,
      targetCells: [minIdx],
      previewDigit: null,
      eliminatorCells: excludedEliminators,
      relatedUnitCells: Array.from(new Set([...ROW_CELLS[r], ...COL_CELLS[c], ...BOX_CELLS[b]])),
      candidateFocusCells: [minIdx],
      focusMemoDigits: new Map([[minIdx, candDigits]]),
      eliminatedMemoDigits: new Map(),
      applyLabel: isEn ? 'Fill All Candidate Notes' : '全空きマスの候補メモを記入',
      action: { type: 'populate_all_memos', baseCands, focusIdx: minIdx }
    };
  }

  /* ==========================================================================
     6. Persistence & Language Helpers
     ========================================================================== */

  function loadJsonStorage(slotName, legacyKey, fallback) {
    if (sudokuStore) {
      const loaded = sudokuStore.getJSON(slotName, fallback, {
        legacyKeys: legacyKey ? [legacyKey] : []
      });
      return loaded && typeof loaded === 'object' ? loaded : fallback;
    }
    try {
      const raw = window.localStorage.getItem(legacyKey || slotName);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function saveJsonStorage(slotName, legacyKey, data) {
    if (sudokuStore) {
      sudokuStore.setJSON(slotName, data);
      return;
    }
    try {
      window.localStorage.setItem(legacyKey || slotName, JSON.stringify(data));
    } catch (_err) {
      // Safe ignore in private/restricted storage environments
    }
  }

  function detectInitialLanguage() {
    if (window.I18N && typeof window.I18N.getLang === 'function') {
      return window.I18N.getLang();
    }
    return 'ja';
  }

  function formatTimeMMSS(totalSeconds) {
    if (typeof totalSeconds !== 'number' || !Number.isFinite(totalSeconds) || totalSeconds < 0) {
      return '--:--';
    }
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  /* ==========================================================================
     7. Application State & DOM Controller
     ========================================================================== */

  const sound = new SoundEngine();

  const prefs = Object.assign(
    {
      theme: 'light',
      difficulty: 'beginner',
      soundEnabled: true,
      autoCleanMemo: true
    },
    loadJsonStorage('prefs', LEGACY_STORAGE_KEYS.prefs, {})
  );

  const records = loadJsonStorage('records', LEGACY_STORAGE_KEYS.records, {});

  const state = {
    lang: detectInitialLanguage(),
    difficulty: DIFFICULTY_CONFIG[prefs.difficulty] ? prefs.difficulty : 'beginner',
    puzzle: new Int8Array(81),
    solution: new Int8Array(81),
    board: new Int8Array(81),
    givens: new Uint8Array(81),
    memos: new Uint16Array(81),
    selectedIdx: -1,
    memoMode: false,
    autoCleanMemo: Boolean(prefs.autoCleanMemo),
    undoStack: [],
    conflicts: new Set(),
    wrongCheckCells: new Set(),
    activeAiStep: null,
    panelNotice: { kind: 'idle' },
    lastClearSummary: null,
    justEnteredIdx: -1,
    elapsedSec: 0,
    timerId: null,
    isPaused: false,
    isCleared: false,
    aiUsedCount: 0,
    mistakesCount: 0,
    imeComposing: false,
    imeTargetIdx: -1
  };

  function t(key, vars) {
    const dict = I18N_DICT[state.lang] || I18N_DICT.ja;
    let str = dict[key] !== undefined ? dict[key] : I18N_DICT.ja[key] || key;
    if (vars) {
      for (const k of Object.keys(vars)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      }
    }
    return str;
  }

  /* DOM Elements */
  const dom = {
    portalBackLink: document.getElementById('portal-back-link'),
    boardGrid: document.getElementById('board-grid'),
    cellImeInput: document.getElementById('cell-ime-input'),
    numberPad: document.getElementById('number-pad'),
    actionToolbar: document.querySelector('.action-toolbar'),
    memoToggleBtn: document.getElementById('memo-toggle-btn'),
    memoStateBadge: document.getElementById('memo-state-badge'),
    aiExplainBtn: document.getElementById('ai-explain-btn'),
    aiExplainPanel: document.getElementById('ai-explain-panel'),
    aiExplainText: document.getElementById('ai-explain-text'),
    aiRuleBadge: document.getElementById('ai-rule-badge'),
    aiApplyBtn: document.getElementById('ai-apply-btn'),
    aiClearHighlightBtn: document.getElementById('ai-clear-highlight-btn'),
    difficultySelect: document.getElementById('difficulty-select'),
    newGameBtn: document.getElementById('new-game-btn'),
    langToggleBtn: document.getElementById('lang-toggle-btn'),
    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    undoBtn: document.getElementById('undo-btn'),
    checkBtn: document.getElementById('check-btn'),
    autoMemoBtn: document.getElementById('auto-memo-btn'),
    autoCleanCheckbox: document.getElementById('auto-clean-memo-checkbox'),
    timerDisplay: document.getElementById('timer-display'),
    remainingDisplay: document.getElementById('remaining-display'),
    bestTimeDisplay: document.getElementById('best-time-display'),
    clearCountDisplay: document.getElementById('clear-count-display'),
    conflictBadge: document.getElementById('conflict-badge'),
    clearModal: document.getElementById('clear-modal'),
    clearNewRecordBadge: document.getElementById('clear-new-record-badge'),
    clearStatDifficulty: document.getElementById('clear-stat-difficulty'),
    clearStatTime: document.getElementById('clear-stat-time'),
    clearStatBest: document.getElementById('clear-stat-best'),
    clearStatCount: document.getElementById('clear-stat-count'),
    clearStatAi: document.getElementById('clear-stat-ai'),
    clearStatMistakes: document.getElementById('clear-stat-mistakes'),
    modalNextGameBtn: document.getElementById('modal-next-game-btn'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    themeGroup: document.querySelector('.theme-switcher'),
    themeBtns: Array.from(document.querySelectorAll('.theme-btn')),
    numKeys: Array.from(document.querySelectorAll('#number-pad .num-key[data-num]')),
    eraseKey: document.querySelector('#number-pad .erase-key'),
    remainSpans: new Map()
  };

  for (let d = 1; d <= 9; d++) {
    const el = document.querySelector(`[data-remain-for="${d}"]`);
    if (el) dom.remainSpans.set(d, el);
  }

  /* Cached Cell DOM References (81 cells) */
  const cellRefs = [];

  function buildBoardDom() {
    dom.boardGrid.innerHTML = '';
    cellRefs.length = 0;

    const frag = document.createDocumentFragment();
    for (let idx = 0; idx < 81; idx++) {
      const r = CELL_ROW[idx];
      const c = CELL_COL[idx];
      const b = CELL_BOX[idx];

      const cellEl = document.createElement('div');
      cellEl.className = 'sudoku-cell';
      cellEl.dataset.row = String(r);
      cellEl.dataset.col = String(c);
      cellEl.dataset.box = String(b);
      cellEl.dataset.index = String(idx);
      cellEl.setAttribute('role', 'gridcell');
      cellEl.setAttribute('tabindex', idx === 0 ? '0' : '-1');
      cellEl.setAttribute('aria-label', coordText(idx, state.lang));

      const valueEl = document.createElement('span');
      valueEl.className = 'cell-value';

      const memoGridEl = document.createElement('div');
      memoGridEl.className = 'memo-grid hidden';
      const memoSlots = [];
      for (let d = 1; d <= 9; d++) {
        const slot = document.createElement('span');
        slot.className = 'memo-slot';
        memoGridEl.appendChild(slot);
        memoSlots.push(slot);
      }

      cellEl.appendChild(valueEl);
      cellEl.appendChild(memoGridEl);
      frag.appendChild(cellEl);

      cellRefs.push({ cellEl, valueEl, memoGridEl, memoSlots });
    }

    dom.boardGrid.appendChild(frag);
  }

  /* ==========================================================================
     8. Undo History, Timer & Records Management
     ========================================================================== */

  function pushUndoSnapshot() {
    state.undoStack.push({
      board: Int8Array.from(state.board),
      memos: Uint16Array.from(state.memos),
      selectedIdx: state.selectedIdx
    });
    if (state.undoStack.length > MAX_UNDO_STEPS) {
      state.undoStack.shift();
    }
    dom.undoBtn.disabled = state.undoStack.length === 0 || state.isCleared;
  }

  function performUndo() {
    if (state.undoStack.length === 0 || state.isCleared) return;
    const snap = state.undoStack.pop();
    state.board = snap.board;
    state.memos = snap.memos;
    if (snap.selectedIdx >= 0) {
      state.selectedIdx = snap.selectedIdx;
    }
    state.wrongCheckCells.clear();
    clearAiStepHighlight(true);
    recomputeConflicts();
    sound.playErase();
    renderAll();
  }

  function startTimer() {
    stopTimer();
    state.timerId = window.setInterval(() => {
      if (!state.isPaused && !state.isCleared) {
        state.elapsedSec++;
        dom.timerDisplay.textContent = formatTimeMMSS(state.elapsedSec);
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId !== null) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function getDifficultyRecord(diffKey) {
    const rec = records[diffKey];
    if (!rec || typeof rec !== 'object') {
      return { clearCount: 0, bestTimeSec: null, lastTimeSec: null };
    }
    return {
      clearCount: Number(rec.clearCount) || 0,
      bestTimeSec: typeof rec.bestTimeSec === 'number' ? rec.bestTimeSec : null,
      lastTimeSec: typeof rec.lastTimeSec === 'number' ? rec.lastTimeSec : null
    };
  }

  function recordGameClear(diffKey, clearTimeSec) {
    const prev = getDifficultyRecord(diffKey);
    const isNewRecord = prev.bestTimeSec === null || clearTimeSec < prev.bestTimeSec;
    const updated = {
      clearCount: prev.clearCount + 1,
      bestTimeSec: isNewRecord ? clearTimeSec : prev.bestTimeSec,
      lastTimeSec: clearTimeSec
    };
    records[diffKey] = updated;
    saveJsonStorage('records', LEGACY_STORAGE_KEYS.records, records);
    return { updated, isNewRecord };
  }

  function savePreferences() {
    saveJsonStorage('prefs', LEGACY_STORAGE_KEYS.prefs, {
      theme: document.body.dataset.theme || 'light',
      difficulty: state.difficulty,
      soundEnabled: sound.enabled,
      autoCleanMemo: state.autoCleanMemo
    });
  }

  /* ==========================================================================
     9. Rendering, Panel Translation & Visual Highlights
     ========================================================================== */

  function recomputeConflicts() {
    const { conflictSet } = detectConflicts(state.board, state.givens, state.lang);
    state.conflicts = conflictSet;
  }

  function clearAiStepHighlight(resetMessage = false) {
    state.activeAiStep = null;
    dom.aiApplyBtn.classList.add('hidden');
    dom.aiClearHighlightBtn.classList.add('hidden');

    if (resetMessage) {
      state.panelNotice = { kind: 'idle' };
      renderPanelNotice();
    }
  }

  function renderPanelNotice() {
    if (state.activeAiStep) {
      const step = state.activeAiStep;
      dom.aiRuleBadge.className = `ai-rule-badge ${step.badgeTone || 'is-active'}`;
      dom.aiRuleBadge.textContent = step.badgeText;
      dom.aiExplainText.textContent = step.text;
      if (step.action) {
        dom.aiApplyBtn.textContent = step.applyLabel || t('ai_apply_default');
        dom.aiApplyBtn.classList.remove('hidden');
      } else {
        dom.aiApplyBtn.classList.add('hidden');
      }
      dom.aiClearHighlightBtn.classList.remove('hidden');
      return;
    }

    const notice = state.panelNotice || { kind: 'idle' };
    switch (notice.kind) {
      case 'check_empty':
        dom.aiRuleBadge.className = 'ai-rule-badge';
        dom.aiRuleBadge.textContent = t('check_badge_idle');
        dom.aiExplainText.textContent = t('check_empty_msg');
        break;
      case 'check_err':
        dom.aiRuleBadge.className = 'ai-rule-badge is-warn';
        dom.aiRuleBadge.textContent = t('check_badge_err', { n: notice.count });
        dom.aiExplainText.textContent = t('check_err_msg', { n: notice.count });
        break;
      case 'check_ok':
        dom.aiRuleBadge.className = 'ai-rule-badge is-active';
        dom.aiRuleBadge.textContent = t('check_badge_ok');
        dom.aiExplainText.textContent = t('check_ok_msg', { n: notice.count });
        break;
      case 'auto_memo':
        dom.aiRuleBadge.className = 'ai-rule-badge is-memo-hint';
        dom.aiRuleBadge.textContent = t('auto_memo_badge');
        dom.aiExplainText.textContent = t('auto_memo_msg');
        break;
      case 'applied_place':
        dom.aiRuleBadge.className = 'ai-rule-badge';
        dom.aiRuleBadge.textContent = t('ai_badge_idle');
        dom.aiExplainText.textContent = t('applied_place_msg', {
          coord: coordText(notice.idx, state.lang),
          digit: notice.digit
        });
        break;
      case 'applied_clear':
        dom.aiRuleBadge.className = 'ai-rule-badge';
        dom.aiRuleBadge.textContent = t('ai_badge_idle');
        dom.aiExplainText.textContent = t('applied_clear_msg', {
          coord: coordText(notice.idx, state.lang)
        });
        break;
      case 'applied_all_memos':
        dom.aiRuleBadge.className = 'ai-rule-badge';
        dom.aiRuleBadge.textContent = t('ai_badge_idle');
        dom.aiExplainText.textContent = t('applied_all_memos_msg');
        break;
      case 'applied_pair':
        dom.aiRuleBadge.className = 'ai-rule-badge';
        dom.aiRuleBadge.textContent = t('ai_badge_idle');
        dom.aiExplainText.textContent = t('applied_pair_msg');
        break;
      case 'board_full':
        dom.aiRuleBadge.className = 'ai-rule-badge';
        dom.aiRuleBadge.textContent = t('ai_badge_idle');
        dom.aiExplainText.textContent = t('ai_board_full');
        break;
      case 'cleared':
        dom.aiRuleBadge.className = 'ai-rule-badge is-active';
        dom.aiRuleBadge.textContent = t('clear_badge_panel');
        dom.aiExplainText.textContent = t('clear_panel_msg');
        break;
      default:
        dom.aiRuleBadge.className = 'ai-rule-badge';
        dom.aiRuleBadge.textContent = t('ai_badge_idle');
        dom.aiExplainText.textContent = t('ai_intro_text');
        break;
    }
  }

  function renderClearModalContent() {
    if (!state.lastClearSummary) return;
    const sum = state.lastClearSummary;
    dom.clearStatDifficulty.textContent = t(`diff_name_${sum.difficulty}`);
    dom.clearStatTime.textContent = formatTimeMMSS(sum.elapsedSec);
    dom.clearStatBest.textContent = formatTimeMMSS(sum.bestTimeSec);
    dom.clearStatCount.textContent = t('count_times', { n: sum.clearCount });
    dom.clearStatAi.textContent = t('count_times', { n: sum.aiUsedCount });
    dom.clearStatMistakes.textContent = t('count_times', { n: sum.mistakesCount });
    dom.clearNewRecordBadge.classList.toggle('hidden', !sum.isNewRecord);
  }

  function renderStatusAndPad() {
    let remainingEmpty = 0;
    const digitCounts = new Int8Array(10);

    for (let i = 0; i < 81; i++) {
      const v = state.board[i];
      if (v === 0) {
        remainingEmpty++;
      } else {
        digitCounts[v]++;
      }
    }

    dom.timerDisplay.textContent = formatTimeMMSS(state.elapsedSec);
    dom.remainingDisplay.textContent = String(remainingEmpty);

    const rec = getDifficultyRecord(state.difficulty);
    dom.bestTimeDisplay.textContent = rec.bestTimeSec !== null ? formatTimeMMSS(rec.bestTimeSec) : '--:--';
    dom.clearCountDisplay.textContent = t('count_times', { n: rec.clearCount });

    if (state.conflicts.size > 0) {
      dom.conflictBadge.classList.remove('hidden');
    } else {
      dom.conflictBadge.classList.add('hidden');
    }

    dom.undoBtn.disabled = state.undoStack.length === 0 || state.isCleared;

    dom.memoToggleBtn.classList.toggle('is-active', state.memoMode);
    dom.memoToggleBtn.setAttribute('aria-pressed', String(state.memoMode));
    dom.memoStateBadge.textContent = state.memoMode ? 'ON' : 'OFF';

    for (const btn of dom.numKeys) {
      const d = Number(btn.dataset.num);
      const left = Math.max(0, 9 - digitCounts[d]);
      const span = dom.remainSpans.get(d);
      if (span) {
        span.textContent = left > 0 ? t('pad_remain', { n: left }) : t('pad_done');
      }
      btn.classList.toggle('is-completed', left === 0);
      btn.classList.toggle('is-memo-mode', state.memoMode);
    }
  }

  function renderBoard() {
    const selIdx = state.selectedIdx;
    const selVal = selIdx >= 0 ? state.board[selIdx] : 0;
    const selRow = selIdx >= 0 ? CELL_ROW[selIdx] : -1;
    const selCol = selIdx >= 0 ? CELL_COL[selIdx] : -1;
    const selBox = selIdx >= 0 ? CELL_BOX[selIdx] : -1;

    const ai = state.activeAiStep;
    const aiTargets = new Set(ai ? ai.targetCells : []);
    const aiElims = new Set(ai ? ai.eliminatorCells : []);
    const aiUnits = new Set(ai ? ai.relatedUnitCells : []);
    const aiCandCells = new Set(ai ? ai.candidateFocusCells : []);

    for (let idx = 0; idx < 81; idx++) {
      const ref = cellRefs[idx];
      const { cellEl, valueEl, memoGridEl, memoSlots } = ref;
      const val = state.board[idx];
      const isGiven = state.givens[idx] === 1;
      const r = CELL_ROW[idx];
      const c = CELL_COL[idx];
      const b = CELL_BOX[idx];

      cellEl.className = 'sudoku-cell';
      cellEl.removeAttribute('data-ai-preview');

      if (isGiven) {
        cellEl.classList.add('is-given');
      } else if (val !== 0) {
        cellEl.classList.add('is-user');
      }

      if (idx === state.justEnteredIdx) {
        cellEl.classList.add('just-entered');
      }

      if (idx === selIdx) {
        cellEl.classList.add('is-selected');
        cellEl.setAttribute('tabindex', '0');
      } else {
        cellEl.setAttribute('tabindex', '-1');
        if (selIdx >= 0 && (r === selRow || c === selCol || b === selBox)) {
          cellEl.classList.add('is-peer');
        }
      }

      if (selVal !== 0 && val === selVal && idx !== selIdx) {
        cellEl.classList.add('is-same-digit');
      }

      if (state.conflicts.has(idx)) {
        cellEl.classList.add('is-conflict');
      }
      if (state.wrongCheckCells.has(idx)) {
        cellEl.classList.add('is-wrong-check');
      }

      if (aiUnits.has(idx)) {
        cellEl.classList.add('ai-related-unit');
      }
      if (aiCandCells.has(idx)) {
        cellEl.classList.add('ai-candidate-focus');
      }
      if (aiElims.has(idx)) {
        cellEl.classList.add('ai-eliminator');
      }
      if (aiTargets.has(idx)) {
        cellEl.classList.add('ai-target');
        if (ai && ai.previewDigit) {
          cellEl.setAttribute('data-ai-preview', `→${ai.previewDigit}`);
        }
      }

      const coord = coordText(idx, state.lang);

      if (val !== 0) {
        valueEl.textContent = String(val);
        memoGridEl.classList.add('hidden');
        cellEl.setAttribute('aria-label', t(isGiven ? 'cell_aria_given' : 'cell_aria_user', { coord, val }));
      } else {
        valueEl.textContent = '';
        const memoMask = state.memos[idx];
        const focusDigits = ai && ai.focusMemoDigits ? ai.focusMemoDigits.get(idx) : null;
        const elimDigits = ai && ai.eliminatedMemoDigits ? ai.eliminatedMemoDigits.get(idx) : null;
        const hasAiOverlayDigits = Boolean((focusDigits && focusDigits.length) || (elimDigits && elimDigits.length));

        if (memoMask === 0 && !hasAiOverlayDigits) {
          memoGridEl.classList.add('hidden');
          cellEl.setAttribute('aria-label', t('cell_aria_empty', { coord }));
        } else {
          memoGridEl.classList.remove('hidden');
          const activeMemoList = [];
          for (let d = 1; d <= 9; d++) {
            const slot = memoSlots[d - 1];
            const hasMemoBit = (memoMask & (1 << d)) !== 0;
            const isFocusDigit = Boolean(focusDigits && focusDigits.includes(d));
            const isElimDigit = Boolean(elimDigits && elimDigits.includes(d));

            slot.className = 'memo-slot';
            if (hasMemoBit || isFocusDigit || isElimDigit) {
              slot.textContent = String(d);
              if (hasMemoBit) activeMemoList.push(d);
              if (selVal === d && hasMemoBit) {
                slot.classList.add('is-same-memo');
              }
              if (isFocusDigit) {
                slot.classList.add('ai-candidate-focus');
              }
              if (isElimDigit) {
                slot.classList.add('ai-candidate-eliminated');
              }
            } else {
              slot.textContent = '';
            }
          }
          if (activeMemoList.length > 0) {
            cellEl.setAttribute('aria-label', t('cell_aria_memo', { coord, memos: activeMemoList.join(',') }));
          } else {
            cellEl.setAttribute('aria-label', t('cell_aria_empty', { coord }));
          }
        }
      }
    }

    state.justEnteredIdx = -1;
    syncImeInputPosition();
  }

  function renderAll() {
    renderBoard();
    renderStatusAndPad();
    renderPanelNotice();
  }

  /**
   * Applies Japanese or English across static DOM labels, dynamic ARIA attributes,
   * active AI explanations, number pad counters, and open modal stats.
   */
  function applyLanguage(lang, persist = true) {
    state.lang = lang === 'en' ? 'en' : 'ja';
    document.documentElement.lang = state.lang;
    document.body.dataset.lang = state.lang;
    document.title = t('page_title');

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t('meta_desc'));
    }

    if (persist && window.I18N && typeof window.I18N.setLang === 'function') {
      window.I18N.setLang(state.lang, { manual: true });
    }

    // Translate all [data-i18n] nodes
    const i18nNodes = document.querySelectorAll('[data-i18n]');
    i18nNodes.forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (key) {
        node.textContent = t(key);
      }
    });

    // Update tooltips & ARIA labels
    if (dom.portalBackLink) dom.portalBackLink.setAttribute('aria-label', t('back_home_aria'));
    dom.difficultySelect.setAttribute('aria-label', t('difficulty_sr'));
    dom.newGameBtn.setAttribute('title', t('new_game_title'));
    if (dom.themeGroup) dom.themeGroup.setAttribute('aria-label', t('theme_group_aria'));
    for (const btn of dom.themeBtns) {
      const val = btn.dataset.themeValue;
      const titleKey = `theme_${val}_title`;
      btn.setAttribute('title', t(titleKey));
      btn.setAttribute('aria-label', t(titleKey));
    }

    if (dom.langToggleBtn) {
      dom.langToggleBtn.textContent = t('lang_btn_label');
      dom.langToggleBtn.setAttribute('title', t('lang_btn_title'));
    }

    dom.soundToggleBtn.setAttribute('title', t('sound_btn_title'));
    dom.soundToggleBtn.setAttribute('aria-label', t('sound_btn_title'));
    dom.boardGrid.setAttribute('aria-label', t('board_aria'));
    dom.numberPad.setAttribute('aria-label', t('pad_aria'));
    if (dom.eraseKey) dom.eraseKey.setAttribute('aria-label', t('pad_erase_aria'));

    dom.undoBtn.setAttribute('title', t('tool_undo_title'));
    dom.memoToggleBtn.setAttribute('title', t('tool_memo_title'));
    dom.checkBtn.setAttribute('title', t('tool_check_title'));
    dom.autoMemoBtn.setAttribute('title', t('tool_auto_memo_title'));

    // Re-translate active AI explanation step live if currently displayed
    if (state.activeAiStep && !state.isCleared) {
      const refreshedStep = analyzeNextLogicalStep(
        state.board,
        state.givens,
        state.solution,
        state.memos,
        state.selectedIdx,
        state.lang
      );
      if (refreshedStep) {
        state.activeAiStep = refreshedStep;
      }
    }

    if (cellRefs.length === 81) {
      renderAll();
    }
    if (state.lastClearSummary) {
      renderClearModalContent();
    }
  }

  /* ==========================================================================
     10. Cell-Anchored IME Input & Player Actions
     ========================================================================== */

  function normalizeImeChars(raw) {
    return String(raw || '')
      .replace(/\u200b/g, '')
      .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
      .replace(/[ｍＭ]/g, 'm')
      .trim();
  }

  function syncImeInputPosition() {
    if (!dom.cellImeInput) return;
    const idx = state.selectedIdx >= 0 ? state.selectedIdx : 0;
    dom.cellImeInput.dataset.row = String(CELL_ROW[idx]);
    dom.cellImeInput.dataset.col = String(CELL_COL[idx]);
    dom.cellImeInput.setAttribute('aria-label', t('ime_input_aria', { coord: coordText(idx, state.lang) }));
  }

  function resetImeInputBuffer() {
    if (!dom.cellImeInput || state.imeComposing) return;
    dom.cellImeInput.value = IME_SENTINEL;
    try {
      dom.cellImeInput.setSelectionRange(1, 1);
    } catch (_err) {
      // Ignore selection range errors on non-focused inputs
    }
  }

  function focusCellIme() {
    if (!dom.cellImeInput || state.isCleared) return;
    syncImeInputPosition();
    if (!state.imeComposing && dom.cellImeInput.value !== IME_SENTINEL) {
      resetImeInputBuffer();
    }
    try {
      dom.cellImeInput.focus({ preventScroll: true });
    } catch (_err) {
      dom.cellImeInput.focus();
    }
  }

  function processImeCommittedText(cleanedText, targetCellIdx = -1) {
    if (!cleanedText) return;
    if (targetCellIdx >= 0 && targetCellIdx < 81) {
      state.selectedIdx = targetCellIdx;
    }
    const lastChar = cleanedText[cleanedText.length - 1];
    if (lastChar >= '1' && lastChar <= '9') {
      handleNumberInput(Number(lastChar));
    } else if (lastChar === '0') {
      handleEraseCell();
    } else if (lastChar.toLowerCase() === 'm') {
      toggleMemoMode();
    }
  }

  function selectCell(idx, focusIme = false) {
    if (idx < 0 || idx >= 81) return;
    state.selectedIdx = idx;
    renderBoard();
    if (focusIme) {
      focusCellIme();
    }
  }

  function removePeerMemosForDigit(centerIdx, digit) {
    const bit = 1 << digit;
    for (const peerIdx of PEER_CELLS[centerIdx]) {
      state.memos[peerIdx] &= ~bit;
    }
  }

  function handleNumberInput(digit, forceConfirmMode = false) {
    if (state.isCleared || digit < 1 || digit > 9) return;
    const idx = state.selectedIdx;
    if (idx < 0 || state.givens[idx] === 1) return;

    state.wrongCheckCells.clear();
    const useMemo = state.memoMode && !forceConfirmMode;

    if (useMemo) {
      if (state.board[idx] !== 0) return;
      pushUndoSnapshot();
      state.memos[idx] ^= 1 << digit;
      clearAiStepHighlight(true);
      sound.playMemo();
      renderAll();
      return;
    }

    pushUndoSnapshot();
    if (state.board[idx] === digit) {
      state.board[idx] = 0;
      sound.playErase();
    } else {
      state.board[idx] = digit;
      state.memos[idx] = 0;
      state.justEnteredIdx = idx;
      if (state.autoCleanMemo) {
        removePeerMemosForDigit(idx, digit);
      }
    }

    clearAiStepHighlight(true);
    const prevConflictHadIdx = state.conflicts.has(idx);
    recomputeConflicts();

    if (state.board[idx] !== 0 && state.conflicts.has(idx)) {
      if (!prevConflictHadIdx) state.mistakesCount++;
      sound.playError();
    } else if (state.board[idx] !== 0) {
      sound.playDigit(digit);
    }

    renderAll();
    checkVictoryCondition();
  }

  function handleEraseCell() {
    if (state.isCleared) return;
    const idx = state.selectedIdx;
    if (idx < 0 || state.givens[idx] === 1) return;
    if (state.board[idx] === 0 && state.memos[idx] === 0) return;

    pushUndoSnapshot();
    state.board[idx] = 0;
    state.memos[idx] = 0;
    state.wrongCheckCells.delete(idx);
    clearAiStepHighlight(true);
    recomputeConflicts();
    sound.playErase();
    renderAll();
  }

  function toggleMemoMode() {
    state.memoMode = !state.memoMode;
    sound.playModeToggle(state.memoMode);
    renderStatusAndPad();
  }

  function handleBoardCheck() {
    if (state.isCleared) return;
    state.wrongCheckCells.clear();

    let filledUserCount = 0;
    for (let i = 0; i < 81; i++) {
      if (state.givens[i] === 1 || state.board[i] === 0) continue;
      filledUserCount++;
      if (state.conflicts.has(i) || state.board[i] !== state.solution[i]) {
        state.wrongCheckCells.add(i);
      }
    }

    clearAiStepHighlight(false);

    if (filledUserCount === 0) {
      state.panelNotice = { kind: 'check_empty' };
      renderAll();
      return;
    }

    if (state.wrongCheckCells.size > 0) {
      state.mistakesCount += state.wrongCheckCells.size;
      state.panelNotice = { kind: 'check_err', count: state.wrongCheckCells.size };
      sound.playError();
    } else {
      state.panelNotice = { kind: 'check_ok', count: filledUserCount };
      sound.playCheckOk();
    }

    renderAll();
  }

  function handleAutoOrganizeMemos() {
    if (state.isCleared) return;
    const cands = computeCandidateMasks(state.board);
    pushUndoSnapshot();
    for (let i = 0; i < 81; i++) {
      state.memos[i] = state.board[i] === 0 ? cands[i] : 0;
    }
    state.wrongCheckCells.clear();
    clearAiStepHighlight(false);
    state.panelNotice = { kind: 'auto_memo' };
    sound.playMemo();
    renderAll();
  }

  function triggerAiExplanation() {
    if (state.isCleared) return;
    state.wrongCheckCells.clear();

    const step = analyzeNextLogicalStep(
      state.board,
      state.givens,
      state.solution,
      state.memos,
      state.selectedIdx,
      state.lang
    );

    if (!step) {
      state.activeAiStep = null;
      state.panelNotice = { kind: 'board_full' };
      renderAll();
      return;
    }

    state.activeAiStep = step;
    state.aiUsedCount++;

    if (step.targetCells && step.targetCells.length > 0) {
      state.selectedIdx = step.targetCells[0];
    }

    sound.playAiExplain();
    renderAll();

    let remaining = 0;
    for (let i = 0; i < 81; i++) {
      if (state.board[i] === 0) remaining++;
    }
    Analytics.track('ai_explain_used', {
      difficulty: state.difficulty,
      rule_type: step.ruleType,
      remaining_cells: remaining,
      language: state.lang
    });
  }

  function applyActiveAiStep() {
    if (state.isCleared || !state.activeAiStep || !state.activeAiStep.action) return;
    const step = state.activeAiStep;
    const act = step.action;

    pushUndoSnapshot();

    if (act.type === 'place_digit') {
      state.board[act.idx] = act.digit;
      state.memos[act.idx] = 0;
      state.selectedIdx = act.idx;
      state.justEnteredIdx = act.idx;
      if (state.autoCleanMemo) {
        removePeerMemosForDigit(act.idx, act.digit);
      }
      sound.playDigit(act.digit);
      state.panelNotice = { kind: 'applied_place', idx: act.idx, digit: act.digit };
    } else if (act.type === 'clear_cell') {
      state.board[act.idx] = 0;
      state.selectedIdx = act.idx;
      sound.playErase();
      state.panelNotice = { kind: 'applied_clear', idx: act.idx };
    } else if (act.type === 'populate_all_memos') {
      for (let i = 0; i < 81; i++) {
        if (state.board[i] === 0 && state.memos[i] === 0) {
          state.memos[i] = act.baseCands[i];
        }
      }
      state.selectedIdx = act.focusIdx;
      sound.playMemo();
      state.panelNotice = { kind: 'applied_all_memos' };
    } else if (act.type === 'apply_pair_narrowing') {
      for (let i = 0; i < 81; i++) {
        if (state.board[i] === 0 && state.memos[i] === 0) {
          state.memos[i] = act.baseCands[i];
        }
      }
      const insight = act.pairInsight;
      for (const [cellIdx, digits] of insight.elimMap.entries()) {
        for (const d of digits) {
          state.memos[cellIdx] &= ~(1 << d);
        }
      }
      sound.playMemo();
      state.panelNotice = { kind: 'applied_pair' };
    }

    Analytics.track('ai_explain_applied', {
      difficulty: state.difficulty,
      rule_type: step.ruleType,
      language: state.lang
    });

    clearAiStepHighlight(false);
    recomputeConflicts();
    renderAll();
    checkVictoryCondition();
  }

  /* ==========================================================================
     11. Game Start & Victory Lifecycle
     ========================================================================== */

  function checkVictoryCondition() {
    for (let i = 0; i < 81; i++) {
      if (state.board[i] === 0) return;
    }
    if (state.conflicts.size > 0) return;

    state.isCleared = true;
    stopTimer();
    clearAiStepHighlight(false);
    state.panelNotice = { kind: 'cleared' };

    const { updated, isNewRecord } = recordGameClear(state.difficulty, state.elapsedSec);
    state.lastClearSummary = {
      difficulty: state.difficulty,
      elapsedSec: state.elapsedSec,
      bestTimeSec: updated.bestTimeSec,
      clearCount: updated.clearCount,
      aiUsedCount: state.aiUsedCount,
      mistakesCount: state.mistakesCount,
      isNewRecord
    };

    renderAll();
    renderClearModalContent();
    sound.playClearFanfare();
    dom.clearModal.classList.remove('hidden');

    Analytics.track('game_clear', {
      difficulty: state.difficulty,
      clear_time_sec: state.elapsedSec,
      ai_used_count: state.aiUsedCount,
      mistakes_count: state.mistakesCount,
      is_best_record: isNewRecord,
      language: state.lang
    });
    if (window.ScoreAPI && state.elapsedSec >= 10) {
      window.ScoreAPI.recordAndNotify({
        gameId: 'sudoku',
        score: state.elapsedSec,
        order: 'asc',
        meta: {
          difficulty: state.difficulty,
          aiUsed: state.aiUsedCount,
          mistakes: state.mistakesCount
        }
      });
    }
  }

  function startNewGame(diffKey) {
    const validDiff = DIFFICULTY_CONFIG[diffKey] ? diffKey : state.difficulty;
    state.difficulty = validDiff;
    dom.difficultySelect.value = validDiff;
    savePreferences();

    const { puzzle, solution } = generatePuzzle(validDiff);
    state.puzzle = puzzle;
    state.solution = solution;
    state.board = Int8Array.from(puzzle);
    state.givens = new Uint8Array(81);
    state.memos = new Uint16Array(81);

    let firstEmpty = -1;
    let clueCount = 0;
    for (let i = 0; i < 81; i++) {
      if (puzzle[i] !== 0) {
        state.givens[i] = 1;
        clueCount++;
      } else if (firstEmpty === -1) {
        firstEmpty = i;
      }
    }

    state.selectedIdx = firstEmpty >= 0 ? firstEmpty : 0;
    state.undoStack = [];
    state.conflicts.clear();
    state.wrongCheckCells.clear();
    state.isCleared = false;
    state.isPaused = false;
    state.elapsedSec = 0;
    state.aiUsedCount = 0;
    state.mistakesCount = 0;
    state.justEnteredIdx = -1;
    state.lastClearSummary = null;

    dom.clearModal.classList.add('hidden');
    clearAiStepHighlight(true);
    renderAll();
    startTimer();

    Analytics.track('game_start', {
      difficulty: validDiff,
      clue_count: clueCount,
      language: state.lang
    });
  }

  /* ==========================================================================
     12. Theme, Language, Audio & Input Event Listeners
     ========================================================================== */

  function applyTheme(themeName) {
    const allowed = ['light', 'dark', 'wafu'];
    const target = allowed.includes(themeName) ? themeName : 'light';
    document.body.dataset.theme = target;

    for (const btn of dom.themeBtns) {
      const active = btn.dataset.themeValue === target;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    savePreferences();
  }

  function updateSoundButtonUI() {
    dom.soundToggleBtn.textContent = sound.enabled ? '🔊' : '🔇';
    dom.soundToggleBtn.setAttribute('aria-pressed', String(sound.enabled));
  }

  function bindEvents() {
    // Clicking any cell selects it and focuses the cell-anchored input to show IME
    dom.boardGrid.addEventListener('click', (e) => {
      const cellEl = e.target.closest('.sudoku-cell');
      if (!cellEl) return;
      const idx = Number(cellEl.dataset.index);
      if (Number.isInteger(idx)) {
        selectCell(idx, true);
      }
    });

    // Direct tap/focus on the cell-anchored IME overlay keeps selection & buffer ready
    if (dom.cellImeInput) {
      dom.cellImeInput.addEventListener('focus', () => {
        if (!state.imeComposing) {
          resetImeInputBuffer();
        }
        renderBoard();
      });

      dom.cellImeInput.addEventListener('click', () => {
        focusCellIme();
      });

      dom.cellImeInput.addEventListener('compositionstart', () => {
        state.imeComposing = true;
        state.imeTargetIdx = state.selectedIdx;
        dom.cellImeInput.classList.add('is-composing');
      });

      dom.cellImeInput.addEventListener('compositionend', (e) => {
        const targetIdx = state.imeTargetIdx >= 0 ? state.imeTargetIdx : state.selectedIdx;
        state.imeComposing = false;
        state.imeTargetIdx = -1;
        dom.cellImeInput.classList.remove('is-composing');

        const cleaned = normalizeImeChars(e.data || dom.cellImeInput.value);
        processImeCommittedText(cleaned, targetIdx);
        resetImeInputBuffer();
        syncImeInputPosition();
      });

      dom.cellImeInput.addEventListener('input', (e) => {
        if (state.imeComposing || e.isComposing) return;

        const rawVal = dom.cellImeInput.value;
        const inputType = e.inputType || '';

        if (inputType.startsWith('deleteContent') || rawVal === '') {
          handleEraseCell();
          resetImeInputBuffer();
          return;
        }

        const cleaned = normalizeImeChars(rawVal);
        if (cleaned.length > 0) {
          processImeCommittedText(cleaned, state.selectedIdx);
        }
        resetImeInputBuffer();
      });
    }

    // Keep IME focus intact when pressing top number pad or quick toolbar buttons with mouse
    const preventFocusLoss = (e) => {
      if (e.target.closest('button')) {
        e.preventDefault();
      }
    };
    dom.numberPad.addEventListener('mousedown', preventFocusLoss);
    if (dom.actionToolbar) {
      dom.actionToolbar.addEventListener('mousedown', preventFocusLoss);
    }

    dom.numberPad.addEventListener('click', (e) => {
      const keyBtn = e.target.closest('.num-key');
      if (!keyBtn) return;
      if (keyBtn.dataset.action === 'erase') {
        handleEraseCell();
        return;
      }
      const num = Number(keyBtn.dataset.num);
      if (num >= 1 && num <= 9) {
        handleNumberInput(num);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.isComposing || state.imeComposing || e.keyCode === 229) return;

      if (e.key === 'Escape') {
        if (!dom.clearModal.classList.contains('hidden')) {
          dom.clearModal.classList.add('hidden');
          return;
        }
        if (state.activeAiStep) {
          clearAiStepHighlight(true);
          renderBoard();
          return;
        }
      }

      const isImeTarget = dom.cellImeInput && e.target === dom.cellImeInput;
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (!isImeTarget && (tag === 'select' || tag === 'input' || tag === 'textarea')) return;
      if (!dom.clearModal.classList.contains('hidden')) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        performUndo();
        return;
      }

      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMemoMode();
        resetImeInputBuffer();
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const cur = state.selectedIdx >= 0 ? state.selectedIdx : 40;
        let r = CELL_ROW[cur];
        let c = CELL_COL[cur];
        if (e.key === 'ArrowUp') r = (r + 8) % 9;
        if (e.key === 'ArrowDown') r = (r + 1) % 9;
        if (e.key === 'ArrowLeft') c = (c + 8) % 9;
        if (e.key === 'ArrowRight') c = (c + 1) % 9;
        const keepIme = document.activeElement === dom.cellImeInput;
        selectCell(r * 9 + c, keepIme);
        return;
      }

      if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleNumberInput(Number(e.key));
        resetImeInputBuffer();
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleEraseCell();
        resetImeInputBuffer();
      }
    });

    dom.memoToggleBtn.addEventListener('click', toggleMemoMode);
    dom.undoBtn.addEventListener('click', performUndo);
    dom.checkBtn.addEventListener('click', handleBoardCheck);
    dom.autoMemoBtn.addEventListener('click', handleAutoOrganizeMemos);

    dom.autoCleanCheckbox.addEventListener('change', () => {
      state.autoCleanMemo = dom.autoCleanCheckbox.checked;
      savePreferences();
    });

    dom.aiExplainBtn.addEventListener('click', triggerAiExplanation);
    dom.aiApplyBtn.addEventListener('click', applyActiveAiStep);
    dom.aiClearHighlightBtn.addEventListener('click', () => {
      clearAiStepHighlight(true);
      renderBoard();
    });

    dom.difficultySelect.addEventListener('change', () => {
      startNewGame(dom.difficultySelect.value);
    });

    const bindBtn =
      window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
        ? window.PAudioUI.bindAction
        : (el, fn) => el && el.addEventListener('click', fn);

    bindBtn(dom.newGameBtn, () => {
      startNewGame(dom.difficultySelect.value);
    });

    if (dom.langToggleBtn) {
      bindBtn(
        dom.langToggleBtn,
        () => {
          const nextLang = state.lang === 'ja' ? 'en' : 'ja';
          applyLanguage(nextLang, true);
          sound.playModeToggle(nextLang === 'en');
        },
        { cooldownMs: 180 }
      );
    }

    for (const btn of dom.themeBtns) {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.themeValue);
      });
    }

    bindBtn(
      dom.soundToggleBtn,
      () => {
        sound.enabled = !sound.enabled;
        updateSoundButtonUI();
        if (sound.enabled) sound.playModeToggle(true);
        savePreferences();
      },
      { cooldownMs: 180 }
    );

    bindBtn(dom.modalNextGameBtn, () => {
      startNewGame(state.difficulty);
    });

    dom.modalCloseBtn.addEventListener('click', () => {
      dom.clearModal.classList.add('hidden');
    });

    dom.clearModal.addEventListener('click', (e) => {
      if (e.target === dom.clearModal) {
        dom.clearModal.classList.add('hidden');
      }
    });

    document.addEventListener('visibilitychange', () => {
      state.isPaused = document.hidden;
    });
  }

  /* ==========================================================================
     13. Bootstrap
     ========================================================================== */

  function initApp() {
    Analytics.init(state.lang);

    if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
      window.PAudioUI.bindPortalBackLinks('sudoku');
    }

    if (prefs.soundEnabled === false && (!sudokuStore || sudokuStore.getString('sound_enabled', '') === '')) {
      sound.enabled = false;
    }
    updateSoundButtonUI();

    dom.autoCleanCheckbox.checked = state.autoCleanMemo;
    applyTheme(prefs.theme);

    buildBoardDom();
    resetImeInputBuffer();
    applyLanguage(state.lang, false);
    bindEvents();

    if (window.I18N && typeof window.I18N.onChange === 'function') {
      window.I18N.onChange((newLang) => {
        if (newLang && newLang !== state.lang) {
          applyLanguage(newLang, false);
        }
      }, false);
    }

    Analytics.track('app_loaded', {
      initial_difficulty: state.difficulty,
      theme: document.body.dataset.theme,
      language: state.lang
    });

    startNewGame(state.difficulty);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
