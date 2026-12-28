'use strict';

(function () {
  const STORAGE_KEY = 'p_games_kids_quiz_v1';
  const QUESTIONS_PER_SET = 5;

  const AGE_LABELS = {
    age_4: '4さい〜',
    grade_1: 'しょう1',
    grade_2: 'しょう2',
    grade_3: 'しょう3'
  };

  const SUBJECT_LABELS = {
    math: 'さんすう',
    japanese: 'こくご',
    mix: 'ミックス'
  };

  const RARITY_LABELS = {
    normal: 'ノーマル',
    rare: 'レア',
    kira: 'キラ✨'
  };

  const STICKER_CATALOG = [
    { id: 'st_01', emoji: '🐶', name: 'いぬ', rarity: 'normal' },
    { id: 'st_02', emoji: '🐱', name: 'ねこ', rarity: 'normal' },
    { id: 'st_03', emoji: '🐰', name: 'うさぎ', rarity: 'normal' },
    { id: 'st_04', emoji: '🐼', name: 'パンダ', rarity: 'normal' },
    { id: 'st_05', emoji: '🍓', name: 'いちご', rarity: 'normal' },
    { id: 'st_06', emoji: '🌻', name: 'ひまわり', rarity: 'normal' },
    { id: 'st_07', emoji: '🚗', name: 'くるま', rarity: 'normal' },
    { id: 'st_08', emoji: '🚄', name: 'しんかんせん', rarity: 'normal' },
    { id: 'st_09', emoji: '🍰', name: 'ケーキ', rarity: 'normal' },
    { id: 'st_10', emoji: '⚽', name: 'サッカー', rarity: 'normal' },
    { id: 'st_11', emoji: '🦋', name: 'ちょうちょ', rarity: 'normal' },
    { id: 'st_12', emoji: '🐧', name: 'ペンギン', rarity: 'normal' },
    { id: 'st_13', emoji: '🐬', name: 'イルカ', rarity: 'rare' },
    { id: 'st_14', emoji: '🦖', name: 'きょうりゅう', rarity: 'rare' },
    { id: 'st_15', emoji: '🚀', name: 'ロケット', rarity: 'rare' },
    { id: 'st_16', emoji: '🌈', name: 'にじ', rarity: 'rare' },
    { id: 'st_17', emoji: '🦊', name: 'きつね', rarity: 'rare' },
    { id: 'st_18', emoji: '🦉', name: 'ふくろう', rarity: 'rare' },
    { id: 'st_19', emoji: '🎠', name: 'メリーゴーランド', rarity: 'rare' },
    { id: 'st_20', emoji: '💎', name: 'ほうせき', rarity: 'rare' },
    { id: 'st_21', emoji: '🦄', name: 'ユニコーン', rarity: 'kira' },
    { id: 'st_22', emoji: '🐉', name: 'ドラゴン', rarity: 'kira' },
    { id: 'st_23', emoji: '👑', name: 'おうかん', rarity: 'kira' },
    { id: 'st_24', emoji: '🌟', name: 'きせきのほし', rarity: 'kira' }
  ];

  /* =========================================================
   * GA4 安全連携ヘルパー
   * ========================================================= */
  function initAnalytics() {
    try {
      if (window.GaTracker && typeof window.GaTracker.init === 'function') {
        window.GaTracker.init({ gameName: 'kids-quiz' });
      }
    } catch (_err) {
      // file:// や未配置環境では安全に無視
    }
  }

  function trackAnalytics(eventName, params) {
    try {
      const payload = Object.assign({ game_name: 'kids-quiz' }, params || {});
      if (window.GaTracker && typeof window.GaTracker.track === 'function') {
        window.GaTracker.track(eventName, payload);
      } else if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, payload);
      }
    } catch (_err) {
      // 例外で進行を止めない
    }
  }

  /* =========================================================
   * ユーティリティ
   * ========================================================= */
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickOne(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildNumberChoices(answer, minVal, maxVal, offsets) {
    const set = new Set([answer]);
    const candidateOffsets = shuffle(offsets || [-3, -2, -1, 1, 2, 3, 4, -4, 5, -5, 10, -10]);
    for (let i = 0; i < candidateOffsets.length && set.size < 4; i++) {
      const v = answer + candidateOffsets[i];
      if (v >= minVal && v <= maxVal && v !== answer) {
        set.add(v);
      }
    }
    let guard = 0;
    while (set.size < 4 && guard < 100) {
      guard++;
      const v = randInt(minVal, maxVal);
      if (v !== answer) set.add(v);
    }
    return shuffle(Array.from(set).map(String));
  }

  function buildUniqueStringChoices(answer, pool) {
    const distractors = shuffle(pool.filter(function (item) {
      return item !== answer;
    })).slice(0, 3);
    return shuffle([answer].concat(distractors));
  }

  /* =========================================================
   * Web Audio API 効果音エンジン
   * ========================================================= */
  const SoundEngine = {
    ctx: null,
    enabled: true,

    ensureContext: function () {
      if (!this.enabled) return null;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!this.ctx) {
          this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        return this.ctx;
      } catch (_err) {
        return null;
      }
    },

    playTone: function (freq, startOffset, duration, type, volume) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(volume || 0.16, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_err) {
        // 再生不可時は無視
      }
    },

    tap: function () {
      this.playTone(540, 0, 0.07, 'triangle', 0.12);
    },

    correct: function () {
      this.playTone(987.77, 0, 0.14, 'sine', 0.18);
      this.playTone(783.99, 0.13, 0.28, 'sine', 0.18);
    },

    wrong: function () {
      this.playTone(320, 0, 0.14, 'triangle', 0.14);
      this.playTone(260, 0.14, 0.22, 'triangle', 0.14);
    },

    fanfare: function () {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (n, idx) {
        SoundEngine.playTone(n, idx * 0.11, idx === 3 ? 0.42 : 0.16, 'triangle', 0.18);
      });
    },

    sticker: function () {
      const notes = [659.25, 783.99, 987.77, 1318.51, 1567.98];
      notes.forEach(function (n, idx) {
        SoundEngine.playTone(n, idx * 0.07, 0.26, 'sine', 0.15);
      });
    }
  };

  /* =========================================================
   * Web Speech API 読み上げサポート
   * ========================================================= */
  const SpeechHelper = {
    enabled: true,

    isSupported: function () {
      return (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof window.SpeechSynthesisUtterance === 'function'
      );
    },

    stop: function () {
      try {
        if (this.isSupported()) {
          window.speechSynthesis.cancel();
        }
      } catch (_err) {
        // 無視
      }
    },

    speak: function (text) {
      if (!text || !this.isSupported()) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = 0.92;
        utter.pitch = 1.1;
        window.speechSynthesis.speak(utter);
      } catch (_err) {
        // 無視
      }
    }
  };

  /* =========================================================
   * 時計SVG生成（小2算数用）
   * ========================================================= */
  function createClockSvg(hour, minute) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', 'clock-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'とけいのもじばん');

    const outer = document.createElementNS(ns, 'circle');
    outer.setAttribute('cx', '100');
    outer.setAttribute('cy', '100');
    outer.setAttribute('r', '92');
    outer.setAttribute('fill', '#ffffff');
    outer.setAttribute('stroke', '#4cc9f0');
    outer.setAttribute('stroke-width', '8');
    svg.appendChild(outer);

    for (let i = 0; i < 60; i++) {
      const angle = (i * 6 - 90) * (Math.PI / 180);
      const isHourTick = i % 5 === 0;
      const r1 = isHourTick ? 76 : 82;
      const r2 = 86;
      const tick = document.createElementNS(ns, 'line');
      tick.setAttribute('x1', String(100 + r1 * Math.cos(angle)));
      tick.setAttribute('y1', String(100 + r1 * Math.sin(angle)));
      tick.setAttribute('x2', String(100 + r2 * Math.cos(angle)));
      tick.setAttribute('y2', String(100 + r2 * Math.sin(angle)));
      tick.setAttribute('stroke', isHourTick ? '#2d3142' : '#b8c4d9');
      tick.setAttribute('stroke-width', isHourTick ? '3' : '1.5');
      tick.setAttribute('stroke-linecap', 'round');
      svg.appendChild(tick);
    }

    for (let h = 1; h <= 12; h++) {
      const angle = (h * 30 - 90) * (Math.PI / 180);
      const tx = 100 + 62 * Math.cos(angle);
      const ty = 100 + 62 * Math.sin(angle) + 5;
      const text = document.createElementNS(ns, 'text');
      text.setAttribute('x', String(tx));
      text.setAttribute('y', String(ty));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '15');
      text.setAttribute('font-weight', '800');
      text.setAttribute('fill', '#2d3142');
      text.textContent = String(h);
      svg.appendChild(text);
    }

    const hourAngle = (((hour % 12) + minute / 60) * 30 - 90) * (Math.PI / 180);
    const minuteAngle = (minute * 6 - 90) * (Math.PI / 180);

    const hourHand = document.createElementNS(ns, 'line');
    hourHand.setAttribute('x1', '100');
    hourHand.setAttribute('y1', '100');
    hourHand.setAttribute('x2', String(100 + 44 * Math.cos(hourAngle)));
    hourHand.setAttribute('y2', String(100 + 44 * Math.sin(hourAngle)));
    hourHand.setAttribute('stroke', '#ff5e4d');
    hourHand.setAttribute('stroke-width', '7');
    hourHand.setAttribute('stroke-linecap', 'round');
    svg.appendChild(hourHand);

    const minHand = document.createElementNS(ns, 'line');
    minHand.setAttribute('x1', '100');
    minHand.setAttribute('y1', '100');
    minHand.setAttribute('x2', String(100 + 66 * Math.cos(minuteAngle)));
    minHand.setAttribute('y2', String(100 + 66 * Math.sin(minuteAngle)));
    minHand.setAttribute('stroke', '#2b4c7e');
    minHand.setAttribute('stroke-width', '5');
    minHand.setAttribute('stroke-linecap', 'round');
    svg.appendChild(minHand);

    const centerDot = document.createElementNS(ns, 'circle');
    centerDot.setAttribute('cx', '100');
    centerDot.setAttribute('cy', '100');
    centerDot.setAttribute('r', '6');
    centerDot.setAttribute('fill', '#2d3142');
    svg.appendChild(centerDot);

    return svg;
  }

  /* =========================================================
   * 年齢別・教科別 問題生成エンジン
   * ========================================================= */

  // ① 4さい〜（みしゅうがくじ）
  const AGE4_COUNT_ITEMS = [
    { emoji: '🍎', name: 'りんご' },
    { emoji: '🍌', name: 'バナナ' },
    { emoji: '🍓', name: 'いちご' },
    { emoji: '🍊', name: 'みかん' },
    { emoji: '⭐', name: 'おほしさま' },
    { emoji: '🐶', name: 'わんちゃん' },
    { emoji: '🌸', name: 'おはな' },
    { emoji: '🍩', name: 'ドーナツ' }
  ];

  const AGE4_PICTURE_WORDS = [
    { emoji: '🍎', word: 'りんご' },
    { emoji: '🍌', word: 'バナナ' },
    { emoji: '🐶', word: 'いぬ' },
    { emoji: '🐱', word: 'ねこ' },
    { emoji: '🚗', word: 'くるま' },
    { emoji: '🐟', word: 'さかな' },
    { emoji: '🌞', word: 'たいよう' },
    { emoji: '🍰', word: 'ケーキ' },
    { emoji: '🐘', word: 'ぞう' },
    { emoji: '🐰', word: 'うさぎ' },
    { emoji: '🚂', word: 'でんしゃ' },
    { emoji: '🍓', word: 'いちご' }
  ];

  const AGE4_GREETINGS = [
    {
      prompt: 'あさ おきたときの あいさつは どれかな？',
      answer: 'おはよう',
      pool: ['おはよう', 'おやすみ', 'ありがとう', 'さようなら', 'ごちそうさま']
    },
    {
      prompt: 'よる ねるときの あいさつは どれかな？',
      answer: 'おやすみ',
      pool: ['おはよう', 'おやすみ', 'いただきます', 'こんにちは', 'ありがとう']
    },
    {
      prompt: 'ごはんを たべるまえの あいさつは どれかな？',
      answer: 'いただきます',
      pool: ['いただきます', 'ごちそうさま', 'おはよう', 'おやすみ', 'ごめんね']
    },
    {
      prompt: 'ごはんを たべおわったときの あいさつは どれかな？',
      answer: 'ごちそうさま',
      pool: ['ごちそうさま', 'いただきます', 'おはよう', 'こんにちは', 'おやすみ']
    },
    {
      prompt: 'プレゼントを もらったときの ことばは どれかな？',
      answer: 'ありがとう',
      pool: ['ありがとう', 'おやすみ', 'さようなら', 'いただきます', 'ただいま']
    },
    {
      prompt: 'おうちに かえってきたときの あいさつは どれかな？',
      answer: 'ただいま',
      pool: ['ただいま', 'いってきます', 'おやすみ', 'ごちそうさま', 'おはよう']
    }
  ];

  const HIRAGANA_LIST = [
    'あ', 'い', 'う', 'え', 'お',
    'か', 'き', 'く', 'け', 'こ',
    'さ', 'し', 'す', 'せ', 'そ',
    'た', 'ち', 'つ', 'て', 'と',
    'な', 'に', 'ぬ', 'ね', 'の',
    'は', 'ひ', 'ふ', 'へ', 'ほ',
    'ま', 'み', 'む', 'め', 'も',
    'ら', 'り', 'る', 'れ', 'ろ'
  ];

  function generateAge4Math() {
    const pattern = randInt(1, 3);
    if (pattern === 1) {
      const item = pickOne(AGE4_COUNT_ITEMS);
      const count = randInt(1, 10);
      return {
        subject: 'math',
        category: 'かずかぞえ',
        prompt: item.name + 'は いくつ あるかな？',
        speechText: item.name + 'は、いくつ あるかな？ かぞえてみよう！',
        visual: { type: 'emoji-count', emoji: item.emoji, count: count },
        choices: buildNumberChoices(count, 1, 10, [-2, -1, 1, 2, 3, -3]),
        answer: String(count),
        explanation: item.name + 'は ' + count + 'こ あったね！'
      };
    }

    if (pattern === 2) {
      const items = shuffle(AGE4_COUNT_ITEMS).slice(0, 4);
      const counts = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 4);
      const maxCount = Math.max.apply(null, counts);
      const winnerIdx = counts.indexOf(maxCount);
      const groups = items.map(function (it, idx) {
        return { emoji: it.emoji, name: it.name, count: counts[idx] };
      });
      return {
        subject: 'math',
        category: 'どっちがおおい？',
        prompt: 'いちばん おおいのは どれかな？',
        speechText: 'いちばん おおいのは どれかな？',
        visual: { type: 'compare-groups', groups: groups },
        choices: shuffle(groups.map(function (g) {
          return g.emoji + ' ' + g.name;
        })),
        answer: groups[winnerIdx].emoji + ' ' + groups[winnerIdx].name,
        explanation: groups[winnerIdx].name + 'が ' + maxCount + 'こで いちばん おおいよ！'
      };
    }

    const a = randInt(1, 4);
    const b = randInt(1, 4);
    const ans = a + b;
    const item = pickOne(AGE4_COUNT_ITEMS);
    return {
      subject: 'math',
      category: 'かんたんたしざん',
      prompt: a + ' ＋ ' + b + ' は いくつかな？',
      speechText: a + ' たす ' + b + ' は、いくつかな？',
      visual: { type: 'emoji-add', emoji: item.emoji, a: a, b: b },
      choices: buildNumberChoices(ans, 1, 10, [-2, -1, 1, 2, 3]),
      answer: String(ans),
      explanation: a + ' と ' + b + ' を あわせると ' + ans + ' だよ！'
    };
  }

  function generateAge4Japanese() {
    const pattern = randInt(1, 3);
    if (pattern === 1) {
      const target = pickOne(HIRAGANA_LIST);
      return {
        subject: 'japanese',
        category: 'おなじひらがな',
        prompt: '「' + target + '」と おなじ ひらがなは どれかな？',
        speechText: '「' + target + '」と おなじ ひらがなを えらぼう！',
        visual: { type: 'kanji-card', text: target },
        choices: buildUniqueStringChoices(target, HIRAGANA_LIST),
        answer: target,
        explanation: '「' + target + '」が せいかいだよ！'
      };
    }

    if (pattern === 2) {
      const item = pickOne(AGE4_PICTURE_WORDS);
      const pool = AGE4_PICTURE_WORDS.map(function (x) {
        return x.word;
      });
      return {
        subject: 'japanese',
        category: 'えとなまえ',
        prompt: 'この え の なまえは どれかな？',
        speechText: 'この え の なまえは どれかな？',
        visual: { type: 'big-emoji', emoji: item.emoji },
        choices: buildUniqueStringChoices(item.word, pool),
        answer: item.word,
        explanation: item.emoji + ' は「' + item.word + '」だよ！'
      };
    }

    const g = pickOne(AGE4_GREETINGS);
    return {
      subject: 'japanese',
      category: 'あいさつクイズ',
      prompt: g.prompt,
      speechText: g.prompt,
      visual: { type: 'big-emoji', emoji: '😊' },
      choices: buildUniqueStringChoices(g.answer, g.pool),
      answer: g.answer,
      explanation: 'せいかいは「' + g.answer + '」だよ！'
    };
  }

  // ② しょう1（6〜7さい）
  const HIRA_KATA_PAIRS = [
    ['あ', 'ア'], ['い', 'イ'], ['う', 'ウ'], ['え', 'エ'], ['お', 'オ'],
    ['か', 'カ'], ['き', 'キ'], ['く', 'ク'], ['け', 'ケ'], ['こ', 'コ'],
    ['さ', 'サ'], ['し', 'シ'], ['す', 'ス'], ['せ', 'セ'], ['そ', 'ソ'],
    ['た', 'タ'], ['ち', 'チ'], ['つ', 'ツ'], ['て', 'テ'], ['と', 'ト'],
    ['な', 'ナ'], ['に', 'ニ'], ['ぬ', 'ヌ'], ['ね', 'ネ'], ['の', 'ノ'],
    ['は', 'ハ'], ['ひ', 'ヒ'], ['ふ', 'フ'], ['へ', 'ヘ'], ['ほ', 'ホ'],
    ['ま', 'マ'], ['み', 'ミ'], ['む', 'ム'], ['め', 'メ'], ['も', 'モ'],
    ['ら', 'ラ'], ['り', 'リ'], ['る', 'ル'], ['れ', 'レ'], ['ろ', 'ロ']
  ];

  const GRADE1_KANJI = [
    { kanji: '山', read: 'やま' },
    { kanji: '川', read: 'かわ' },
    { kanji: '日', read: 'ひ' },
    { kanji: '月', read: 'つき' },
    { kanji: '木', read: 'き' },
    { kanji: '水', read: 'みず' },
    { kanji: '火', read: 'ひ' },
    { kanji: '人', read: 'ひと' },
    { kanji: '花', read: 'はな' },
    { kanji: '雨', read: 'あめ' },
    { kanji: '空', read: 'そら' },
    { kanji: '犬', read: 'いぬ' },
    { kanji: '森', read: 'もり' },
    { kanji: '虫', read: 'むし' },
    { kanji: '石', read: 'いし' },
    { kanji: '竹', read: 'たけ' }
  ];

  const GRADE1_OPPOSITES = [
    { word: 'おおきい', opp: 'ちいさい' },
    { word: 'たかい', opp: 'ひくい' },
    { word: 'ながい', opp: 'みじかい' },
    { word: 'あつい', opp: 'さむい' },
    { word: 'はやい', opp: 'おそい' },
    { word: 'あかるい', opp: 'くらい' },
    { word: 'おもい', opp: 'かるい' },
    { word: 'ひろい', opp: 'せまい' },
    { word: 'うえ', opp: 'した' },
    { word: 'まえ', opp: 'うしろ' }
  ];

  function generateGrade1Math() {
    const pattern = randInt(1, 3);
    if (pattern === 1) {
      const a = randInt(1, 9);
      const b = randInt(1, 9);
      const ans = a + b;
      return {
        subject: 'math',
        category: '1けたのたしざん',
        prompt: 'つぎの けいさんの こたえは いくつ？',
        speechText: a + ' たす ' + b + ' は、いくつかな？',
        visual: { type: 'equation', text: a + ' ＋ ' + b + ' ＝ ？' },
        choices: buildNumberChoices(ans, 2, 18, [-3, -2, -1, 1, 2, 3]),
        answer: String(ans),
        explanation: a + ' ＋ ' + b + ' ＝ ' + ans + ' だよ！'
      };
    }

    if (pattern === 2) {
      const a = randInt(4, 15);
      const b = randInt(1, Math.min(9, a - 1));
      const ans = a - b;
      return {
        subject: 'math',
        category: 'ひきざん',
        prompt: 'つぎの けいさんの こたえは いくつ？',
        speechText: a + ' ひく ' + b + ' は、いくつかな？',
        visual: { type: 'equation', text: a + ' − ' + b + ' ＝ ？' },
        choices: buildNumberChoices(ans, 0, 15, [-3, -2, -1, 1, 2, 3]),
        answer: String(ans),
        explanation: a + ' − ' + b + ' ＝ ' + ans + ' だよ！'
      };
    }

    const a = randInt(1, 9);
    const ans = 10 - a;
    return {
      subject: 'math',
      category: 'あわせて10',
      prompt: 'あわせて 10 に なる かずは いくつ？',
      speechText: a + ' と いくつで 10 に なるかな？',
      visual: { type: 'equation', text: a + ' ＋ □ ＝ 10' },
      choices: buildNumberChoices(ans, 1, 9, [-2, -1, 1, 2, 3, -3]),
      answer: String(ans),
      explanation: a + ' と ' + ans + ' で 10 に なるよ！'
    };
  }

  function generateGrade1Japanese() {
    const pattern = randInt(1, 3);
    if (pattern === 1) {
      const pair = pickOne(HIRA_KATA_PAIRS);
      const allKata = HIRA_KATA_PAIRS.map(function (p) {
        return p[1];
      });
      return {
        subject: 'japanese',
        category: 'カタカナへんかん',
        prompt: 'ひらがな「' + pair[0] + '」の カタカナは どれ？',
        speechText: 'ひらがなの「' + pair[0] + '」を カタカナに すると どれかな？',
        visual: { type: 'kanji-card', text: pair[0] },
        choices: buildUniqueStringChoices(pair[1], allKata),
        answer: pair[1],
        explanation: '「' + pair[0] + '」の カタカナは「' + pair[1] + '」だよ！'
      };
    }

    if (pattern === 2) {
      const item = pickOne(GRADE1_KANJI);
      const pool = GRADE1_KANJI.map(function (k) {
        return k.read;
      });
      return {
        subject: 'japanese',
        category: 'しょう1のかんじ',
        prompt: 'この かんじの よみかたは どれ？',
        speechText: 'この かんじの よみかたは どれかな？',
        visual: { type: 'kanji-card', text: item.kanji },
        choices: buildUniqueStringChoices(item.read, pool),
        answer: item.read,
        explanation: '「' + item.kanji + '」は「' + item.read + '」と よむよ！'
      };
    }

    const item = pickOne(GRADE1_OPPOSITES);
    const pool = GRADE1_OPPOSITES.map(function (o) {
      return o.opp;
    });
    return {
      subject: 'japanese',
      category: 'はんたいのことば',
      prompt: '「' + item.word + '」の はんたいの ことばは どれ？',
      speechText: '「' + item.word + '」の はんたいの ことばは どれかな？',
      visual: null,
      choices: buildUniqueStringChoices(item.opp, pool),
      answer: item.opp,
      explanation: '「' + item.word + '」の はんたいは「' + item.opp + '」だよ！'
    };
  }

  // ③ しょう2（7〜8さい）
  const GRADE2_KANJI = [
    { kanji: '春', read: 'はる' },
    { kanji: '夏', read: 'なつ' },
    { kanji: '秋', read: 'あき' },
    { kanji: '冬', read: 'ふゆ' },
    { kanji: '朝', read: 'あさ' },
    { kanji: '昼', read: 'ひる' },
    { kanji: '夜', read: 'よる' },
    { kanji: '星', read: 'ほし' },
    { kanji: '雲', read: 'くも' },
    { kanji: '風', read: 'かぜ' },
    { kanji: '雪', read: 'ゆき' },
    { kanji: '海', read: 'うみ' },
    { kanji: '池', read: 'いけ' },
    { kanji: '道', read: 'みち' },
    { kanji: '鳥', read: 'とり' },
    { kanji: '魚', read: 'さかな' },
    { kanji: '馬', read: 'うま' },
    { kanji: '牛', read: 'うし' }
  ];

  const GRADE2_PARTICLES = [
    { sentence: 'わたし（　）がっこうへ いきます。', answer: 'は' },
    { sentence: 'りんご（　）たべました。', answer: 'を' },
    { sentence: 'こうえん（　）あそびます。', answer: 'で' },
    { sentence: '7じ（　）おきました。', answer: 'に' },
    { sentence: 'えんぴつ（　）じを かきます。', answer: 'で' },
    { sentence: 'ほん（　）よんでいます。', answer: 'を' },
    { sentence: 'いぬ（　）はしっています。', answer: 'は' },
    { sentence: 'ともだち（　）てがみを かきました。', answer: 'に' }
  ];

  const GRADE2_VOCAB = [
    {
      prompt: '「かわに かかる もの」を あらわす かんじは どれ？',
      answer: '橋（はし）',
      choices: ['橋（はし）', '箸（はし）', '端（はし）', '柱（はしら）']
    },
    {
      prompt: '「あめの ひに さす もの」は どれ？',
      answer: 'かさ',
      choices: ['かさ', 'かぎ', 'かめ', 'かば']
    },
    {
      prompt: '「あつい ものを のむ どうぐ」の カタカナごは どれ？',
      answer: 'カップ',
      choices: ['カップ', 'キャップ', 'マップ', 'タップ']
    },
    {
      prompt: '「はさみで かみを 〇〇」にあてはまる ことばは？',
      answer: '切る',
      choices: ['切る', '着る', '来る', '聞く']
    },
    {
      prompt: '「あたらしい ようふくを 〇〇」にあてはまる ことばは？',
      answer: '着る',
      choices: ['着る', '切る', '見る', '知る']
    }
  ];

  function generateGrade2Math() {
    const pattern = randInt(1, 3);
    if (pattern === 1) {
      const isAdd = Math.random() < 0.5;
      if (isAdd) {
        const a = randInt(12, 65);
        const b = randInt(11, 34);
        const ans = a + b;
        return {
          subject: 'math',
          category: '2けたのたしざん',
          prompt: 'つぎの けいさんの こたえは いくつ？',
          speechText: a + ' たす ' + b + ' は、いくつかな？',
          visual: { type: 'equation', text: a + ' ＋ ' + b + ' ＝ ？' },
          choices: buildNumberChoices(ans, 20, 120, [-10, -2, -1, 1, 2, 10]),
          answer: String(ans),
          explanation: a + ' ＋ ' + b + ' ＝ ' + ans + ' だよ！'
        };
      }
      const a = randInt(35, 95);
      const b = randInt(11, a - 10);
      const ans = a - b;
      return {
        subject: 'math',
        category: '2けたのひきざん',
        prompt: 'つぎの けいさんの こたえは いくつ？',
        speechText: a + ' ひく ' + b + ' は、いくつかな？',
        visual: { type: 'equation', text: a + ' − ' + b + ' ＝ ？' },
        choices: buildNumberChoices(ans, 5, 90, [-10, -2, -1, 1, 2, 10]),
        answer: String(ans),
        explanation: a + ' − ' + b + ' ＝ ' + ans + ' だよ！'
      };
    }

    if (pattern === 2) {
      const a = randInt(2, 9);
      const b = randInt(1, 9);
      const ans = a * b;
      return {
        subject: 'math',
        category: 'かけざん九九',
        prompt: 'かけざんの こたえは いくつ？',
        speechText: a + ' かける ' + b + ' は、いくつかな？',
        visual: { type: 'equation', text: a + ' × ' + b + ' ＝ ？' },
        choices: buildNumberChoices(ans, 2, 81, [-a, a, -b, b, 1, -1, 2, -2]),
        answer: String(ans),
        explanation: a + ' × ' + b + ' ＝ ' + ans + ' だよ！'
      };
    }

    const hour = randInt(1, 12);
    const minute = pickOne([0, 15, 30, 45]);
    const formatTime = function (h, m) {
      return m === 0 ? h + 'じ ちょうど' : h + 'じ ' + m + 'ふん';
    };
    const answer = formatTime(hour, minute);
    const choiceSet = new Set([answer]);
    const altMinutes = shuffle([0, 15, 30, 45]);
    altMinutes.forEach(function (m) {
      if (choiceSet.size < 4) choiceSet.add(formatTime(hour, m));
    });
    const nextHour = (hour % 12) + 1;
    if (choiceSet.size < 4) choiceSet.add(formatTime(nextHour, minute));
    const choices = shuffle(Array.from(choiceSet)).slice(0, 4);
    if (choices.indexOf(answer) === -1) {
      choices[0] = answer;
    }

    return {
      subject: 'math',
      category: 'とけいのよみかた',
      prompt: 'とけいは なんじ なんふん かな？',
      speechText: 'とけいは、なんじ なんふん かな？',
      visual: { type: 'clock', hour: hour, minute: minute },
      choices: shuffle(choices),
      answer: answer,
      explanation: 'みじかい はりが ' + hour + '、ながい はりが ' + minute + 'ふん の ところだよ！'
    };
  }

  function generateGrade2Japanese() {
    const pattern = randInt(1, 3);
    if (pattern === 1) {
      const item = pickOne(GRADE2_KANJI);
      const pool = GRADE2_KANJI.map(function (k) {
        return k.read;
      });
      return {
        subject: 'japanese',
        category: 'しょう2のかんじ',
        prompt: 'この かんじの よみかたは どれ？',
        speechText: 'この かんじの よみかたは どれかな？',
        visual: { type: 'kanji-card', text: item.kanji },
        choices: buildUniqueStringChoices(item.read, pool),
        answer: item.read,
        explanation: '「' + item.kanji + '」は「' + item.read + '」と よむよ！'
      };
    }

    if (pattern === 2) {
      const item = pickOne(GRADE2_PARTICLES);
      return {
        subject: 'japanese',
        category: 'ただしいじょし',
        prompt: '（　）に はいる ただしい ことばは どれ？',
        speechText: item.sentence.replace('（　）', 'まるまる') + '。かっこに はいる ことばは どれかな？',
        visual: { type: 'equation', text: item.sentence },
        choices: shuffle(['は', 'を', 'に', 'で']),
        answer: item.answer,
        explanation: '「' + item.sentence.replace('（　）', item.answer) + '」が せいかいだよ！'
      };
    }

    const item = pickOne(GRADE2_VOCAB);
    return {
      subject: 'japanese',
      category: 'ことばのきそ',
      prompt: item.prompt,
      speechText: item.prompt,
      visual: null,
      choices: shuffle(item.choices),
      answer: item.answer,
      explanation: 'せいかいは「' + item.answer + '」だよ！'
    };
  }

  // ④ しょう3（8〜9さい）
  const GRADE3_UNITS = [
    { prompt: '1m は なん cm かな？', answer: '100cm', choices: ['10cm', '100cm', '1000cm', '60cm'] },
    { prompt: '1km は なん m かな？', answer: '1000m', choices: ['100m', '500m', '1000m', '10000m'] },
    { prompt: '1じかん は なんぷん かな？', answer: '60ぷん', choices: ['30ぷん', '60ぷん', '100ぷん', '24ふん'] },
    { prompt: '1ぷん は なんびょう かな？', answer: '60びょう', choices: ['10びょう', '30びょう', '60びょう', '100びょう'] },
    { prompt: '1kg は なん g かな？', answer: '1000g', choices: ['100g', '500g', '1000g', '60g'] },
    { prompt: '1L（リットル）は なん dL（デシリットル）かな？', answer: '10dL', choices: ['10dL', '100dL', '1000dL', '60dL'] }
  ];

  const GRADE3_KANJI = [
    { kanji: '祭', read: 'まつり' },
    { kanji: '橋', read: 'はし' },
    { kanji: '駅', read: 'えき' },
    { kanji: '港', read: 'みなと' },
    { kanji: '湖', read: 'みずうみ' },
    { kanji: '島', read: 'しま' },
    { kanji: '畑', read: 'はたけ' },
    { kanji: '坂', read: 'さか' },
    { kanji: '庭', read: 'にわ' },
    { kanji: '薬', read: 'くすり' },
    { kanji: '泳', read: 'およぐ' },
    { kanji: '温', read: 'あたたかい' },
    { kanji: '寒', read: 'さむい' },
    { kanji: '暑', read: 'あつい' },
    { kanji: '暗', read: 'くらい' },
    { kanji: '深', read: 'ふかい' }
  ];

  const GRADE3_PROVERBS = [
    { prompt: 'さるも 木から（　　）', answer: 'おちる', choices: ['おちる', 'とぶ', 'のぼる', 'ねる'] },
    { prompt: 'いぬも あるけば（　　）に あたる', answer: 'ぼう', choices: ['ぼう', 'いし', 'き', 'かぜ'] },
    { prompt: 'ねこの（　　）も かりたい', answer: 'て', choices: ['て', 'みみ', 'しっぽ', 'め'] },
    { prompt: 'いしの うえにも（　　）', answer: '三年', choices: ['三年', '一日', '十年', '百年'] },
    { prompt: '七ころび（　　）おき', answer: '八', choices: ['八', '三', '五', '十'] },
    { prompt: 'はやおきは（　　）の とく', answer: '三もん', choices: ['三もん', '百えん', '一ばん', '五かい'] }
  ];

  const GRADE3_ROMAJI = [
    { word: 'やま', romaji: 'yama', pool: ['yama', 'kawa', 'hana', 'sora', 'yume'] },
    { word: 'かわ', romaji: 'kawa', pool: ['kawa', 'kaze', 'yama', 'kumo', 'kami'] },
    { word: 'はな', romaji: 'hana', pool: ['hana', 'hosi', 'haru', 'hako', 'hito'] },
    { word: 'そら', romaji: 'sora', pool: ['sora', 'saka', 'saru', 'suna', 'soto'] },
    { word: 'ねこ', romaji: 'neko', pool: ['neko', 'inu', 'natsu', 'nori', 'niku'] },
    { word: 'さくら', romaji: 'sakura', pool: ['sakura', 'kuruma', 'makura', 'sakan', 'kujira'] },
    { word: 'くるま', romaji: 'kuruma', pool: ['kuruma', 'sakura', 'kudamono', 'kamera', 'kotori'] }
  ];

  const GRADE3_OKURIGANA = [
    { prompt: 'ただしい おくりがなは どれ？（あたらしい）', answer: '新しい', choices: ['新しい', '新い', '新らしい', '新し'] },
    { prompt: 'ただしい おくりがなは どれ？（みじかい）', answer: '短い', choices: ['短い', '短かい', '短いい', '短き'] },
    { prompt: 'ただしい おくりがなは どれ？（あかるい）', answer: '明るい', choices: ['明るい', '明い', '明かるい', '明り'] },
    { prompt: 'ただしい おくりがなは どれ？（はしる）', answer: '走る', choices: ['走る', '走しる', '走いる', '走う'] }
  ];

  function generateGrade3Math() {
    const pattern = randInt(1, 4);
    if (pattern === 1) {
      const divisor = randInt(2, 9);
      const quotient = randInt(2, 9);
      const dividend = divisor * quotient;
      return {
        subject: 'math',
        category: 'わりざん',
        prompt: 'わりざんの こたえは いくつ？',
        speechText: dividend + ' わる ' + divisor + ' は、いくつかな？',
        visual: { type: 'equation', text: dividend + ' ÷ ' + divisor + ' ＝ ？' },
        choices: buildNumberChoices(quotient, 1, 12, [-2, -1, 1, 2, 3]),
        answer: String(quotient),
        explanation: dividend + ' ÷ ' + divisor + ' ＝ ' + quotient + ' だよ！'
      };
    }

    if (pattern === 2) {
      const isAdd = Math.random() < 0.5;
      if (isAdd) {
        const a = randInt(120, 580);
        const b = randInt(110, 390);
        const ans = a + b;
        return {
          subject: 'math',
          category: '3けたのけいさん',
          prompt: 'つぎの けいさんの こたえは いくつ？',
          speechText: a + ' たす ' + b + ' は、いくつかな？',
          visual: { type: 'equation', text: a + ' ＋ ' + b + ' ＝ ？' },
          choices: buildNumberChoices(ans, 200, 999, [-100, -10, -1, 1, 10, 100]),
          answer: String(ans),
          explanation: a + ' ＋ ' + b + ' ＝ ' + ans + ' だよ！'
        };
      }
      const a = randInt(400, 950);
      const b = randInt(110, a - 120);
      const ans = a - b;
      return {
        subject: 'math',
        category: '3けたのけいさん',
        prompt: 'つぎの けいさんの こたえは いくつ？',
        speechText: a + ' ひく ' + b + ' は、いくつかな？',
        visual: { type: 'equation', text: a + ' − ' + b + ' ＝ ？' },
        choices: buildNumberChoices(ans, 100, 850, [-100, -10, -1, 1, 10, 100]),
        answer: String(ans),
        explanation: a + ' − ' + b + ' ＝ ' + ans + ' だよ！'
      };
    }

    if (pattern === 3) {
      const u = pickOne(GRADE3_UNITS);
      return {
        subject: 'math',
        category: 'たんいのへんかん',
        prompt: u.prompt,
        speechText: u.prompt,
        visual: null,
        choices: shuffle(u.choices),
        answer: u.answer,
        explanation: 'せいかいは ' + u.answer + ' だよ！'
      };
    }

    const perChild = randInt(3, 8);
    const children = randInt(3, 7);
    const total = perChild * children;
    const item = pickOne(['りんご', 'あめ', 'えんぴつ', 'シール']);
    return {
      subject: 'math',
      category: 'ぶんしょうだい',
      prompt: item + 'を 1人に ' + perChild + 'こずつ、' + children + '人に くばると ぜんぶで いくつ？',
      speechText: item + 'を ひとりに ' + perChild + 'こずつ、' + children + 'にんに くばると ぜんぶで いくつかな？',
      visual: null,
      choices: buildNumberChoices(total, 6, 70, [-perChild, perChild, -children, children, 2, -2]),
      answer: String(total),
      explanation: perChild + ' × ' + children + ' ＝ ' + total + 'こ だよ！'
    };
  }

  function generateGrade3Japanese() {
    const pattern = randInt(1, 4);
    if (pattern === 1) {
      const item = pickOne(GRADE3_KANJI);
      const pool = GRADE3_KANJI.map(function (k) {
        return k.read;
      });
      return {
        subject: 'japanese',
        category: 'しょう3のかんじ',
        prompt: 'この かんじの よみかたは どれ？',
        speechText: 'この かんじの よみかたは どれかな？',
        visual: { type: 'kanji-card', text: item.kanji },
        choices: buildUniqueStringChoices(item.read, pool),
        answer: item.read,
        explanation: '「' + item.kanji + '」は「' + item.read + '」と よむよ！'
      };
    }

    if (pattern === 2) {
      const item = pickOne(GRADE3_PROVERBS);
      return {
        subject: 'japanese',
        category: 'ことわざ',
        prompt: 'ことわざの（　　）に はいる ことばは どれ？',
        speechText: item.prompt.replace('（　　）', 'まるまる') + '。かっこに はいる ことばは どれかな？',
        visual: { type: 'equation', text: item.prompt },
        choices: shuffle(item.choices),
        answer: item.answer,
        explanation: '「' + item.prompt.replace('（　　）', item.answer) + '」が せいかいだよ！'
      };
    }

    if (pattern === 3) {
      const item = pickOne(GRADE3_ROMAJI);
      return {
        subject: 'japanese',
        category: 'ローマじ',
        prompt: '「' + item.word + '」を ローマじで かくと どれ？',
        speechText: '「' + item.word + '」を ローマじで かくと どれかな？',
        visual: { type: 'kanji-card', text: item.word },
        choices: buildUniqueStringChoices(item.romaji, item.pool),
        answer: item.romaji,
        explanation: '「' + item.word + '」は「' + item.romaji + '」だよ！'
      };
    }

    const okuri = pickOne(GRADE3_OKURIGANA);
    return {
      subject: 'japanese',
      category: 'おくりがな',
      prompt: okuri.prompt,
      speechText: okuri.prompt,
      visual: null,
      choices: shuffle(okuri.choices),
      answer: okuri.answer,
      explanation: 'せいかいは「' + okuri.answer + '」だよ！'
    };
  }

  function generateSingleQuestion(ageLevel, subject) {
    if (ageLevel === 'age_4') {
      return subject === 'math' ? generateAge4Math() : generateAge4Japanese();
    }
    if (ageLevel === 'grade_1') {
      return subject === 'math' ? generateGrade1Math() : generateGrade1Japanese();
    }
    if (ageLevel === 'grade_2') {
      return subject === 'math' ? generateGrade2Math() : generateGrade2Japanese();
    }
    return subject === 'math' ? generateGrade3Math() : generateGrade3Japanese();
  }

  function generateQuizSet(ageLevel, subjectMode) {
    const questions = [];
    const seenKeys = new Set();
    let subjects = [];

    if (subjectMode === 'mix') {
      subjects = shuffle(['math', 'math', 'japanese', 'japanese', Math.random() < 0.5 ? 'math' : 'japanese']);
    } else {
      for (let i = 0; i < QUESTIONS_PER_SET; i++) {
        subjects.push(subjectMode);
      }
    }

    for (let i = 0; i < QUESTIONS_PER_SET; i++) {
      let q = null;
      for (let tries = 0; tries < 20; tries++) {
        const candidate = generateSingleQuestion(ageLevel, subjects[i]);
        const key = candidate.prompt + '|' + candidate.answer + '|' + JSON.stringify(candidate.visual || '');
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          q = candidate;
          break;
        }
        q = candidate;
      }
      questions.push(q);
    }

    return questions;
  }

  /* =========================================================
   * セーブデータ管理（localStorage）
   * ========================================================= */
  function createDefaultSave() {
    return {
      stars: 0,
      stickers: {},
      clears: {
        age_4: 0,
        grade_1: 0,
        grade_2: 0,
        grade_3: 0
      },
      soundOn: true,
      speechOn: true
    };
  }

  function loadSaveData() {
    const fallback = createDefaultSave();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        stars: Number(parsed.stars) || 0,
        stickers: parsed.stickers && typeof parsed.stickers === 'object' ? parsed.stickers : {},
        clears: Object.assign(fallback.clears, parsed.clears || {}),
        soundOn: parsed.soundOn !== false,
        speechOn: parsed.speechOn !== false
      };
    } catch (_err) {
      return fallback;
    }
  }

  function persistSaveData(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_err) {
      // プライベートブラウズ等で保存不可でも続行
    }
  }

  /* =========================================================
   * アプリ状態＆DOM参照
   * ========================================================= */
  const state = {
    save: loadSaveData(),
    selectedAge: 'age_4',
    selectedSubject: 'mix',
    questions: [],
    currentIndex: 0,
    score: 0,
    answered: false,
    pendingReward: null,
    rewardOpened: false
  };

  const dom = {
    headerStarCount: document.getElementById('header-star-count'),
    headerStickerCount: document.getElementById('header-sticker-count'),
    speechToggleBtn: document.getElementById('speech-toggle-btn'),
    speechToggleIcon: document.getElementById('speech-toggle-icon'),
    speechToggleLabel: document.getElementById('speech-toggle-label'),
    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    soundToggleIcon: document.getElementById('sound-toggle-icon'),
    soundToggleLabel: document.getElementById('sound-toggle-label'),
    stickerBookBtn: document.getElementById('sticker-book-btn'),

    screenHome: document.getElementById('screen-home'),
    screenQuiz: document.getElementById('screen-quiz'),
    screenResult: document.getElementById('screen-result'),

    ageGrid: document.getElementById('age-grid'),
    subjectGrid: document.getElementById('subject-grid'),
    startQuizBtn: document.getElementById('start-quiz-btn'),

    quizHomeBtn: document.getElementById('quiz-home-btn'),
    quizAgeBadge: document.getElementById('quiz-age-badge'),
    quizSubjectBadge: document.getElementById('quiz-subject-badge'),
    quizProgressText: document.getElementById('quiz-progress-text'),
    quizProgressFill: document.getElementById('quiz-progress-fill'),
    questionCategoryTag: document.getElementById('question-category-tag'),
    readAloudBtn: document.getElementById('read-aloud-btn'),
    questionPrompt: document.getElementById('question-prompt'),
    questionVisual: document.getElementById('question-visual'),
    correctMarkOverlay: document.getElementById('correct-mark-overlay'),
    choicesGrid: document.getElementById('choices-grid'),
    feedbackBar: document.getElementById('feedback-bar'),
    feedbackEmoji: document.getElementById('feedback-emoji'),
    feedbackTitle: document.getElementById('feedback-title'),
    feedbackDetail: document.getElementById('feedback-detail'),
    nextQuestionBtn: document.getElementById('next-question-btn'),

    confettiLayer: document.getElementById('confetti-layer'),
    resultKicker: document.getElementById('result-kicker'),
    resultHeadline: document.getElementById('result-headline'),
    resultStarsRow: document.getElementById('result-stars-row'),
    resultEarnedStars: document.getElementById('result-earned-stars'),
    resultPerfectBadge: document.getElementById('result-perfect-badge'),
    rewardBoxBtn: document.getElementById('reward-box-btn'),
    rewardReveal: document.getElementById('reward-reveal'),
    rewardStickerCard: document.getElementById('reward-sticker-card'),
    rewardRarityBadge: document.getElementById('reward-rarity-badge'),
    rewardStickerEmoji: document.getElementById('reward-sticker-emoji'),
    rewardStickerName: document.getElementById('reward-sticker-name'),
    rewardNewLabel: document.getElementById('reward-new-label'),
    playAgainBtn: document.getElementById('play-again-btn'),
    resultOpenBookBtn: document.getElementById('result-open-book-btn'),
    resultHomeBtn: document.getElementById('result-home-btn'),

    stickerModal: document.getElementById('sticker-modal'),
    closeModalBtn: document.getElementById('close-modal-btn'),
    modalTotalStars: document.getElementById('modal-total-stars'),
    modalStickerProgress: document.getElementById('modal-sticker-progress'),
    stickerGrid: document.getElementById('sticker-grid')
  };

  /* =========================================================
   * 画面＆ヘッダー更新
   * ========================================================= */
  function showScreen(name) {
    SpeechHelper.stop();
    dom.screenHome.hidden = name !== 'home';
    dom.screenQuiz.hidden = name !== 'quiz';
    dom.screenResult.hidden = name !== 'result';
    dom.screenHome.classList.toggle('is-active', name === 'home');
    dom.screenQuiz.classList.toggle('is-active', name === 'quiz');
    dom.screenResult.classList.toggle('is-active', name === 'result');
  }

  function updateHeaderAndStats() {
    const ownedCount = Object.keys(state.save.stickers).filter(function (id) {
      return state.save.stickers[id] > 0;
    }).length;

    dom.headerStarCount.textContent = String(state.save.stars);
    dom.headerStickerCount.textContent = ownedCount + '/' + STICKER_CATALOG.length;

    SoundEngine.enabled = state.save.soundOn;
    dom.soundToggleBtn.setAttribute('aria-pressed', String(state.save.soundOn));
    dom.soundToggleIcon.textContent = state.save.soundOn ? '🔊' : '🔇';
    dom.soundToggleLabel.textContent = state.save.soundOn ? 'おとON' : 'おとOFF';

    const speechAvailable = SpeechHelper.isSupported();
    SpeechHelper.enabled = state.save.speechOn && speechAvailable;
    dom.speechToggleBtn.hidden = !speechAvailable;
    dom.readAloudBtn.hidden = !speechAvailable;
    dom.speechToggleBtn.setAttribute('aria-pressed', String(state.save.speechOn));
    dom.speechToggleIcon.textContent = state.save.speechOn ? '🗣️' : '🤫';
    dom.speechToggleLabel.textContent = state.save.speechOn ? 'よみあげON' : 'よみあげOFF';

    ['age_4', 'grade_1', 'grade_2', 'grade_3'].forEach(function (ageKey) {
      const count = state.save.clears[ageKey] || 0;
      const cardTag = document.querySelector('[data-clear-age="' + ageKey + '"]');
      if (cardTag) {
        cardTag.textContent = 'クリア ' + count + 'かい';
      }
      const modalStat = document.getElementById('stat-clear-' + ageKey);
      if (modalStat) {
        modalStat.textContent = String(count);
      }
    });
  }

  /* =========================================================
   * クイズ進行
   * ========================================================= */
  function startQuiz() {
    SoundEngine.tap();
    state.questions = generateQuizSet(state.selectedAge, state.selectedSubject);
    state.currentIndex = 0;
    state.score = 0;
    state.answered = false;
    state.pendingReward = null;
    state.rewardOpened = false;

    trackAnalytics('game_start', {
      age_level: state.selectedAge,
      subject: state.selectedSubject
    });

    showScreen('quiz');
    renderCurrentQuestion();
  }

  function renderVisual(visual) {
    dom.questionVisual.innerHTML = '';
    if (!visual) {
      dom.questionVisual.hidden = true;
      return;
    }
    dom.questionVisual.hidden = false;

    if (visual.type === 'emoji-count') {
      const group = document.createElement('div');
      group.className = 'visual-emoji-group';
      for (let i = 0; i < visual.count; i++) {
        const span = document.createElement('span');
        span.textContent = visual.emoji;
        group.appendChild(span);
      }
      dom.questionVisual.appendChild(group);
      return;
    }

    if (visual.type === 'emoji-add') {
      const left = document.createElement('div');
      left.className = 'visual-compare-box';
      left.innerHTML =
        '<div class="visual-compare-items">' + visual.emoji.repeat(visual.a) + '</div>' +
        '<div class="visual-compare-label">' + visual.a + '</div>';

      const plus = document.createElement('div');
      plus.className = 'visual-math-equation';
      plus.textContent = '＋';

      const right = document.createElement('div');
      right.className = 'visual-compare-box';
      right.innerHTML =
        '<div class="visual-compare-items">' + visual.emoji.repeat(visual.b) + '</div>' +
        '<div class="visual-compare-label">' + visual.b + '</div>';

      dom.questionVisual.appendChild(left);
      dom.questionVisual.appendChild(plus);
      dom.questionVisual.appendChild(right);
      return;
    }

    if (visual.type === 'compare-groups') {
      const row = document.createElement('div');
      row.className = 'visual-compare-row';
      visual.groups.forEach(function (g) {
        const box = document.createElement('div');
        box.className = 'visual-compare-box';
        const items = document.createElement('div');
        items.className = 'visual-compare-items';
        items.textContent = g.emoji.repeat(g.count);
        const label = document.createElement('div');
        label.className = 'visual-compare-label';
        label.textContent = g.name;
        box.appendChild(items);
        box.appendChild(label);
        row.appendChild(box);
      });
      dom.questionVisual.appendChild(row);
      return;
    }

    if (visual.type === 'big-emoji') {
      const span = document.createElement('div');
      span.className = 'visual-emoji-big';
      span.textContent = visual.emoji;
      dom.questionVisual.appendChild(span);
      return;
    }

    if (visual.type === 'kanji-card') {
      const card = document.createElement('div');
      card.className = 'visual-kanji-card';
      card.textContent = visual.text;
      dom.questionVisual.appendChild(card);
      return;
    }

    if (visual.type === 'equation') {
      const eq = document.createElement('div');
      eq.className = 'visual-math-equation';
      eq.textContent = visual.text;
      dom.questionVisual.appendChild(eq);
      return;
    }

    if (visual.type === 'clock') {
      dom.questionVisual.appendChild(createClockSvg(visual.hour, visual.minute));
    }
  }

  function renderCurrentQuestion() {
    const q = state.questions[state.currentIndex];
    state.answered = false;

    dom.quizAgeBadge.textContent = AGE_LABELS[state.selectedAge];
    dom.quizSubjectBadge.textContent = SUBJECT_LABELS[q.subject];
    dom.quizProgressText.textContent = (state.currentIndex + 1) + ' / ' + QUESTIONS_PER_SET;
    dom.quizProgressFill.style.width = (((state.currentIndex + 1) / QUESTIONS_PER_SET) * 100) + '%';

    dom.questionCategoryTag.textContent = q.category;
    dom.questionPrompt.textContent = q.prompt;
    dom.correctMarkOverlay.hidden = true;
    dom.feedbackBar.hidden = true;
    dom.feedbackBar.classList.remove('is-correct', 'is-wrong');

    renderVisual(q.visual);

    dom.choicesGrid.innerHTML = '';
    q.choices.forEach(function (choiceText) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = choiceText;
      btn.addEventListener('click', function () {
        handleChoiceClick(choiceText, btn);
      });
      dom.choicesGrid.appendChild(btn);
    });

    if (SpeechHelper.enabled) {
      SpeechHelper.speak(q.speechText || q.prompt);
    }
  }

  function handleChoiceClick(selectedText, clickedBtn) {
    if (state.answered) return;
    state.answered = true;
    SpeechHelper.stop();

    const q = state.questions[state.currentIndex];
    const isCorrect = selectedText === q.answer;
    const buttons = dom.choicesGrid.querySelectorAll('.choice-btn');

    buttons.forEach(function (btn) {
      btn.disabled = true;
      if (btn.textContent === q.answer) {
        btn.classList.add('is-correct');
      } else if (btn === clickedBtn && !isCorrect) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dimmed');
      }
    });

    if (isCorrect) {
      state.score += 1;
      SoundEngine.correct();
      dom.correctMarkOverlay.hidden = false;
      dom.feedbackBar.classList.add('is-correct');
      dom.feedbackEmoji.textContent = '🎉';
      dom.feedbackTitle.textContent = 'ピンポーン♪ せいかい！';
      dom.feedbackDetail.textContent = q.explanation;
    } else {
      SoundEngine.wrong();
      dom.feedbackBar.classList.add('is-wrong');
      dom.feedbackEmoji.textContent = '💪';
      dom.feedbackTitle.textContent = 'もういちど チャレンジしてね！';
      dom.feedbackDetail.textContent = 'せいかいは「' + q.answer + '」だよ。' + q.explanation;
    }

    const isLast = state.currentIndex >= QUESTIONS_PER_SET - 1;
    dom.nextQuestionBtn.querySelector('span').textContent = isLast ? 'ごほうびを みる！' : 'つぎへ';
    dom.feedbackBar.hidden = false;
  }

  function handleNextQuestion() {
    SoundEngine.tap();
    if (state.currentIndex < QUESTIONS_PER_SET - 1) {
      state.currentIndex += 1;
      renderCurrentQuestion();
    } else {
      finishQuiz();
    }
  }

  /* =========================================================
   * クリア＆ごほうびシール演出
   * ========================================================= */
  function rollSticker(isPerfect) {
    const roll = Math.random();
    let targetRarity = 'normal';
    if (isPerfect) {
      if (roll < 0.42) {
        targetRarity = 'kira';
      } else if (roll < 0.82) {
        targetRarity = 'rare';
      }
    } else {
      if (roll < 0.12) {
        targetRarity = 'kira';
      } else if (roll < 0.42) {
        targetRarity = 'rare';
      }
    }

    const pool = STICKER_CATALOG.filter(function (s) {
      return s.rarity === targetRarity;
    });
    const unowned = pool.filter(function (s) {
      return !state.save.stickers[s.id];
    });
    if (unowned.length > 0 && Math.random() < 0.7) {
      return pickOne(unowned);
    }
    return pickOne(pool);
  }

  function spawnConfetti() {
    dom.confettiLayer.innerHTML = '';
    const colors = ['#ff6b6b', '#ffd166', '#4cc9f0', '#52d1a0', '#ff85a1', '#9b7ede'];
    for (let i = 0; i < 42; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = randInt(2, 98) + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--dur', (1.8 + Math.random() * 1.4).toFixed(2) + 's');
      piece.style.setProperty('--delay', (Math.random() * 0.45).toFixed(2) + 's');
      dom.confettiLayer.appendChild(piece);
    }
    window.setTimeout(function () {
      dom.confettiLayer.innerHTML = '';
    }, 3600);
  }

  function finishQuiz() {
    const isPerfect = state.score === QUESTIONS_PER_SET;
    const earnedStars = state.score + (isPerfect ? 3 : 1);
    const sticker = rollSticker(isPerfect);
    const prevCount = state.save.stickers[sticker.id] || 0;
    const isNew = prevCount === 0;

    state.save.stars += earnedStars;
    state.save.stickers[sticker.id] = prevCount + 1;
    state.save.clears[state.selectedAge] = (state.save.clears[state.selectedAge] || 0) + 1;
    persistSaveData(state.save);
    updateHeaderAndStats();

    state.pendingReward = { sticker: sticker, isNew: isNew };
    state.rewardOpened = false;

    trackAnalytics('game_clear', {
      age_level: state.selectedAge,
      subject: state.selectedSubject,
      score: state.score
    });

    dom.resultKicker.textContent = isPerfect ? '👑 パーフェクト！すごい！' : '🎉 5もん さいごまで がんばったね！';
    dom.resultHeadline.textContent = QUESTIONS_PER_SET + 'もんちゅう ' + state.score + 'もん せいかい！';
    dom.resultEarnedStars.textContent = '+' + earnedStars + ' ほし ゲット！';
    dom.resultPerfectBadge.hidden = !isPerfect;

    dom.resultStarsRow.innerHTML = '';
    for (let i = 0; i < QUESTIONS_PER_SET; i++) {
      const star = document.createElement('span');
      star.textContent = '⭐';
      if (i >= state.score) {
        star.className = 'result-star-dim';
      }
      dom.resultStarsRow.appendChild(star);
    }

    dom.rewardBoxBtn.hidden = false;
    dom.rewardBoxBtn.classList.remove('is-opening');
    dom.rewardReveal.hidden = true;

    showScreen('result');
    SoundEngine.fanfare();
    spawnConfetti();
  }

  function openRewardBox() {
    if (state.rewardOpened || !state.pendingReward) return;
    state.rewardOpened = true;
    dom.rewardBoxBtn.classList.add('is-opening');
    SoundEngine.sticker();

    const reward = state.pendingReward;
    window.setTimeout(function () {
      dom.rewardBoxBtn.hidden = true;
      dom.rewardStickerCard.className = 'sticker-medal rarity-' + reward.sticker.rarity;
      dom.rewardRarityBadge.textContent = RARITY_LABELS[reward.sticker.rarity];
      dom.rewardStickerEmoji.textContent = reward.sticker.emoji;
      dom.rewardStickerName.textContent = reward.sticker.name;
      dom.rewardNewLabel.textContent = reward.isNew
        ? '✨ あたらしい シールを ゲット！'
        : '💫 もう1まい ゲット！（' + state.save.stickers[reward.sticker.id] + 'まいめ）';
      dom.rewardReveal.hidden = false;
      spawnConfetti();
    }, 280);
  }

  /* =========================================================
   * ごほうびシールちょうモーダル
   * ========================================================= */
  function openStickerModal() {
    SoundEngine.tap();
    updateHeaderAndStats();

    const ownedCount = Object.keys(state.save.stickers).filter(function (id) {
      return state.save.stickers[id] > 0;
    }).length;

    dom.modalTotalStars.textContent = '⭐ ' + state.save.stars;
    dom.modalStickerProgress.textContent = ownedCount + ' / ' + STICKER_CATALOG.length;

    dom.stickerGrid.innerHTML = '';
    STICKER_CATALOG.forEach(function (item) {
      const count = state.save.stickers[item.id] || 0;
      const owned = count > 0;
      const slot = document.createElement('div');
      slot.className = 'sticker-slot rarity-' + item.rarity + (owned ? ' is-owned' : '');

      const emoji = document.createElement('span');
      emoji.className = 'sticker-slot-emoji';
      emoji.textContent = item.emoji;

      const name = document.createElement('span');
      name.className = 'sticker-slot-name';
      name.textContent = owned ? item.name : '？？？';

      const meta = document.createElement('span');
      meta.className = 'sticker-slot-meta';
      meta.textContent = RARITY_LABELS[item.rarity];

      slot.appendChild(emoji);
      slot.appendChild(name);
      slot.appendChild(meta);

      if (count > 1) {
        const countBadge = document.createElement('span');
        countBadge.className = 'sticker-slot-count';
        countBadge.textContent = '×' + count;
        slot.appendChild(countBadge);
      }

      dom.stickerGrid.appendChild(slot);
    });

    dom.stickerModal.hidden = false;
  }

  function closeStickerModal() {
    SoundEngine.tap();
    dom.stickerModal.hidden = true;
  }

  /* =========================================================
   * イベント登録＆初期化
   * ========================================================= */
  function bindEvents() {
    dom.ageGrid.addEventListener('click', function (e) {
      const card = e.target.closest('.age-card');
      if (!card) return;
      SoundEngine.tap();
      state.selectedAge = card.getAttribute('data-age');
      dom.ageGrid.querySelectorAll('.age-card').forEach(function (el) {
        const selected = el === card;
        el.classList.toggle('is-selected', selected);
        el.setAttribute('aria-checked', String(selected));
      });
    });

    dom.subjectGrid.addEventListener('click', function (e) {
      const btn = e.target.closest('.subject-btn');
      if (!btn) return;
      SoundEngine.tap();
      state.selectedSubject = btn.getAttribute('data-subject');
      dom.subjectGrid.querySelectorAll('.subject-btn').forEach(function (el) {
        const selected = el === btn;
        el.classList.toggle('is-selected', selected);
        el.setAttribute('aria-checked', String(selected));
      });
    });

    dom.startQuizBtn.addEventListener('click', startQuiz);
    dom.quizHomeBtn.addEventListener('click', function () {
      SoundEngine.tap();
      showScreen('home');
    });

    dom.readAloudBtn.addEventListener('click', function () {
      SoundEngine.tap();
      const q = state.questions[state.currentIndex];
      if (q) {
        SpeechHelper.speak(q.speechText || q.prompt);
      }
    });

    dom.nextQuestionBtn.addEventListener('click', handleNextQuestion);
    dom.rewardBoxBtn.addEventListener('click', openRewardBox);

    dom.playAgainBtn.addEventListener('click', startQuiz);
    dom.resultOpenBookBtn.addEventListener('click', openStickerModal);
    dom.resultHomeBtn.addEventListener('click', function () {
      SoundEngine.tap();
      showScreen('home');
    });

    dom.soundToggleBtn.addEventListener('click', function () {
      state.save.soundOn = !state.save.soundOn;
      persistSaveData(state.save);
      updateHeaderAndStats();
      if (state.save.soundOn) {
        SoundEngine.tap();
      }
    });

    dom.speechToggleBtn.addEventListener('click', function () {
      SoundEngine.tap();
      state.save.speechOn = !state.save.speechOn;
      if (!state.save.speechOn) {
        SpeechHelper.stop();
      }
      persistSaveData(state.save);
      updateHeaderAndStats();
    });

    dom.stickerBookBtn.addEventListener('click', openStickerModal);
    dom.closeModalBtn.addEventListener('click', closeStickerModal);
    dom.stickerModal.addEventListener('click', function (e) {
      if (e.target === dom.stickerModal) {
        closeStickerModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !dom.stickerModal.hidden) {
        closeStickerModal();
      }
    });
  }

  function init() {
    initAnalytics();
    updateHeaderAndStats();
    bindEvents();
    trackAnalytics('game_app_loaded', { page: 'kids-quiz' });
  }

  init();
})();
