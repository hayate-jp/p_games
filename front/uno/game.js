'use strict';

(function () {
  const GAME_NAME = 'uno';
  const COLORS = ['red', 'yellow', 'green', 'blue'];
  const INITIAL_HAND_SIZE = 7;

  const I18N = {
    ja: {
      page_title: 'UNO（ウノ） - AIガイド付きカードゲーム',
      portal_back: '← ポータルへ戻る',
      app_title: 'UNO',
      app_subtitle: '1人プレイ（vs CPU）',
      rules_btn: 'ルール',
      difficulty_label: 'CPU強さ',
      diff_easy: '初級',
      diff_normal: '中級',
      diff_hard: '上級',
      ai_hint_on: 'AIおすすめガイド: ON',
      ai_hint_off: 'AIおすすめガイド: OFF',
      reset_btn: '新規ゲーム',
      rules_title: 'UNO 簡易ルール',
      close_btn: '閉じる',
      rule_1: '捨て札と「同じ色」または「同じ数字・記号」のカード、あるいはワイルドカードを出せます。',
      rule_2: '1対1対戦では「Skip」「Reverse」どちらも相手をスキップして連続で自分の手番になります。',
      rule_3: '「+2」には「+2」または「+4」を重ね掛け可能。「+4」には「+4」で対抗でき、受け取ると累積枚数を一括ドローします。',
      rule_4: '手札が残り2枚から1枚になるタイミングで「UNO!」ボタンを押しましょう。押し忘れると+2枚のペナルティになります。',
      rule_5: '山札が切れたら捨て札の一番上を残して自動でリシャッフルされます。',
      cpu_name: 'CPU',
      player_name: 'あなた',
      cards_left: '残り',
      cards_unit: '枚',
      active_color_label: '現在の色',
      draw_pile_label: '山札を引く',
      draw_penalty_label: '+{n}枚引く',
      discard_pile_label: '捨て札',
      ai_hint_badge: '💡 AIおすすめの一手',
      pass_btn: 'パスする',
      pick_color_title: '場色を選択してください',
      pick_color_ai_hint: 'AIおすすめ色: {color}（手札に最も多い色）',
      stat_score: 'スコア',
      stat_turns: 'ターン数',
      stat_difficulty: '難易度',
      stat_remaining: '相手の残り手札',
      play_again: 'もう一度遊ぶ',
      footer_note: 'ドロー重ね掛け(+2/+4)・自動リシャッフル対応',
      turn_counter: 'ターン: {n}',
      turn_player: 'あなたの番',
      turn_cpu: 'CPU思考中...',
      turn_player_stack: 'あなたの番（+{n} 累積中！）',
      turn_player_drawn: '引いたカードを出すかパスできます',
      color_red: '赤',
      color_yellow: '黄',
      color_green: '緑',
      color_blue: '青',
      color_wild: 'ワイルド',
      val_skip: 'スキップ',
      val_reverse: 'リバース',
      val_draw2: '+2',
      val_wild: 'ワイルド',
      val_wild4: '+4 ワイルド',
      action_skip: '{actor}がスキップ！もう一度手番！',
      action_reverse: '{actor}がリバース！もう一度手番！',
      action_draw2: '{actor}が +2！（累積 +{total}）',
      action_wild: '{actor}がワイルドで「{color}」を指定！',
      action_wild4: '{actor}が +4 ワイルド！色は「{color}」（累積 +{total}）',
      action_drew_cards: '{actor}が {n}枚ドローしました',
      action_passed: '{actor}がパスしました',
      action_uno_prompt: '残り1枚！「UNO!」ボタンを今すぐ押してください！',
      action_uno_caught: 'UNO宣言忘れ！ペナルティで +2枚ドロー',
      reshuffle_msg: '山札をリシャッフルしました（{n}枚補充）',
      win_title: 'あなたの勝利！',
      win_subtitle: '見事にすべての手札を出し切りました！',
      lose_title: 'CPUの勝利...',
      lose_subtitle: '次は戦略を練ってリベンジしましょう！',
      hint_card_draw: '山札から引く',
      hint_card_draw_penalty: '山札から +{n}枚受け取る',
      hint_card_pass: 'パスする',
      hint_cpu_turn: 'CPUの手番です。次の展開に備えましょう。',
      hint_game_over: '対局が終了しました。「新規ゲーム」で再戦できます。',
      reason_last_card: 'この1枚を出せば勝利です！',
      reason_stack_draw2: '+2の重ね掛けで攻撃を相手へ返せます（累積 +{next}）。',
      reason_stack_wild4: '+4を重ねて一気に大ダメージを返せます（累積 +{next}）。',
      reason_skip_chain: 'Skipを使って連続で手番を取りましょう。',
      reason_reverse_chain: 'Reverseで相手をスキップし、連続手番を取れます。',
      reason_pressure_draw2: '相手の手札が少ないため、+2で大きく足止めできます。',
      reason_pressure_wild4: '相手の上がりを防ぐため、+4で「{color}」に変えて牽制しましょう。',
      reason_dominant_color: '手札に多い「{color}」に色を揃えられる有利な1枚です。',
      reason_switch_color: '同数字・記号で手札に多い「{color}」へ主導権を切り替えられます。',
      reason_conserve_wild: 'ワイルドカードは終盤まで温存し、まず通常カードで手札を減らすのがおすすめです。',
      reason_use_wild: '出せる色がないためワイルドを使い、「{color}」を指定すると有利です。',
      reason_play_high: '点数の高いカードから先に処理しておくと終盤が安定します。',
      reason_draw_penalty: '返せる+2/+4がないため、山札から累積 +{n}枚を引いて体制を立て直しましょう。',
      reason_draw_none: '今出せるカードがないため、山札から1枚引きましょう。',
      reason_drawn_playable: '引いたカードがそのまま出せます！テンポよく出しましょう。'
    },
    en: {
      page_title: 'UNO - Single Player Card Game with AI Guide',
      portal_back: '← Back to Portal',
      app_title: 'UNO',
      app_subtitle: '1P vs CPU',
      rules_btn: 'Rules',
      difficulty_label: 'CPU Level',
      diff_easy: 'Easy',
      diff_normal: 'Normal',
      diff_hard: 'Hard',
      ai_hint_on: 'AI Hint Guide: ON',
      ai_hint_off: 'AI Hint Guide: OFF',
      reset_btn: 'New Game',
      rules_title: 'Quick UNO Rules',
      close_btn: 'Close',
      rule_1: 'Play a card matching the top discard by color, number, or symbol — or play a Wild card.',
      rule_2: 'In 1v1 play, both Skip and Reverse skip your opponent and give you another turn immediately.',
      rule_3: 'Stack +2 or +4 onto a +2, and +4 onto a +4. If you cannot stack, draw the full accumulated penalty.',
      rule_4: 'Press the "UNO!" button when going from 2 cards to 1 card. Forgetting results in a +2 card penalty.',
      rule_5: 'When the draw pile runs out, the discard pile (except the top card) is automatically reshuffled.',
      cpu_name: 'CPU',
      player_name: 'You',
      cards_left: 'Left:',
      cards_unit: '',
      active_color_label: 'Active Color',
      draw_pile_label: 'Draw Card',
      draw_penalty_label: 'Draw +{n}',
      discard_pile_label: 'Discard',
      ai_hint_badge: '💡 AI Recommended Move',
      pass_btn: 'Pass Turn',
      pick_color_title: 'Choose Active Color',
      pick_color_ai_hint: 'AI Suggests: {color} (most frequent in your hand)',
      stat_score: 'Score',
      stat_turns: 'Turns',
      stat_difficulty: 'Difficulty',
      stat_remaining: 'Opponent Cards Left',
      play_again: 'Play Again',
      footer_note: 'Draw Stacking (+2/+4) • Auto Reshuffle',
      turn_counter: 'Turn: {n}',
      turn_player: 'Your Turn',
      turn_cpu: 'CPU Thinking...',
      turn_player_stack: 'Your Turn (+{n} Stacked!)',
      turn_player_drawn: 'Play the drawn card or Pass',
      color_red: 'Red',
      color_yellow: 'Yellow',
      color_green: 'Green',
      color_blue: 'Blue',
      color_wild: 'Wild',
      val_skip: 'Skip',
      val_reverse: 'Reverse',
      val_draw2: '+2',
      val_wild: 'Wild',
      val_wild4: 'Wild +4',
      action_skip: '{actor} played Skip! Extra turn!',
      action_reverse: '{actor} played Reverse! Extra turn!',
      action_draw2: '{actor} played +2! (Stack +{total})',
      action_wild: '{actor} played Wild → {color}!',
      action_wild4: '{actor} played Wild +4 → {color}! (Stack +{total})',
      action_drew_cards: '{actor} drew {n} card(s)',
      action_passed: '{actor} passed',
      action_uno_prompt: '1 card left! Press "UNO!" now!',
      action_uno_caught: 'Forgot to call UNO! +2 penalty cards',
      reshuffle_msg: 'Deck reshuffled ({n} cards added)',
      win_title: 'You Win!',
      win_subtitle: 'You cleared all your cards first!',
      lose_title: 'CPU Wins',
      lose_subtitle: 'Refine your strategy and try again!',
      hint_card_draw: 'Draw from Deck',
      hint_card_draw_penalty: 'Accept +{n} Penalty',
      hint_card_pass: 'Pass Turn',
      hint_cpu_turn: 'CPU is taking its turn. Prepare your next move.',
      hint_game_over: 'Match finished. Start a New Game to play again.',
      reason_last_card: 'Play this final card to win the game!',
      reason_stack_draw2: 'Stack +2 to bounce the penalty back (+{next} total).',
      reason_stack_wild4: 'Stack Wild +4 to send a massive +{next} penalty back.',
      reason_skip_chain: 'Use Skip to take another turn right away.',
      reason_reverse_chain: 'Use Reverse to skip CPU and take another turn.',
      reason_pressure_draw2: 'CPU is low on cards — disrupt them with +2.',
      reason_pressure_wild4: 'Stop CPU from winning with Wild +4 and switch to {color}.',
      reason_dominant_color: 'Matches your most frequent color ({color}).',
      reason_switch_color: 'Switch the table color to your strongest color ({color}).',
      reason_conserve_wild: 'Save Wild cards for later and shed a regular card first.',
      reason_use_wild: 'No matching color available — play Wild and choose {color}.',
      reason_play_high: 'Shed high-value cards early for a safer endgame.',
      reason_draw_penalty: 'No stackable card in hand — draw +{n} to recover.',
      reason_draw_none: 'No playable card right now — draw 1 card from the deck.',
      reason_drawn_playable: 'Your drawn card is playable — put it down now!'
    }
  };

  /* -------------------- GA4 Safe Analytics -------------------- */
  const Analytics = (function () {
    let initialized = false;
    let fallbackId = null;

    function parseIniMeasurementId(text) {
      const lines = String(text || '').split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('#') || line.startsWith(';')) continue;
        const eq = line.indexOf('=');
        if (eq === -1) continue;
        const key = line.slice(0, eq).trim().toLowerCase();
        const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '').split(/[;#]/)[0].trim();
        if (
          (key === 'ga4_measurement_id' || key === 'measurement_id' || key === 'ga4_id') &&
          /^G-[A-Z0-9]{4,}$/i.test(val) &&
          val.toUpperCase() !== 'G-XXXXXXXXXX'
        ) {
          return val;
        }
      }
      return '';
    }

    function tryFallbackConfig() {
      try {
        if (window.location && window.location.protocol === 'file:') return;
        if (typeof fetch !== 'function') return;
        const paths = ['../config.ini', '../../config.ini', './config.ini'];
        let index = 0;
        function next() {
          if (index >= paths.length || fallbackId) return;
          const url = paths[index++];
          fetch(url, { cache: 'no-store' })
            .then(function (res) {
              return res.ok ? res.text() : '';
            })
            .then(function (txt) {
              const id = parseIniMeasurementId(txt);
              if (id) {
                fallbackId = id;
                window.dataLayer = window.dataLayer || [];
                if (typeof window.gtag !== 'function') {
                  window.gtag = function () {
                    window.dataLayer.push(arguments);
                  };
                }
                const s = document.createElement('script');
                s.async = true;
                s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
                document.head.appendChild(s);
                window.gtag('js', new Date());
                window.gtag('config', id, { anonymize_ip: true });
              } else {
                next();
              }
            })
            .catch(function () {
              next();
            });
        }
        next();
      } catch (_err) {
        // Ignore analytics fallback errors
      }
    }

    function init(lang) {
      if (initialized) return;
      initialized = true;
      try {
        if (window.GaTracker && typeof window.GaTracker.init === 'function') {
          window.GaTracker.init({
            gameName: GAME_NAME,
            configPaths: ['../config.ini', '../../config.ini', './config.ini'],
            defaultParams: { game_name: GAME_NAME, language: lang }
          });
          return;
        }
        tryFallbackConfig();
      } catch (_err) {
        // Never block game startup
      }
    }

    function track(eventName, params) {
      try {
        const payload = Object.assign(
          { game_name: GAME_NAME, language: state.lang },
          params || {}
        );
        if (window.GaTracker && typeof window.GaTracker.track === 'function') {
          window.GaTracker.track(eventName, payload);
        } else if (typeof window.gtag === 'function') {
          window.gtag('event', eventName, payload);
        }
      } catch (_err) {
        // Ignore analytics errors
      }
    }

    return { init: init, track: track };
  })();

  /* -------------------- State & DOM -------------------- */
  const state = {
    lang: detectInitialLang(),
    difficulty: 'normal',
    aiHintEnabled: true,
    deck: [],
    discardPile: [],
    playerHand: [],
    cpuHand: [],
    activeColor: 'red',
    currentTurn: 'player',
    pendingDraw: 0,
    pendingDrawType: null,
    hasDrawnThisTurn: false,
    drawnCardId: null,
    playerUnoDeclared: false,
    cpuUnoDeclared: false,
    unoGraceTimer: null,
    unoGracePendingNext: null,
    pendingWildCardId: null,
    turnCount: 0,
    isAnimating: false,
    gameOver: false,
    winner: null,
    sessionId: 0,
    lastHint: null,
    actionBannerTimer: null,
    reshuffleToastTimer: null,
    cutinTimer: null
  };

  const dom = {
    gameTable: document.getElementById('game-table'),
    cpuArea: document.getElementById('cpu-area'),
    cpuHand: document.getElementById('cpu-hand'),
    cpuCount: document.getElementById('cpu-count'),
    cpuDiffBadge: document.getElementById('cpu-difficulty-badge'),
    cpuUnoBadge: document.getElementById('cpu-uno-badge'),
    drawPile: document.getElementById('draw-pile'),
    drawPileCount: document.getElementById('draw-pile-count'),
    drawPileLabel: document.getElementById('draw-pile-label'),
    stackPenaltyBadge: document.getElementById('stack-penalty-badge'),
    discardPile: document.getElementById('discard-pile'),
    activeColorIndicator: document.getElementById('active-color-indicator'),
    activeColorName: document.getElementById('active-color-name'),
    turnIndicator: document.getElementById('turn-indicator'),
    actionBanner: document.getElementById('action-banner'),
    playerHand: document.getElementById('player-hand'),
    playerCount: document.getElementById('player-count'),
    playerUnoBadge: document.getElementById('player-uno-badge'),
    unoBtn: document.getElementById('uno-btn'),
    passBtn: document.getElementById('pass-btn'),
    colorPickerModal: document.getElementById('color-picker-modal'),
    colorPickerHint: document.getElementById('color-picker-hint'),
    aiHintToggle: document.getElementById('ai-hint-toggle'),
    aiHintToggleLabel: document.getElementById('ai-hint-toggle-label'),
    aiHintPanel: document.getElementById('ai-hint-panel'),
    aiHintCardLabel: document.getElementById('ai-hint-card-label'),
    aiHintReason: document.getElementById('ai-hint-reason'),
    difficultySelect: document.getElementById('difficulty-select'),
    langToggleBtn: document.getElementById('lang-toggle-btn'),
    resetBtn: document.getElementById('reset-btn'),
    rulesToggleBtn: document.getElementById('rules-toggle-btn'),
    rulesPanel: document.getElementById('rules-panel'),
    rulesCloseBtn: document.getElementById('rules-close-btn'),
    unoCutin: document.getElementById('uno-cutin'),
    unoCutinActor: document.getElementById('uno-cutin-actor'),
    reshuffleToast: document.getElementById('reshuffle-toast'),
    reshuffleToastText: document.getElementById('reshuffle-toast-text'),
    turnCounterText: document.getElementById('turn-counter-text'),
    gameoverModal: document.getElementById('gameover-modal'),
    gameoverIcon: document.getElementById('gameover-icon'),
    gameoverTitle: document.getElementById('gameover-title'),
    gameoverSubtitle: document.getElementById('gameover-subtitle'),
    statScoreValue: document.getElementById('stat-score-value'),
    statTurnsValue: document.getElementById('stat-turns-value'),
    statDiffValue: document.getElementById('stat-diff-value'),
    statRemainingValue: document.getElementById('stat-remaining-value'),
    modalReplayBtn: document.getElementById('modal-replay-btn'),
    modalCloseBtn: document.getElementById('modal-close-btn')
  };

  /* -------------------- i18n Helpers -------------------- */
  function detectInitialLang() {
    const navLang = (navigator.language || navigator.userLanguage || 'ja').toLowerCase();
    return navLang.startsWith('en') ? 'en' : 'ja';
  }

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.ja;
    let text = dict[key] !== undefined ? dict[key] : (I18N.ja[key] || key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return text;
  }

  function getColorLabel(color) {
    return t('color_' + color);
  }

  function getDifficultyLabel(diff) {
    return t('diff_' + diff);
  }

  function getCardDisplaySymbol(value) {
    if (value === 'skip') return '⊘';
    if (value === 'reverse') return '⇄';
    if (value === 'draw2') return '+2';
    if (value === 'wild') return 'WILD';
    if (value === 'wild4') return '+4';
    return String(value);
  }

  function getCardCornerSymbol(value) {
    if (value === 'skip') return '⊘';
    if (value === 'reverse') return '⇄';
    if (value === 'draw2') return '+2';
    if (value === 'wild') return 'W';
    if (value === 'wild4') return '+4';
    return String(value);
  }

  function getCardName(card) {
    if (!card) return '';
    if (card.color === 'wild') {
      return t('val_' + card.value);
    }
    const colorName = getColorLabel(card.color);
    const valName = ['skip', 'reverse', 'draw2'].indexOf(card.value) !== -1
      ? t('val_' + card.value)
      : String(card.value);
    return state.lang === 'ja' ? colorName + 'の ' + valName : colorName + ' ' + valName;
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.body.dataset.lang = state.lang;
    document.title = t('page_title');

    const nodes = document.querySelectorAll('[data-i18n]');
    for (let i = 0; i < nodes.length; i++) {
      const key = nodes[i].getAttribute('data-i18n');
      if (key) {
        nodes[i].textContent = t(key);
      }
    }

    dom.aiHintToggleLabel.textContent = state.aiHintEnabled ? t('ai_hint_on') : t('ai_hint_off');
    dom.cpuDiffBadge.textContent = getDifficultyLabel(state.difficulty);
    renderAll();
  }

  /* -------------------- Deck & Rules Engine -------------------- */
  function createStandardDeck() {
    const cards = [];
    let seq = 1;
    for (let c = 0; c < COLORS.length; c++) {
      const color = COLORS[c];
      cards.push({ id: 'uno-' + seq++, color: color, value: '0' });
      for (let n = 1; n <= 9; n++) {
        cards.push({ id: 'uno-' + seq++, color: color, value: String(n) });
        cards.push({ id: 'uno-' + seq++, color: color, value: String(n) });
      }
      const actions = ['skip', 'reverse', 'draw2'];
      for (let a = 0; a < actions.length; a++) {
        cards.push({ id: 'uno-' + seq++, color: color, value: actions[a] });
        cards.push({ id: 'uno-' + seq++, color: color, value: actions[a] });
      }
    }
    for (let w = 0; w < 4; w++) {
      cards.push({ id: 'uno-' + seq++, color: 'wild', value: 'wild' });
      cards.push({ id: 'uno-' + seq++, color: 'wild', value: 'wild4' });
    }
    return cards;
  }

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = array[i];
      array[i] = array[j];
      array[j] = tmp;
    }
    return array;
  }

  function getTopDiscard() {
    return state.discardPile.length > 0
      ? state.discardPile[state.discardPile.length - 1]
      : null;
  }

  function canPlayCard(card) {
    if (!card) return false;
    const top = getTopDiscard();
    if (!top) return true;

    if (state.pendingDraw > 0) {
      if (state.pendingDrawType === 'draw2') {
        return card.value === 'draw2' || card.value === 'wild4';
      }
      if (state.pendingDrawType === 'wild4') {
        return card.value === 'wild4';
      }
    }

    if (card.color === 'wild') return true;
    if (card.color === state.activeColor) return true;
    if (card.value === top.value) return true;
    return false;
  }

  function getPlayableCards(hand, restrictCardId) {
    return hand.filter(function (card) {
      if (restrictCardId && card.id !== restrictCardId) return false;
      return canPlayCard(card);
    });
  }

  function sortHand(hand) {
    const colorOrder = { red: 0, yellow: 1, green: 2, blue: 3, wild: 4 };
    const valueOrder = {
      '0': 0, '1': 1, '2': 2, '3': 3, '4': 4,
      '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
      skip: 10, reverse: 11, draw2: 12, wild: 13, wild4: 14
    };
    hand.sort(function (a, b) {
      if (colorOrder[a.color] !== colorOrder[b.color]) {
        return colorOrder[a.color] - colorOrder[b.color];
      }
      return valueOrder[a.value] - valueOrder[b.value];
    });
  }

  function reshuffleDiscardIntoDeck() {
    if (state.discardPile.length <= 1) return 0;
    const topCard = state.discardPile.pop();
    const recycled = state.discardPile.splice(0, state.discardPile.length);
    shuffle(recycled);
    state.deck = state.deck.concat(recycled);
    state.discardPile.push(topCard);

    triggerReshuffleVisual(recycled.length);
    return recycled.length;
  }

  function drawOneCardFromDeck() {
    if (state.deck.length === 0) {
      const added = reshuffleDiscardIntoDeck();
      if (added === 0) return null;
    }
    return state.deck.pop() || null;
  }

  /* -------------------- AI Advisor & CPU Strategy -------------------- */
  function countColors(hand, excludeId) {
    const counts = { red: 0, yellow: 0, green: 0, blue: 0 };
    for (let i = 0; i < hand.length; i++) {
      const c = hand[i];
      if (c.id === excludeId) continue;
      if (counts[c.color] !== undefined) {
        counts[c.color]++;
      }
    }
    return counts;
  }

  function pickBestColor(hand, excludeId) {
    const counts = countColors(hand, excludeId);
    let bestColor = COLORS[0];
    let maxCount = -1;
    for (let i = 0; i < COLORS.length; i++) {
      const col = COLORS[i];
      if (counts[col] > maxCount) {
        maxCount = counts[col];
        bestColor = col;
      }
    }
    return bestColor;
  }

  function getCardPointValue(card) {
    if (card.color === 'wild') return 50;
    if (card.value === 'skip' || card.value === 'reverse' || card.value === 'draw2') return 20;
    return parseInt(card.value, 10) || 0;
  }

  function evaluateMoveForActor(hand, opponentCount, restrictCardId) {
    const playable = getPlayableCards(hand, restrictCardId);
    const colorCounts = countColors(hand, null);
    const hasWild = hand.some(function (c) { return c.color === 'wild'; });
    const hasNonWildPlayable = playable.some(function (c) { return c.color !== 'wild'; });

    if (playable.length === 0) {
      if (state.pendingDraw > 0) {
        return {
          action: 'draw',
          card: null,
          bestColor: null,
          reasonKey: 'reason_draw_penalty',
          reasonVars: { n: state.pendingDraw }
        };
      }
      return {
        action: 'draw',
        card: null,
        bestColor: null,
        reasonKey: 'reason_draw_none',
        reasonVars: {}
      };
    }

    let best = null;

    for (let i = 0; i < playable.length; i++) {
      const card = playable[i];
      const remainingAfter = hand.length - 1;
      const bestWildColor = pickBestColor(hand, card.id);
      let score = 0;
      let reasonKey = 'reason_play_high';
      let reasonVars = {};

      if (remainingAfter === 0) {
        score = 1000;
        reasonKey = 'reason_last_card';
      } else if (state.pendingDraw > 0) {
        if (card.value === 'draw2') {
          score = 260 + colorCounts[card.color] * 5;
          reasonKey = 'reason_stack_draw2';
          reasonVars = { next: state.pendingDraw + 2 };
        } else if (card.value === 'wild4') {
          score = 220;
          reasonKey = 'reason_stack_wild4';
          reasonVars = { next: state.pendingDraw + 4 };
        }
      } else {
        const cardColorFreq = card.color === 'wild' ? 0 : (colorCounts[card.color] || 0);
        const currentColorFreq = colorCounts[state.activeColor] || 0;

        if (card.value === 'skip' || card.value === 'reverse') {
          score = 135 + cardColorFreq * 10 + (opponentCount <= 2 ? 35 : 0);
          reasonKey = card.value === 'skip' ? 'reason_skip_chain' : 'reason_reverse_chain';
        } else if (card.value === 'draw2') {
          score = 125 + cardColorFreq * 8 + (opponentCount <= 2 ? 60 : 15);
          reasonKey = opponentCount <= 3 ? 'reason_pressure_draw2' : 'reason_dominant_color';
          reasonVars = { color: getColorLabel(card.color) };
        } else if (card.color === 'wild') {
          if (card.value === 'wild4') {
            score = hasNonWildPlayable
              ? (opponentCount <= 2 ? 150 : 45)
              : 115;
            reasonKey = opponentCount <= 2 ? 'reason_pressure_wild4' : 'reason_use_wild';
            reasonVars = { color: getColorLabel(bestWildColor) };
          } else {
            score = hasNonWildPlayable ? 38 : 110;
            reasonKey = 'reason_use_wild';
            reasonVars = { color: getColorLabel(bestWildColor) };
          }
        } else {
          // Regular number card
          score = 70 + cardColorFreq * 14 + getCardPointValue(card) * 1.4;
          if (card.color !== state.activeColor && cardColorFreq > currentColorFreq) {
            score += 24;
            reasonKey = 'reason_switch_color';
            reasonVars = { color: getColorLabel(card.color) };
          } else if (hasWild && hasNonWildPlayable && remainingAfter >= 2) {
            score += 10;
            if (cardColorFreq >= 2) {
              reasonKey = 'reason_dominant_color';
              reasonVars = { color: getColorLabel(card.color) };
            } else {
              reasonKey = 'reason_conserve_wild';
            }
          } else if (cardColorFreq >= 2) {
            reasonKey = 'reason_dominant_color';
            reasonVars = { color: getColorLabel(card.color) };
          } else {
            reasonKey = 'reason_play_high';
          }
        }

        if (restrictCardId && card.id === restrictCardId) {
          reasonKey = 'reason_drawn_playable';
        }
      }

      if (!best || score > best.score) {
        best = {
          action: 'play',
          card: card,
          bestColor: card.color === 'wild' ? bestWildColor : card.color,
          score: score,
          reasonKey: reasonKey,
          reasonVars: reasonVars
        };
      }
    }

    return best;
  }

  function chooseCpuMove() {
    const playable = getPlayableCards(state.cpuHand, null);
    if (playable.length === 0) {
      return { action: 'draw', card: null, chosenColor: null };
    }

    if (state.difficulty === 'easy') {
      // Easy: occasionally misses a stack on +2, otherwise random legal card
      if (state.pendingDraw > 0 && Math.random() < 0.35) {
        return { action: 'draw', card: null, chosenColor: null };
      }
      const chosen = playable[Math.floor(Math.random() * playable.length)];
      const randColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      return {
        action: 'play',
        card: chosen,
        chosenColor: chosen.color === 'wild' ? randColor : chosen.color
      };
    }

    if (state.difficulty === 'normal') {
      // Normal: 70% tactical best, 30% non-wild random
      if (Math.random() < 0.3 && playable.length > 1) {
        const nonWilds = playable.filter(function (c) { return c.color !== 'wild'; });
        const pool = nonWilds.length > 0 ? nonWilds : playable;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        return {
          action: 'play',
          card: chosen,
          chosenColor: chosen.color === 'wild' ? pickBestColor(state.cpuHand, chosen.id) : chosen.color
        };
      }
      const evalNormal = evaluateMoveForActor(state.cpuHand, state.playerHand.length, null);
      return {
        action: evalNormal.action,
        card: evalNormal.card,
        chosenColor: evalNormal.bestColor
      };
    }

    // Hard: full tactical evaluation
    const evalHard = evaluateMoveForActor(state.cpuHand, state.playerHand.length, null);
    return {
      action: evalHard.action,
      card: evalHard.card,
      chosenColor: evalHard.bestColor
    };
  }

  /* -------------------- Visual Animations -------------------- */
  function createCardElement(card, options) {
    const opts = options || {};
    const el = document.createElement(opts.asButton ? 'button' : 'div');
    if (opts.asButton) {
      el.type = 'button';
    }
    el.className = 'uno-card';

    if (opts.faceDown) {
      el.classList.add('card-back');
      el.innerHTML =
        '<span class="card-back-oval"><span class="card-back-logo">UNO</span></span>';
      return el;
    }

    el.dataset.cardId = card.id;
    el.dataset.color = card.color;
    el.dataset.value = card.value;

    const corner = getCardCornerSymbol(card.value);
    const center = getCardDisplaySymbol(card.value);
    const isSymbol = ['skip', 'reverse', 'draw2', 'wild', 'wild4'].indexOf(card.value) !== -1;

    el.innerHTML =
      '<span class="card-oval" aria-hidden="true"></span>' +
      '<span class="card-corner card-corner-tl">' + corner + '</span>' +
      '<span class="card-center' + (isSymbol ? ' is-symbol' : '') + '">' + center + '</span>' +
      '<span class="card-corner card-corner-br">' + corner + '</span>';

    if (opts.aiTag) {
      const tag = document.createElement('span');
      tag.className = 'card-ai-tag';
      tag.textContent = 'AI';
      el.appendChild(tag);
    }

    return el;
  }

  function animateCardFlight(card, fromEl, toEl, faceUp) {
    return new Promise(function (resolve) {
      if (!fromEl || !toEl) {
        resolve();
        return;
      }
      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      if (!fromRect.width || !toRect.width) {
        resolve();
        return;
      }

      const flying = createCardElement(card, { faceDown: !faceUp });
      flying.classList.add('is-flying');
      flying.style.left = fromRect.left + 'px';
      flying.style.top = fromRect.top + 'px';
      flying.style.width = fromRect.width + 'px';
      flying.style.height = fromRect.height + 'px';
      document.body.appendChild(flying);

      const dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
      const dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);
      const midX = dx * 0.5;
      const midY = dy * 0.5 - 46;
      const rot = dx >= 0 ? 12 : -12;

      if (typeof flying.animate === 'function') {
        const anim = flying.animate(
          [
            { transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1 },
            { transform: 'translate(' + midX + 'px, ' + midY + 'px) rotate(' + rot + 'deg) scale(1.08)', opacity: 1, offset: 0.52 },
            { transform: 'translate(' + dx + 'px, ' + dy + 'px) rotate(' + (rot * 0.25) + 'deg) scale(0.98)', opacity: 0.96 }
          ],
          {
            duration: 330,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards'
          }
        );
        anim.onfinish = function () {
          flying.remove();
          resolve();
        };
        anim.oncancel = function () {
          flying.remove();
          resolve();
        };
      } else {
        setTimeout(function () {
          flying.remove();
          resolve();
        }, 200);
      }
    });
  }

  function showActionBanner(text) {
    if (state.actionBannerTimer) {
      clearTimeout(state.actionBannerTimer);
    }
    dom.actionBanner.textContent = text;
    dom.actionBanner.classList.remove('hidden');
    state.actionBannerTimer = setTimeout(function () {
      dom.actionBanner.classList.add('hidden');
    }, 2400);
  }

  function triggerColorFlash() {
    dom.activeColorIndicator.classList.remove('color-flash');
    void dom.activeColorIndicator.offsetWidth;
    dom.activeColorIndicator.classList.add('color-flash');
  }

  function triggerReshuffleVisual(addedCount) {
    dom.drawPile.classList.remove('is-reshuffling');
    void dom.drawPile.offsetWidth;
    dom.drawPile.classList.add('is-reshuffling');

    dom.reshuffleToastText.textContent = t('reshuffle_msg', { n: addedCount });
    dom.reshuffleToast.classList.remove('hidden');
    if (state.reshuffleToastTimer) {
      clearTimeout(state.reshuffleToastTimer);
    }
    state.reshuffleToastTimer = setTimeout(function () {
      dom.reshuffleToast.classList.add('hidden');
      dom.drawPile.classList.remove('is-reshuffling');
    }, 2100);
  }

  function triggerUnoCutin(actor) {
    dom.unoCutinActor.textContent = actor === 'player' ? t('player_name') : t('cpu_name');
    dom.unoCutin.classList.add('hidden');
    void dom.unoCutin.offsetWidth;
    dom.unoCutin.classList.remove('hidden');

    if (state.cutinTimer) {
      clearTimeout(state.cutinTimer);
    }
    state.cutinTimer = setTimeout(function () {
      dom.unoCutin.classList.add('hidden');
    }, 1180);
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  /* -------------------- Rendering -------------------- */
  function renderCpuHand() {
    dom.cpuCount.textContent = String(state.cpuHand.length);
    dom.cpuUnoBadge.classList.toggle('hidden', !(state.cpuHand.length === 1 && state.cpuUnoDeclared));

    dom.cpuHand.innerHTML = '';
    const visibleCount = Math.min(state.cpuHand.length, 16);
    for (let i = 0; i < visibleCount; i++) {
      const mini = document.createElement('div');
      mini.className = 'cpu-card-mini';
      mini.innerHTML = '<span class="cpu-card-mini-oval"><span class="cpu-card-mini-text">UNO</span></span>';
      dom.cpuHand.appendChild(mini);
    }
  }

  function renderPiles() {
    dom.drawPileCount.textContent = String(state.deck.length);

    if (state.pendingDraw > 0) {
      dom.stackPenaltyBadge.textContent = '+' + state.pendingDraw;
      dom.stackPenaltyBadge.classList.remove('hidden');
      dom.drawPileLabel.textContent = t('draw_penalty_label', { n: state.pendingDraw });
    } else {
      dom.stackPenaltyBadge.classList.add('hidden');
      dom.drawPileLabel.textContent = t('draw_pile_label');
    }

    const canDrawNow =
      !state.gameOver &&
      !state.isAnimating &&
      state.currentTurn === 'player' &&
      !state.hasDrawnThisTurn &&
      !state.unoGraceTimer;
    dom.drawPile.disabled = !canDrawNow;

    const recommendDraw =
      state.aiHintEnabled &&
      canDrawNow &&
      state.lastHint &&
      state.lastHint.action === 'draw';
    dom.drawPile.classList.toggle('ai-recommended', Boolean(recommendDraw));

    // Discard pile
    dom.discardPile.innerHTML = '';
    if (state.discardPile.length >= 2) {
      const prev = state.discardPile[state.discardPile.length - 2];
      const underEl = createCardElement(prev);
      underEl.classList.add('discard-under-card');
      underEl.style.transform = 'rotate(-7deg) translate(-4px, 3px)';
      dom.discardPile.appendChild(underEl);
    }
    const top = getTopDiscard();
    if (top) {
      const topEl = createCardElement(top);
      dom.discardPile.appendChild(topEl);
    }
  }

  function renderStatusAndTable() {
    dom.gameTable.dataset.activeColor = state.activeColor;
    dom.gameTable.dataset.turn = state.currentTurn;
    dom.activeColorIndicator.dataset.color = state.activeColor;
    dom.activeColorName.textContent = getColorLabel(state.activeColor);
    dom.turnCounterText.textContent = t('turn_counter', { n: state.turnCount });

    if (state.gameOver) {
      dom.turnIndicator.textContent = state.winner === 'player' ? t('win_title') : t('lose_title');
    } else if (state.currentTurn === 'cpu') {
      dom.turnIndicator.textContent = t('turn_cpu');
    } else if (state.pendingDraw > 0) {
      dom.turnIndicator.textContent = t('turn_player_stack', { n: state.pendingDraw });
    } else if (state.hasDrawnThisTurn) {
      dom.turnIndicator.textContent = t('turn_player_drawn');
    } else {
      dom.turnIndicator.textContent = t('turn_player');
    }
  }

  function renderPlayerControls() {
    dom.playerCount.textContent = String(state.playerHand.length);
    dom.playerUnoBadge.classList.toggle('hidden', !(state.playerHand.length === 1 && state.playerUnoDeclared));

    const showPass =
      !state.gameOver &&
      !state.isAnimating &&
      state.currentTurn === 'player' &&
      state.hasDrawnThisTurn;
    dom.passBtn.classList.toggle('hidden', !showPass);

    const playableNow = getPlayableCards(
      state.playerHand,
      state.hasDrawnThisTurn ? state.drawnCardId : null
    );
    const canPreDeclareUno =
      !state.gameOver &&
      state.currentTurn === 'player' &&
      state.playerHand.length === 2 &&
      playableNow.length > 0 &&
      !state.playerUnoDeclared;
    const canCatchWindowUno =
      !state.gameOver &&
      state.playerHand.length === 1 &&
      !state.playerUnoDeclared;

    dom.unoBtn.disabled = !(canPreDeclareUno || canCatchWindowUno);
    dom.unoBtn.classList.toggle('is-declared', state.playerUnoDeclared && state.playerHand.length <= 2);
  }

  function renderPlayerHand() {
    dom.playerHand.innerHTML = '';

    const count = state.playerHand.length;
    const overlap = count <= 6 ? -8 : count <= 10 ? -20 : count <= 14 ? -30 : -38;
    dom.playerHand.style.setProperty('--hand-overlap', overlap + 'px');

    const isPlayerInteractive =
      !state.gameOver &&
      !state.isAnimating &&
      state.currentTurn === 'player' &&
      !state.unoGraceTimer;

    const restrictId = state.hasDrawnThisTurn ? state.drawnCardId : null;
    const recCardId =
      state.aiHintEnabled &&
      isPlayerInteractive &&
      state.lastHint &&
      state.lastHint.action === 'play' &&
      state.lastHint.card
        ? state.lastHint.card.id
        : null;

    for (let i = 0; i < state.playerHand.length; i++) {
      const card = state.playerHand[i];
      const playable = isPlayerInteractive && (!restrictId || card.id === restrictId) && canPlayCard(card);
      const isRec = recCardId === card.id;

      const cardEl = createCardElement(card, { asButton: true, aiTag: isRec });
      cardEl.setAttribute('role', 'listitem');
      cardEl.setAttribute('aria-label', getCardName(card));

      if (playable) {
        cardEl.classList.add('playable');
        if (isRec) {
          cardEl.classList.add('ai-recommended');
        }
        cardEl.addEventListener('click', function () {
          handlePlayerCardClick(card.id, cardEl);
        });
      } else {
        cardEl.classList.add('unplayable');
        cardEl.disabled = true;
      }

      dom.playerHand.appendChild(cardEl);
    }
  }

  function renderAiHintPanel() {
    dom.aiHintPanel.classList.toggle('hidden', !state.aiHintEnabled);
    if (!state.aiHintEnabled) return;

    if (state.gameOver) {
      dom.aiHintCardLabel.textContent = '-';
      dom.aiHintReason.textContent = t('hint_game_over');
      return;
    }

    if (state.currentTurn === 'cpu') {
      dom.aiHintCardLabel.textContent = t('turn_cpu');
      dom.aiHintReason.textContent = t('hint_cpu_turn');
      return;
    }

    const hint = state.lastHint;
    if (!hint) return;

    if (hint.action === 'play' && hint.card) {
      let label = getCardName(hint.card);
      if (hint.card.color === 'wild' && hint.bestColor) {
        label += ' → ' + getColorLabel(hint.bestColor);
      }
      dom.aiHintCardLabel.textContent = label;
      dom.aiHintReason.textContent = t(hint.reasonKey, hint.reasonVars);
    } else if (hint.action === 'draw') {
      dom.aiHintCardLabel.textContent = state.pendingDraw > 0
        ? t('hint_card_draw_penalty', { n: state.pendingDraw })
        : t('hint_card_draw');
      dom.aiHintReason.textContent = t(hint.reasonKey, hint.reasonVars);
    }
  }

  function updateAiHintState() {
    if (state.gameOver || state.currentTurn !== 'player') {
      state.lastHint = null;
      return;
    }
    const restrictId = state.hasDrawnThisTurn ? state.drawnCardId : null;
    state.lastHint = evaluateMoveForActor(state.playerHand, state.cpuHand.length, restrictId);
  }

  function renderAll() {
    updateAiHintState();
    renderStatusAndTable();
    renderCpuHand();
    renderPiles();
    renderPlayerControls();
    renderPlayerHand();
    renderAiHintPanel();
  }

  /* -------------------- Game Flow -------------------- */
  function clearTimers() {
    if (state.unoGraceTimer) {
      clearTimeout(state.unoGraceTimer);
      state.unoGraceTimer = null;
      state.unoGracePendingNext = null;
    }
  }

  function startNewGame() {
    clearTimers();
    state.sessionId++;
    state.difficulty = dom.difficultySelect.value || 'normal';
    dom.cpuDiffBadge.textContent = getDifficultyLabel(state.difficulty);

    const deck = shuffle(createStandardDeck());
    state.deck = deck;
    state.discardPile = [];
    state.playerHand = [];
    state.cpuHand = [];
    state.pendingDraw = 0;
    state.pendingDrawType = null;
    state.hasDrawnThisTurn = false;
    state.drawnCardId = null;
    state.playerUnoDeclared = false;
    state.cpuUnoDeclared = false;
    state.pendingWildCardId = null;
    state.turnCount = 1;
    state.isAnimating = false;
    state.gameOver = false;
    state.winner = null;
    state.currentTurn = 'player';

    for (let i = 0; i < INITIAL_HAND_SIZE; i++) {
      state.playerHand.push(state.deck.pop());
      state.cpuHand.push(state.deck.pop());
    }
    sortHand(state.playerHand);

    // Ensure starting discard card is a clean number card (0-9)
    let starterIndex = state.deck.length - 1;
    while (
      starterIndex >= 0 &&
      (state.deck[starterIndex].color === 'wild' ||
        ['skip', 'reverse', 'draw2'].indexOf(state.deck[starterIndex].value) !== -1)
    ) {
      starterIndex--;
    }
    const starter = starterIndex >= 0 ? state.deck.splice(starterIndex, 1)[0] : state.deck.pop();
    state.discardPile.push(starter);
    state.activeColor = starter.color === 'wild' ? 'red' : starter.color;

    dom.gameoverModal.classList.add('hidden');
    dom.colorPickerModal.classList.add('hidden');
    dom.actionBanner.classList.add('hidden');

    Analytics.track('game_start', { difficulty: state.difficulty });
    renderAll();
  }

  function handlePlayerCardClick(cardId, cardEl) {
    if (state.gameOver || state.isAnimating || state.currentTurn !== 'player' || state.unoGraceTimer) {
      return;
    }
    const card = state.playerHand.find(function (c) { return c.id === cardId; });
    if (!card || !canPlayCard(card)) return;
    if (state.hasDrawnThisTurn && card.id !== state.drawnCardId) return;

    if (card.color === 'wild') {
      openColorPicker(card);
      return;
    }

    executeCardPlay('player', card, card.color, cardEl);
  }

  function openColorPicker(card) {
    state.pendingWildCardId = card.id;
    const bestColor = pickBestColor(state.playerHand, card.id);
    const buttons = dom.colorPickerModal.querySelectorAll('[data-pick-color]');
    for (let i = 0; i < buttons.length; i++) {
      const col = buttons[i].getAttribute('data-pick-color');
      buttons[i].classList.toggle('ai-recommended-color', state.aiHintEnabled && col === bestColor);
    }
    dom.colorPickerHint.textContent = state.aiHintEnabled
      ? t('pick_color_ai_hint', { color: getColorLabel(bestColor) })
      : '';
    dom.colorPickerModal.classList.remove('hidden');
  }

  function handleColorPick(color) {
    if (!state.pendingWildCardId) return;
    const cardId = state.pendingWildCardId;
    state.pendingWildCardId = null;
    dom.colorPickerModal.classList.add('hidden');

    const card = state.playerHand.find(function (c) { return c.id === cardId; });
    if (!card) return;
    const cardEl = dom.playerHand.querySelector('[data-card-id="' + cardId + '"]');
    executeCardPlay('player', card, color, cardEl);
  }

  async function executeCardPlay(actor, card, chosenColor, sourceEl) {
    const sid = state.sessionId;
    state.isAnimating = true;
    renderPlayerControls();

    const hand = actor === 'player' ? state.playerHand : state.cpuHand;
    const idx = hand.findIndex(function (c) { return c.id === card.id; });
    if (idx === -1) {
      state.isAnimating = false;
      renderAll();
      return;
    }

    const fromEl = sourceEl || (actor === 'player' ? dom.playerHand : dom.cpuHand);
    await animateCardFlight(card, fromEl, dom.discardPile, true);
    if (sid !== state.sessionId) return;

    hand.splice(idx, 1);
    state.discardPile.push(card);
    state.activeColor = card.color === 'wild' ? chosenColor : card.color;
    state.hasDrawnThisTurn = false;
    state.drawnCardId = null;
    state.turnCount++;

    triggerColorFlash();

    // Check immediate win
    if (hand.length === 0) {
      state.isAnimating = false;
      finishGame(actor);
      return;
    }

    // Handle special card effects
    const actorName = actor === 'player' ? t('player_name') : t('cpu_name');
    let nextTurn = actor === 'player' ? 'cpu' : 'player';

    if (card.value === 'skip') {
      nextTurn = actor;
      showActionBanner(t('action_skip', { actor: actorName }));
    } else if (card.value === 'reverse') {
      nextTurn = actor;
      showActionBanner(t('action_reverse', { actor: actorName }));
    } else if (card.value === 'draw2') {
      state.pendingDraw += 2;
      state.pendingDrawType = 'draw2';
      showActionBanner(t('action_draw2', { actor: actorName, total: state.pendingDraw }));
    } else if (card.value === 'wild') {
      showActionBanner(t('action_wild', { actor: actorName, color: getColorLabel(state.activeColor) }));
    } else if (card.value === 'wild4') {
      state.pendingDraw += 4;
      state.pendingDrawType = 'wild4';
      showActionBanner(
        t('action_wild4', {
          actor: actorName,
          color: getColorLabel(state.activeColor),
          total: state.pendingDraw
        })
      );
    }

    // Handle UNO status for CPU
    if (actor === 'cpu' && state.cpuHand.length === 1 && !state.cpuUnoDeclared) {
      state.cpuUnoDeclared = true;
      triggerUnoCutin('cpu');
      Analytics.track('uno_declared', { actor: 'cpu' });
    }

    // Handle UNO grace window for Player if they dropped to 1 card without pre-calling
    if (actor === 'player' && state.playerHand.length === 1 && !state.playerUnoDeclared) {
      state.isAnimating = false;
      startPlayerUnoGraceWindow(nextTurn, sid);
      return;
    }

    state.currentTurn = nextTurn;
    state.isAnimating = false;
    renderAll();

    if (state.currentTurn === 'cpu' && !state.gameOver) {
      scheduleCpuTurn(sid);
    }
  }

  function startPlayerUnoGraceWindow(nextTurn, sid) {
    showActionBanner(t('action_uno_prompt'));
    state.unoGracePendingNext = nextTurn;
    renderAll();

    state.unoGraceTimer = setTimeout(async function () {
      if (sid !== state.sessionId || state.gameOver) return;
      state.unoGraceTimer = null;
      const targetNext = state.unoGracePendingNext;
      state.unoGracePendingNext = null;

      if (!state.playerUnoDeclared && state.playerHand.length === 1) {
        showActionBanner(t('action_uno_caught'));
        await drawCardsForActor('player', 2, sid);
        if (sid !== state.sessionId) return;
      }

      state.currentTurn = targetNext;
      renderAll();
      if (state.currentTurn === 'cpu' && !state.gameOver) {
        scheduleCpuTurn(sid);
      }
    }, 2300);
  }

  function handleUnoButtonClick() {
    if (state.gameOver) return;

    const canPreDeclare =
      state.currentTurn === 'player' &&
      state.playerHand.length === 2 &&
      !state.playerUnoDeclared;
    const inCatchWindow =
      state.playerHand.length === 1 &&
      !state.playerUnoDeclared;

    if (!canPreDeclare && !inCatchWindow) return;

    state.playerUnoDeclared = true;
    triggerUnoCutin('player');
    Analytics.track('uno_declared', { actor: 'player' });

    if (state.unoGraceTimer) {
      const nextTurn = state.unoGracePendingNext;
      clearTimeout(state.unoGraceTimer);
      state.unoGraceTimer = null;
      state.unoGracePendingNext = null;

      state.currentTurn = nextTurn;
      renderAll();
      if (state.currentTurn === 'cpu' && !state.gameOver) {
        scheduleCpuTurn(state.sessionId);
      }
      return;
    }

    renderPlayerControls();
  }

  async function drawCardsForActor(actor, count, sid) {
    state.isAnimating = true;
    renderPlayerControls();

    const hand = actor === 'player' ? state.playerHand : state.cpuHand;
    const targetEl = actor === 'player' ? dom.playerHand : dom.cpuHand;
    const drawn = [];

    for (let i = 0; i < count; i++) {
      if (sid !== state.sessionId) return drawn;
      const card = drawOneCardFromDeck();
      if (!card) break;

      await animateCardFlight(card, dom.drawPile, targetEl, actor === 'player');
      if (sid !== state.sessionId) return drawn;

      hand.push(card);
      drawn.push(card);
      if (actor === 'player') {
        state.playerUnoDeclared = false;
        sortHand(state.playerHand);
      } else {
        state.cpuUnoDeclared = false;
      }
      renderCpuHand();
      renderPiles();
      renderPlayerHand();
      if (count > 1 && i < count - 1) {
        await wait(70);
      }
    }

    state.isAnimating = false;
    return drawn;
  }

  async function handlePlayerDrawClick() {
    if (
      state.gameOver ||
      state.isAnimating ||
      state.currentTurn !== 'player' ||
      state.hasDrawnThisTurn ||
      state.unoGraceTimer
    ) {
      return;
    }

    const sid = state.sessionId;

    // Accepting accumulated draw penalty
    if (state.pendingDraw > 0) {
      const amount = state.pendingDraw;
      state.pendingDraw = 0;
      state.pendingDrawType = null;
      await drawCardsForActor('player', amount, sid);
      if (sid !== state.sessionId) return;

      showActionBanner(t('action_drew_cards', { actor: t('player_name'), n: amount }));
      state.turnCount++;
      state.currentTurn = 'cpu';
      renderAll();
      scheduleCpuTurn(sid);
      return;
    }

    // Normal single-card draw
    const drawnList = await drawCardsForActor('player', 1, sid);
    if (sid !== state.sessionId) return;

    if (drawnList.length === 0) {
      state.currentTurn = 'cpu';
      renderAll();
      scheduleCpuTurn(sid);
      return;
    }

    const drawnCard = drawnList[0];
    if (canPlayCard(drawnCard)) {
      state.hasDrawnThisTurn = true;
      state.drawnCardId = drawnCard.id;
      renderAll();
    } else {
      showActionBanner(t('action_drew_cards', { actor: t('player_name'), n: 1 }));
      state.turnCount++;
      state.currentTurn = 'cpu';
      renderAll();
      scheduleCpuTurn(sid);
    }
  }

  function handlePassClick() {
    if (
      state.gameOver ||
      state.isAnimating ||
      state.currentTurn !== 'player' ||
      !state.hasDrawnThisTurn
    ) {
      return;
    }
    state.hasDrawnThisTurn = false;
    state.drawnCardId = null;
    state.turnCount++;
    showActionBanner(t('action_passed', { actor: t('player_name') }));
    state.currentTurn = 'cpu';
    renderAll();
    scheduleCpuTurn(state.sessionId);
  }

  function scheduleCpuTurn(sid) {
    const thinkDelay = state.difficulty === 'easy' ? 700 : state.difficulty === 'normal' ? 850 : 950;
    setTimeout(function () {
      if (sid !== state.sessionId || state.gameOver || state.currentTurn !== 'cpu') return;
      runCpuTurn(sid);
    }, thinkDelay);
  }

  async function runCpuTurn(sid) {
    if (sid !== state.sessionId || state.gameOver || state.currentTurn !== 'cpu') return;

    const decision = chooseCpuMove();
    if (decision.action === 'play' && decision.card) {
      await executeCardPlay('cpu', decision.card, decision.chosenColor, dom.cpuHand);
      return;
    }

    // CPU draws
    if (state.pendingDraw > 0) {
      const amount = state.pendingDraw;
      state.pendingDraw = 0;
      state.pendingDrawType = null;
      await drawCardsForActor('cpu', amount, sid);
      if (sid !== state.sessionId) return;

      showActionBanner(t('action_drew_cards', { actor: t('cpu_name'), n: amount }));
      state.turnCount++;
      state.currentTurn = 'player';
      renderAll();
      return;
    }

    const drawnList = await drawCardsForActor('cpu', 1, sid);
    if (sid !== state.sessionId) return;

    const drawnCard = drawnList[0];
    if (drawnCard && canPlayCard(drawnCard)) {
      await wait(450);
      if (sid !== state.sessionId) return;
      const chosenColor = drawnCard.color === 'wild'
        ? pickBestColor(state.cpuHand, drawnCard.id)
        : drawnCard.color;
      await executeCardPlay('cpu', drawnCard, chosenColor, dom.cpuHand);
      return;
    }

    showActionBanner(t('action_drew_cards', { actor: t('cpu_name'), n: drawnList.length }));
    state.turnCount++;
    state.currentTurn = 'player';
    renderAll();
  }

  function calculateWinScore() {
    let cpuHandPoints = 0;
    for (let i = 0; i < state.cpuHand.length; i++) {
      cpuHandPoints += getCardPointValue(state.cpuHand[i]);
    }
    const speedBonus = Math.max(0, 60 - state.turnCount * 2);
    const diffMult = state.difficulty === 'hard' ? 2.0 : state.difficulty === 'normal' ? 1.5 : 1.0;
    const total = Math.round((100 + cpuHandPoints + speedBonus) * diffMult);
    return {
      total: Math.min(10000, Math.max(0, total)),
      cpuHandPoints: cpuHandPoints
    };
  }

  function finishGame(winner) {
    clearTimers();
    state.gameOver = true;
    state.winner = winner;
    renderAll();

    const isWin = winner === 'player';
    const scoreInfo = isWin ? calculateWinScore() : { total: 0, cpuHandPoints: 0 };
    const unit = state.lang === 'ja' ? ' pt' : ' pts';

    dom.gameoverIcon.textContent = isWin ? '🏆' : '🤖';
    dom.gameoverTitle.textContent = isWin ? t('win_title') : t('lose_title');
    dom.gameoverSubtitle.textContent = isWin ? t('win_subtitle') : t('lose_subtitle');
    dom.statScoreValue.textContent = String(scoreInfo.total) + unit;
    dom.statTurnsValue.textContent = String(state.turnCount);
    dom.statDiffValue.textContent = getDifficultyLabel(state.difficulty);
    dom.statRemainingValue.textContent = String(isWin ? state.cpuHand.length : state.playerHand.length);
    dom.gameoverModal.classList.remove('hidden');

    Analytics.track('game_end', {
      result: isWin ? 'win' : 'lose',
      difficulty: state.difficulty,
      turn_count: state.turnCount,
      score: scoreInfo.total
    });

    if (
      isWin &&
      scoreInfo.total > 0 &&
      window.ScoreAPI &&
      typeof window.ScoreAPI.recordAndNotify === 'function'
    ) {
      window.ScoreAPI.recordAndNotify({
        gameId: 'uno',
        score: scoreInfo.total,
        order: 'desc',
        meta: {
          result: 'win',
          difficulty: state.difficulty,
          turns: state.turnCount,
          cpuCardsLeft: state.cpuHand.length,
          cpuHandPoints: scoreInfo.cpuHandPoints
        }
      });
    }
  }

  /* -------------------- Event Binding -------------------- */
  function bindEvents() {
    dom.drawPile.addEventListener('click', handlePlayerDrawClick);
    dom.passBtn.addEventListener('click', handlePassClick);
    dom.unoBtn.addEventListener('click', handleUnoButtonClick);

    dom.resetBtn.addEventListener('click', function () {
      startNewGame();
    });

    dom.difficultySelect.addEventListener('change', function () {
      startNewGame();
    });

    dom.aiHintToggle.addEventListener('click', function () {
      state.aiHintEnabled = !state.aiHintEnabled;
      dom.aiHintToggle.classList.toggle('is-on', state.aiHintEnabled);
      dom.aiHintToggle.setAttribute('aria-pressed', String(state.aiHintEnabled));
      dom.aiHintToggleLabel.textContent = state.aiHintEnabled ? t('ai_hint_on') : t('ai_hint_off');
      Analytics.track('ai_hint_toggle', { enabled: state.aiHintEnabled });
      renderAll();
    });

    dom.langToggleBtn.addEventListener('click', function () {
      state.lang = state.lang === 'ja' ? 'en' : 'ja';
      applyLanguage();
    });

    dom.rulesToggleBtn.addEventListener('click', function () {
      const willOpen = dom.rulesPanel.classList.contains('hidden');
      dom.rulesPanel.classList.toggle('hidden', !willOpen);
      dom.rulesToggleBtn.setAttribute('aria-expanded', String(willOpen));
    });

    dom.rulesCloseBtn.addEventListener('click', function () {
      dom.rulesPanel.classList.add('hidden');
      dom.rulesToggleBtn.setAttribute('aria-expanded', 'false');
    });

    const colorButtons = dom.colorPickerModal.querySelectorAll('[data-pick-color]');
    for (let i = 0; i < colorButtons.length; i++) {
      colorButtons[i].addEventListener('click', function () {
        const chosen = this.getAttribute('data-pick-color');
        handleColorPick(chosen);
      });
    }

    dom.modalReplayBtn.addEventListener('click', function () {
      startNewGame();
    });

    dom.modalCloseBtn.addEventListener('click', function () {
      dom.gameoverModal.classList.add('hidden');
    });
  }

  /* -------------------- Bootstrap -------------------- */
  function init() {
    Analytics.init(state.lang);
    bindEvents();
    applyLanguage();
    Analytics.track('game_app_loaded', { game_name: GAME_NAME });
    startNewGame();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
