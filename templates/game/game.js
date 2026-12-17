'use strict';

(function () {
  // TODO: 新規ゲームのID・計測名・スコア並び順へ書き換える
  const GAME_ID = 'sample_game';
  const TRACK_GAME_NAME = 'sample_game';
  const SCORE_ORDER = 'desc'; // 最大値型は 'desc'、最短タイム・最少手数型は 'asc'

  const DICT = {
    ja: {
      page_title: 'サンプルゲーム - Browser Game Collection',
      meta_desc: '新規ゲームの日本語説明文。',
      portal_back: '← ポータルへ戻る',
      app_title: 'サンプルゲーム',
      app_subtitle: 'テンプレート',
      sound_toggle_aria: '効果音の切り替え',
      rules_btn: 'ルール',
      rules_title: '遊び方・ルール',
      rule_1: 'ルール説明1をここに記載します。',
      rule_2: 'ルール説明2をここに記載します。',
      close_btn: '閉じる',
      difficulty_label: '難易度',
      diff_easy: '初級',
      diff_normal: '中級',
      diff_hard: '上級',
      score_label: 'スコア',
      best_label: 'ベスト',
      reset_btn: '新規ゲーム',
      play_again: 'もう一度遊ぶ',
      status_ready: 'ゲーム開始の準備ができました（難易度: {diff}）',
      gameover_win: 'ゲームクリア！',
      gameover_lose: 'ゲーム終了',
      gameover_sub: 'お疲れさまでした！記録をランキングへ保存しました。'
    },
    en: {
      page_title: 'Sample Game - Browser Game Collection',
      meta_desc: 'English description of the new game.',
      portal_back: '← Back to Portal',
      app_title: 'Sample Game',
      app_subtitle: 'Starter Template',
      sound_toggle_aria: 'Toggle sound effects',
      rules_btn: 'Rules',
      rules_title: 'How to Play',
      rule_1: 'Describe rule 1 here.',
      rule_2: 'Describe rule 2 here.',
      close_btn: 'Close',
      difficulty_label: 'Difficulty',
      diff_easy: 'Easy',
      diff_normal: 'Normal',
      diff_hard: 'Hard',
      score_label: 'Score',
      best_label: 'Best',
      reset_btn: 'New Game',
      play_again: 'Play Again',
      status_ready: 'Ready to play (Difficulty: {diff})',
      gameover_win: 'Stage Clear!',
      gameover_lose: 'Game Over',
      gameover_sub: 'Great run! Your score has been recorded.'
    }
  };

  const store = window.PStorage ? window.PStorage.namespace(GAME_ID) : null;
  const sound = window.PAudioUI
    ? window.PAudioUI.createSoundManager({ gameId: GAME_ID })
    : null;

  const dom = {
    difficultySelect: document.getElementById('difficulty-select'),
    scoreValue: document.getElementById('score-value'),
    bestValue: document.getElementById('best-value'),
    statusBanner: document.getElementById('status-banner'),
    rulesToggleBtn: document.getElementById('rules-toggle-btn'),
    rulesPanel: document.getElementById('rules-panel'),
    rulesCloseBtn: document.getElementById('rules-close-btn'),
    resetBtn: document.getElementById('reset-btn'),
    gameoverModal: document.getElementById('gameover-modal'),
    gameoverTitle: document.getElementById('gameover-title'),
    gameoverSubtitle: document.getElementById('gameover-subtitle'),
    finalScoreValue: document.getElementById('final-score-value'),
    finalBestValue: document.getElementById('final-best-value'),
    modalReplayBtn: document.getElementById('modal-replay-btn'),
    modalCloseBtn: document.getElementById('modal-close-btn')
  };

  const state = {
    difficulty: store
      ? store.getEnum('difficulty', ['easy', 'normal', 'hard'], 'normal')
      : 'normal',
    score: 0,
    best: store ? store.getNumber('best_score', 0) : 0,
    isBusy: false,
    isGameOver: false,
    lastWon: false
  };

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
      window.PAudioUI.bindAction(el, handler, { cooldownMs: cooldownMs || 260 });
    } else {
      el.addEventListener('click', handler);
    }
  }

  function setRulesOpen(open) {
    if (!dom.rulesPanel || !dom.rulesToggleBtn) return;
    dom.rulesPanel.classList.toggle('hidden', !open);
    dom.rulesToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      track('rules_opened', { difficulty: state.difficulty });
    }
  }

  function renderUI() {
    if (window.I18N && typeof window.I18N.applyDom === 'function') {
      window.I18N.applyDom(DICT);
    }
    if (dom.difficultySelect) {
      dom.difficultySelect.value = state.difficulty;
    }
    if (dom.scoreValue) {
      dom.scoreValue.textContent = String(state.score);
    }
    if (dom.bestValue) {
      dom.bestValue.textContent = String(state.best);
    }
    if (dom.statusBanner) {
      const diffLabel = t('diff_' + state.difficulty);
      dom.statusBanner.textContent = t('status_ready', { diff: diffLabel });
    }
    if (state.isGameOver && dom.gameoverTitle && dom.gameoverSubtitle) {
      dom.gameoverTitle.textContent = t(state.lastWon ? 'gameover_win' : 'gameover_lose');
      dom.gameoverSubtitle.textContent = t('gameover_sub');
      if (dom.finalScoreValue) dom.finalScoreValue.textContent = String(state.score);
      if (dom.finalBestValue) dom.finalBestValue.textContent = String(state.best);
    }
  }

  function startNewGame(trigger) {
    state.score = 0;
    state.isBusy = false;
    state.isGameOver = false;
    state.lastWon = false;

    if (dom.gameoverModal) {
      dom.gameoverModal.classList.add('hidden');
    }

    if (sound) {
      sound.playTone({ freq: 520, endFreq: 660, duration: 0.08, type: 'triangle' });
    }

    track('game_start', {
      difficulty: state.difficulty,
      trigger: trigger || 'init'
    });

    renderUI();
  }

  // TODO: ゲーム終了・クリア時にこの関数を呼び出す
  function finishGame(finalScore, didWin) {
    if (state.isGameOver) return;
    state.isGameOver = true;
    state.lastWon = Boolean(didWin);
    state.score = Number(finalScore) || 0;

    if (store) {
      const updated =
        SCORE_ORDER === 'asc'
          ? store.updateBestLow('best_score', state.score)
          : store.updateBestHigh('best_score', state.score);
      if (updated && updated.best !== null) {
        state.best = updated.best;
      }
    }

    if (sound) {
      sound.playTone({
        freq: didWin ? 660 : 280,
        endFreq: didWin ? 880 : 180,
        duration: 0.18,
        type: 'sine'
      });
    }

    track('game_over', {
      score: state.score,
      result: didWin ? 'win' : 'lose',
      difficulty: state.difficulty
    });

    if (window.ScoreAPI && typeof window.ScoreAPI.recordAndNotify === 'function') {
      window.ScoreAPI.recordAndNotify({
        gameId: GAME_ID,
        score: state.score,
        order: SCORE_ORDER,
        meta: {
          difficulty: state.difficulty,
          result: didWin ? 'win' : 'lose'
        }
      });
    }

    renderUI();
    if (dom.gameoverModal) {
      dom.gameoverModal.classList.remove('hidden');
    }
  }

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
      window.I18N.onChange(renderUI, false);
    }

    if (dom.difficultySelect) {
      dom.difficultySelect.value = state.difficulty;
      dom.difficultySelect.addEventListener('change', function (ev) {
        state.difficulty = ev.target.value;
        if (store) store.setString('difficulty', state.difficulty);
        track('difficulty_change', { difficulty: state.difficulty });
        startNewGame('difficulty_change');
      });
    }

    bindAction(dom.resetBtn, function () {
      startNewGame('reset');
    });

    bindAction(dom.rulesToggleBtn, function () {
      const isHidden = dom.rulesPanel ? dom.rulesPanel.classList.contains('hidden') : true;
      setRulesOpen(isHidden);
    });

    bindAction(dom.rulesCloseBtn, function () {
      setRulesOpen(false);
    });

    bindAction(dom.modalReplayBtn, function () {
      startNewGame('replay');
    });

    bindAction(dom.modalCloseBtn, function () {
      if (dom.gameoverModal) dom.gameoverModal.classList.add('hidden');
    });

    startNewGame('init');
  }

  // デバッグ・開発確認用フック（不要なら削除）
  window.__sampleFinishGame = finishGame;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
