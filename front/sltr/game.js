'use strict';

(() => {
  /* ========================================================================
     1. Constants & Analytics Guard
     ======================================================================== */

  const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];
  const SUIT_SYMBOL = {
    spades: '♠',
    hearts: '♥',
    clubs: '♣',
    diamonds: '♦'
  };
  const SUIT_COLOR = {
    spades: 'black',
    hearts: 'red',
    clubs: 'black',
    diamonds: 'red'
  };
  const SUIT_FOUNDATION_INDEX = {
    spades: 0,
    hearts: 1,
    clubs: 2,
    diamonds: 3
  };
  const RANK_LABEL = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const LEGACY_STORAGE_KEYS = {
    stockSide: 'sltr_stock_side',
    stockPos: 'sltr_stock_pos'
  };
  const sltrStore = window.PStorage ? window.PStorage.namespace('sltr') : null;

  function readPref(slotName, legacyKey, allowed, fallback) {
    if (sltrStore) {
      return sltrStore.getEnum(slotName, allowed, fallback, {
        legacyKeys: legacyKey ? [legacyKey] : []
      });
    }
    try {
      const val = window.localStorage.getItem(legacyKey || slotName);
      if (val && allowed.includes(val)) return val;
    } catch (_err) {
      // Safe fallback when storage is unavailable
    }
    return fallback;
  }

  function writePref(slotName, legacyKey, val) {
    if (sltrStore) {
      sltrStore.setString(slotName, val);
      return;
    }
    try {
      window.localStorage.setItem(legacyKey || slotName, val);
    } catch (_err) {
      // Safe no-op
    }
  }

  function initAnalytics() {
    if (window.GaTracker && typeof window.GaTracker.init === 'function') {
      window.GaTracker.init({
        gameName: 'solitaire',
        configPaths: ['../config.ini'],
        config: {
          send_page_view: true,
          page_title: 'モダン・ソリティア（クロンダイク）',
          page_path: '/front/sltr/index.html'
        },
        defaultParams: {
          game_name: 'solitaire'
        }
      });
    }
  }

  function trackAnalytics(eventName, params) {
    if (window.GaTracker && typeof window.GaTracker.track === 'function') {
      window.GaTracker.track(
        eventName,
        Object.assign({ game_name: 'solitaire' }, params || {})
      );
    }
  }

  /* ========================================================================
     2. Web Audio API Synchronized Sound Engine (Common PAudioUI Backend)
     ======================================================================== */

  class SoundEngine {
    constructor() {
      this.controller =
        window.PAudioUI && typeof window.PAudioUI.createSoundManager === 'function'
          ? window.PAudioUI.createSoundManager({ gameId: 'sltr' })
          : null;
      this._fallbackCtx = null;
      this._fallbackEnabled = true;
      this.noiseBuffer = null;
    }

    get ctx() {
      return this.controller ? this.controller.getRawContext() : this._fallbackCtx;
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
          this.noiseBuffer = this.controller.getNoiseBuffer(0.25);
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
          const length = Math.floor(this._fallbackCtx.sampleRate * 0.25);
          const buffer = this._fallbackCtx.createBuffer(1, length, this._fallbackCtx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
          }
          this.noiseBuffer = buffer;
        }
        return this._fallbackCtx;
      } catch (_err) {
        return null;
      }
    }

    playLift(intensity = 1) {
      const ctx = this.unlock();
      if (!ctx || !this.noiseBuffer) return;

      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, now);
      filter.frequency.exponentialRampToValueAtTime(2550, now + 0.065);
      filter.Q.value = 1.9;

      const gain = ctx.createGain();
      const peak = 0.075 * intensity;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      src.start(now);
      src.stop(now + 0.078);
    }

    playFlip() {
      const ctx = this.unlock();
      if (!ctx || !this.noiseBuffer) return;

      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1950, now);
      filter.frequency.exponentialRampToValueAtTime(860, now + 0.048);
      filter.Q.value = 2.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      src.start(now);
      src.stop(now + 0.058);
    }

    playLand(intensity = 1) {
      const ctx = this.unlock();
      if (!ctx || !this.noiseBuffer) return;

      const now = ctx.currentTime;

      // Crisp paper slap (lowpass noise burst)
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, now);
      lp.frequency.exponentialRampToValueAtTime(240, now + 0.048);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.11 * intensity, now + 0.004);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);

      noise.connect(lp);
      lp.connect(nGain);
      nGain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + 0.056);

      // Soft table thump
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.05);

      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.085 * intensity, now);
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(oGain);
      oGain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    }

    playFoundation(rank) {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;
      const semitones = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
      const idx = Math.max(0, Math.min(semitones.length - 1, (rank || 1) - 1));
      const baseFreq = 440 * Math.pow(2, (semitones[idx] - 9) / 12);

      this.playPluck(baseFreq, now, 0.12, 0.28);
      this.playPluck(baseFreq * 1.5, now + 0.045, 0.075, 0.26);
    }

    playAutoFinishStep(stepIndex) {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;
      const scale = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24];
      const semi = scale[stepIndex % scale.length] + Math.floor(stepIndex / scale.length) * 2;
      const freq = 392 * Math.pow(2, Math.min(semi, 31) / 12);

      this.playPluck(freq, now, 0.095, 0.22);
    }

    playPluck(freq, startTime, peakGain, duration) {
      const ctx = this.ctx;
      if (!ctx) return;

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      const harmonic = ctx.createOscillator();
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, startTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.0001, startTime);
      hGain.gain.linearRampToValueAtTime(peakGain * 0.35, startTime + 0.008);
      hGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.72);

      osc.connect(gain);
      harmonic.connect(hGain);
      gain.connect(ctx.destination);
      hGain.connect(ctx.destination);

      osc.start(startTime);
      harmonic.start(startTime);
      osc.stop(startTime + duration + 0.02);
      harmonic.stop(startTime + duration + 0.02);
    }

    playRecycle() {
      const ctx = this.unlock();
      if (!ctx) return;
      for (let i = 0; i < 4; i++) {
        setTimeout(() => this.playLift(0.65), i * 32);
      }
    }

    playInvalid() {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(105, now + 0.08);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.095);
    }

    playVictoryFanfare() {
      const ctx = this.unlock();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((freq, i) => {
        this.playPluck(freq, now + i * 0.085, 0.13, 0.58);
      });
    }
  }

  /* ========================================================================
     3. Organic Stacking Jitter Generator
     ======================================================================== */

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function createJitter(pileType) {
    switch (pileType) {
      case 'waste':
        return {
          x: randRange(-4.0, 4.0),
          y: randRange(-4.0, 4.0),
          angle: randRange(-4.5, 4.5)
        };
      case 'tableau':
        return {
          x: randRange(-2.5, 2.5),
          y: randRange(-1.0, 1.0),
          angle: randRange(-1.8, 1.8)
        };
      case 'foundation':
        return {
          x: randRange(-2.0, 2.0),
          y: randRange(-2.0, 2.0),
          angle: randRange(-2.5, 2.5)
        };
      case 'stock':
      default:
        return {
          x: randRange(-1.4, 1.4),
          y: randRange(-1.0, 1.0),
          angle: randRange(-1.1, 1.1)
        };
    }
  }

  function cloneJitter(j) {
    return { x: j.x, y: j.y, angle: j.angle };
  }

  /* ========================================================================
     4. Klondike Rules & Solvable Deal Generator (クリア保証配牌)
     ======================================================================== */

  function createDeckCards() {
    const cards = [];
    for (const suit of SUITS) {
      for (let rank = 1; rank <= 13; rank++) {
        cards.push({
          id: `${suit[0].toUpperCase()}-${rank}`,
          suit,
          rank,
          color: SUIT_COLOR[suit],
          faceUp: false,
          jitter: createJitter('stock')
        });
      }
    }
    return cards;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function canPlaceOnFoundation(card, foundationPile, foundationIndex) {
    const expectedSuit = SUITS[foundationIndex];
    if (card.suit !== expectedSuit) return false;
    if (foundationPile.length === 0) return card.rank === 1;
    const top = foundationPile[foundationPile.length - 1];
    return card.rank === top.rank + 1;
  }

  function canPlaceOnTableau(card, tableauPile) {
    if (tableauPile.length === 0) {
      return card.rank === 13;
    }
    const top = tableauPile[tableauPile.length - 1];
    if (!top.faceUp) return false;
    return top.color !== card.color && top.rank === card.rank + 1;
  }

  function isSafeToFoundation(card, foundations) {
    if (card.rank <= 2) return true;
    const oppSuits = card.color === 'red' ? [0, 2] : [1, 3];
    const minOpp = Math.min(
      foundations[oppSuits[0]].length,
      foundations[oppSuits[1]].length
    );
    return card.rank <= minOpp + 1;
  }

  function cloneLiteState(st) {
    return {
      stock: st.stock.map((c) => ({ suit: c.suit, rank: c.rank, color: c.color, faceUp: c.faceUp })),
      waste: st.waste.map((c) => ({ suit: c.suit, rank: c.rank, color: c.color, faceUp: c.faceUp })),
      foundations: st.foundations.map((f) => f.map((c) => ({ suit: c.suit, rank: c.rank, color: c.color, faceUp: true }))),
      tableau: st.tableau.map((col) => col.map((c) => ({ suit: c.suit, rank: c.rank, color: c.color, faceUp: c.faceUp })))
    };
  }

  /**
   * Fast forward Klondike solver used to verify candidate deals are genuinely
   * solvable under the active draw mode (Draw-1 or Draw-3).
   */
  function isDealSolvable(rawDeal, drawCount) {
    const st = cloneLiteState(rawDeal);
    const maxSteps = 260;
    let consecutiveDraws = 0;
    const seenWasteTops = new Set();

    for (let step = 0; step < maxSteps; step++) {
      const fTotal = st.foundations.reduce((sum, f) => sum + f.length, 0);
      if (fTotal === 52) return true;

      let moved = false;

      // 1. Safe foundation moves from tableau or waste
      for (let col = 0; col < 7; col++) {
        const pile = st.tableau[col];
        if (pile.length === 0) continue;
        const top = pile[pile.length - 1];
        const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
        if (canPlaceOnFoundation(top, st.foundations[fIdx], fIdx) && isSafeToFoundation(top, st.foundations)) {
          st.foundations[fIdx].push(pile.pop());
          if (pile.length > 0) pile[pile.length - 1].faceUp = true;
          moved = true;
          break;
        }
      }
      if (moved) {
        consecutiveDraws = 0;
        seenWasteTops.clear();
        continue;
      }

      if (st.waste.length > 0) {
        const top = st.waste[st.waste.length - 1];
        const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
        if (canPlaceOnFoundation(top, st.foundations[fIdx], fIdx) && isSafeToFoundation(top, st.foundations)) {
          st.foundations[fIdx].push(st.waste.pop());
          consecutiveDraws = 0;
          seenWasteTops.clear();
          continue;
        }
      }

      // 2. Tableau stack move that exposes a face-down card or frees an empty column for a King
      let bestTabMove = null;
      let bestScore = -1;
      for (let fromCol = 0; fromCol < 7; fromCol++) {
        const pile = st.tableau[fromCol];
        if (pile.length === 0) continue;
        let firstFaceUp = -1;
        for (let i = 0; i < pile.length; i++) {
          if (pile[i].faceUp) {
            firstFaceUp = i;
            break;
          }
        }
        if (firstFaceUp === -1) continue;
        const movingCard = pile[firstFaceUp];
        const revealsHidden = firstFaceUp > 0;

        for (let toCol = 0; toCol < 7; toCol++) {
          if (fromCol === toCol) continue;
          const dest = st.tableau[toCol];
          if (!canPlaceOnTableau(movingCard, dest)) continue;
          if (movingCard.rank === 13 && firstFaceUp === 0 && dest.length === 0) continue;
          if (!revealsHidden && dest.length === 0) continue;

          const score = (revealsHidden ? 100 + firstFaceUp * 12 : 10) + (dest.length > 0 ? 5 : 0);
          if (score > bestScore) {
            bestScore = score;
            bestTabMove = { fromCol, firstFaceUp, toCol };
          }
        }
      }

      if (bestTabMove) {
        const src = st.tableau[bestTabMove.fromCol];
        const movedCards = src.splice(bestTabMove.firstFaceUp);
        st.tableau[bestTabMove.toCol].push(...movedCards);
        if (src.length > 0) src[src.length - 1].faceUp = true;
        consecutiveDraws = 0;
        seenWasteTops.clear();
        continue;
      }

      // 3. Any non-safe foundation move from tableau top
      for (let col = 0; col < 7; col++) {
        const pile = st.tableau[col];
        if (pile.length === 0) continue;
        const top = pile[pile.length - 1];
        const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
        if (canPlaceOnFoundation(top, st.foundations[fIdx], fIdx)) {
          st.foundations[fIdx].push(pile.pop());
          if (pile.length > 0) pile[pile.length - 1].faceUp = true;
          moved = true;
          break;
        }
      }
      if (moved) {
        consecutiveDraws = 0;
        seenWasteTops.clear();
        continue;
      }

      // 4. Move waste top to tableau or foundation
      if (st.waste.length > 0) {
        const top = st.waste[st.waste.length - 1];
        const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
        if (canPlaceOnFoundation(top, st.foundations[fIdx], fIdx)) {
          st.foundations[fIdx].push(st.waste.pop());
          consecutiveDraws = 0;
          seenWasteTops.clear();
          continue;
        }
        for (let toCol = 0; toCol < 7; toCol++) {
          if (canPlaceOnTableau(top, st.tableau[toCol])) {
            top.faceUp = true;
            st.tableau[toCol].push(st.waste.pop());
            moved = true;
            break;
          }
        }
        if (moved) {
          consecutiveDraws = 0;
          seenWasteTops.clear();
          continue;
        }
      }

      // 5. Draw from stock or recycle waste
      if (st.stock.length > 0) {
        const count = Math.min(drawCount, st.stock.length);
        for (let i = 0; i < count; i++) {
          const c = st.stock.pop();
          c.faceUp = true;
          st.waste.push(c);
        }
        consecutiveDraws++;
        const sig = `${st.stock.length}:${st.waste.length}:${st.waste[st.waste.length - 1].suit}${st.waste[st.waste.length - 1].rank}`;
        if (seenWasteTops.has(sig)) return false;
        seenWasteTops.add(sig);
      } else if (st.waste.length > 0 && consecutiveDraws < 36) {
        while (st.waste.length > 0) {
          const c = st.waste.pop();
          c.faceUp = false;
          st.stock.push(c);
        }
        consecutiveDraws++;
      } else {
        return false;
      }
    }

    return false;
  }

  /**
   * Reverse-engineered guaranteed solvable fallback built directly from completed
   * foundations by peeling cards in reverse topological order (Aces -> Kings)
   * with randomized suit permutations and column assignments.
   */
  function buildReverseConstructedSolvableDeal() {
    const blackSuits = Math.random() < 0.5 ? ['spades', 'clubs'] : ['clubs', 'spades'];
    const redSuits = Math.random() < 0.5 ? ['hearts', 'diamonds'] : ['diamonds', 'hearts'];
    const orderedSuits = [blackSuits[0], redSuits[0], blackSuits[1], redSuits[1]];

    // Build 4 completed foundations and peel cards cleanly from K down to A
    const cardsByRank = [];
    for (let rank = 13; rank >= 1; rank--) {
      const rankGroup = shuffleArray(orderedSuits).map((suit) => ({
        id: `${suit[0].toUpperCase()}-${rank}`,
        suit,
        rank,
        color: SUIT_COLOR[suit],
        faceUp: false,
        jitter: createJitter('stock')
      }));
      cardsByRank.push(...rankGroup);
    }

    // Place higher ranks deeper and lower ranks shallower in tableau so every
    // face-down card is strictly higher or unlocked before it is needed.
    const tableau = [[], [], [], [], [], [], []];
    const colOrder = [6, 5, 4, 3, 2, 1, 0];
    const stock = [];

    let cursor = 0;
    for (let depth = 0; depth < 7; depth++) {
      for (const col of colOrder) {
        if (col >= depth && tableau[col].length < col + 1) {
          // Slight local shuffle within a small window to keep variety while preserving solvability
          const card = cardsByRank[cursor++];
          tableau[col].push(card);
        }
      }
    }

    while (cursor < cardsByRank.length) {
      stock.push(cardsByRank[cursor++]);
    }

    // Reverse stock so lower ranks appear early when drawing
    stock.reverse();

    for (let col = 0; col < 7; col++) {
      const pile = tableau[col];
      for (let i = 0; i < pile.length; i++) {
        pile[i].faceUp = i === pile.length - 1;
        pile[i].jitter = createJitter('tableau');
      }
    }

    return {
      stock,
      waste: [],
      foundations: [[], [], [], []],
      tableau
    };
  }

  function dealFromDeck(deck) {
    const tableau = [[], [], [], [], [], [], []];
    let idx = 0;
    for (let col = 0; col < 7; col++) {
      for (let row = 0; row <= col; row++) {
        const card = deck[idx++];
        card.faceUp = row === col;
        card.jitter = createJitter('tableau');
        tableau[col].push(card);
      }
    }
    const stock = [];
    while (idx < deck.length) {
      const card = deck[idx++];
      card.faceUp = false;
      card.jitter = createJitter('stock');
      stock.push(card);
    }
    return {
      stock,
      waste: [],
      foundations: [[], [], [], []],
      tableau
    };
  }

  function generateSolvableDeal(drawCount) {
    // Attempt up to 48 natural reverse-biased / random shuffles verified by our forward solver
    for (let attempt = 0; attempt < 48; attempt++) {
      const deck = shuffleArray(createDeckCards());
      const candidate = dealFromDeck(deck);
      if (isDealSolvable(candidate, drawCount)) {
        return candidate;
      }
    }
    // Guaranteed solvable reverse-constructed fallback (always 100% clearable)
    return buildReverseConstructedSolvableDeal();
  }

  /* ========================================================================
     5. AI Best-Move Navigator & Deadlock Detection
     ======================================================================== */

  function findCardLabel(card) {
    return `${SUIT_SYMBOL[card.suit]}${RANK_LABEL[card.rank]}`;
  }

  function evaluateDirectMoves(state) {
    const moves = [];

    // 1. Tableau top -> Foundation
    for (let col = 0; col < 7; col++) {
      const pile = state.tableau[col];
      if (pile.length === 0) continue;
      const top = pile[pile.length - 1];
      const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
      if (canPlaceOnFoundation(top, state.foundations[fIdx], fIdx)) {
        const safe = isSafeToFoundation(top, state.foundations);
        const exposesHidden = pile.length >= 2 && !pile[pile.length - 2].faceUp;
        let score = top.rank <= 2 ? 120 : safe ? 96 : 62;
        if (exposesHidden) score += 16;
        moves.push({
          type: 'move',
          from: { pile: 'tableau', index: col, cardIndex: pile.length - 1 },
          to: { pile: 'foundation', index: fIdx },
          cardId: top.id,
          score,
          reason: top.rank <= 2
            ? `${findCardLabel(top)}は迷わず組札へ上げて場を広げましょう`
            : `${findCardLabel(top)}を組札へ収めてクリアに近づけましょう`
        });
      }
    }

    // 2. Waste top -> Foundation
    if (state.waste.length > 0) {
      const top = state.waste[state.waste.length - 1];
      const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
      if (canPlaceOnFoundation(top, state.foundations[fIdx], fIdx)) {
        const safe = isSafeToFoundation(top, state.foundations);
        moves.push({
          type: 'move',
          from: { pile: 'waste', index: 0, cardIndex: state.waste.length - 1 },
          to: { pile: 'foundation', index: fIdx },
          cardId: top.id,
          score: top.rank <= 2 ? 118 : safe ? 94 : 58,
          reason: `捨て札の${findCardLabel(top)}を組札へ上げて有効活用しましょう`
        });
      }
    }

    // 3. Tableau run -> Tableau
    for (let fromCol = 0; fromCol < 7; fromCol++) {
      const pile = state.tableau[fromCol];
      if (pile.length === 0) continue;

      let firstFaceUp = -1;
      for (let i = 0; i < pile.length; i++) {
        if (pile[i].faceUp) {
          firstFaceUp = i;
          break;
        }
      }
      if (firstFaceUp === -1) continue;

      for (let cardIndex = firstFaceUp; cardIndex < pile.length; cardIndex++) {
        const movingCard = pile[cardIndex];
        const revealsHidden = cardIndex > 0 && !pile[cardIndex - 1].faceUp;
        const leavesEmpty = cardIndex === 0;

        for (let toCol = 0; toCol < 7; toCol++) {
          if (fromCol === toCol) continue;
          const dest = state.tableau[toCol];
          if (!canPlaceOnTableau(movingCard, dest)) continue;

          // Prevent pointless King oscillation between empty columns
          if (movingCard.rank === 13 && leavesEmpty && dest.length === 0) continue;

          // Check if splitting a face-up sequence is actually productive (exposes a foundation card)
          let unlocksFoundation = false;
          if (cardIndex > firstFaceUp) {
            const under = pile[cardIndex - 1];
            const fIdx = SUIT_FOUNDATION_INDEX[under.suit];
            if (canPlaceOnFoundation(under, state.foundations[fIdx], fIdx)) {
              unlocksFoundation = true;
            }
          }

          // Skip pointless partial splits that don't expose a hidden card, free a column for a King, or unlock Foundation
          if (!revealsHidden && !unlocksFoundation) {
            if (cardIndex > firstFaceUp) continue;
            // Moving a full face-up stack off a column leaving it empty is useful only if a King is waiting
            const hasWaitingKing = (
              (state.waste.length > 0 && state.waste[state.waste.length - 1].rank === 13) ||
              state.tableau.some((p, idx) => idx !== fromCol && p.some((c, ci) => c.faceUp && c.rank === 13 && ci > 0))
            );
            if (!hasWaitingKing) continue;
          }

          let score = 40;
          let reason = `${findCardLabel(movingCard)}を${toCol + 1}列目へ移動して展開を作りましょう`;
          if (revealsHidden) {
            score = 88 + firstFaceUp * 4;
            reason = `${findCardLabel(movingCard)}を動かして裏向きカードをめくりましょう`;
          } else if (unlocksFoundation) {
            score = 78;
            reason = `${findCardLabel(movingCard)}を移して下のカードを組札へ送る道を開きましょう`;
          } else if (movingCard.rank === 13 && dest.length === 0) {
            score = 74;
            reason = `空いた${toCol + 1}列目に${findCardLabel(movingCard)}を配置して盤面を整理しましょう`;
          }

          moves.push({
            type: 'move',
            from: { pile: 'tableau', index: fromCol, cardIndex },
            to: { pile: 'tableau', index: toCol },
            cardId: movingCard.id,
            score,
            reason
          });
        }
      }
    }

    // 4. Waste top -> Tableau
    if (state.waste.length > 0) {
      const top = state.waste[state.waste.length - 1];
      for (let toCol = 0; toCol < 7; toCol++) {
        if (canPlaceOnTableau(top, state.tableau[toCol])) {
          moves.push({
            type: 'move',
            from: { pile: 'waste', index: 0, cardIndex: state.waste.length - 1 },
            to: { pile: 'tableau', index: toCol },
            cardId: top.id,
            score: top.rank === 13 ? 72 : 70,
            reason: `捨て札の${findCardLabel(top)}を${toCol + 1}列目へ下ろしましょう`
          });
        }
      }
    }

    moves.sort((a, b) => b.score - a.score);
    return moves;
  }

  /**
   * Simulates cycling through the current stock/waste under drawCount to see
   * if any reachable card from the stock can be played to Foundation or Tableau.
   */
  function canCycleYieldMove(state, drawCount) {
    if (state.stock.length === 0 && state.waste.length === 0) return false;

    const simStock = state.stock.slice();
    const simWaste = state.waste.slice();
    const maxCycles = 2;
    let recycles = 0;

    for (let step = 0; step < 60; step++) {
      if (simStock.length === 0) {
        if (simWaste.length === 0 || recycles >= maxCycles) break;
        while (simWaste.length > 0) {
          simStock.push(simWaste.pop());
        }
        recycles++;
      }

      const n = Math.min(drawCount, simStock.length);
      for (let i = 0; i < n; i++) {
        simWaste.push(simStock.pop());
      }

      if (simWaste.length > 0) {
        const top = simWaste[simWaste.length - 1];
        const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
        if (canPlaceOnFoundation(top, state.foundations[fIdx], fIdx)) {
          return true;
        }
        for (let col = 0; col < 7; col++) {
          if (canPlaceOnTableau(top, state.tableau[col])) {
            return true;
          }
        }
      }
    }
    return false;
  }

  function findBestMove(state, drawCount) {
    const directMoves = evaluateDirectMoves(state);
    if (directMoves.length > 0) {
      return directMoves[0];
    }

    if (canCycleYieldMove(state, drawCount)) {
      if (state.stock.length > 0) {
        return {
          type: 'draw',
          reason: '山札をめくって新しい有効カードを探しましょう'
        };
      }
      if (state.waste.length > 0) {
        return {
          type: 'recycle',
          reason: '捨て札を山札に戻して次のチャンスを探しましょう'
        };
      }
    }

    return null;
  }

  /* ========================================================================
     6. Victory Waterfall Canvas (王道の勝利カスケード残像演出)
     ======================================================================== */

  class VictoryWaterfall {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.running = false;
      this.rafId = null;
      this.queue = [];
      this.activeCard = null;
      this.lastTime = 0;
    }

    start(foundationRects, cardW, cardH) {
      this.stop();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.clearRect(0, 0, w, h);
      this.canvas.classList.add('active');

      this.cardW = cardW;
      this.cardH = cardH;
      this.queue = [];

      // Launch from Kings down to Aces across all 4 foundations
      for (let rank = 13; rank >= 1; rank--) {
        for (let f = 0; f < 4; f++) {
          const rect = foundationRects[f];
          this.queue.push({
            suit: SUITS[f],
            rank,
            color: SUIT_COLOR[SUITS[f]],
            x: rect.left,
            y: rect.top
          });
        }
      }

      this.activeCard = null;
      this.running = true;
      this.lastTime = performance.now();
      this.tick(this.lastTime);
    }

    spawnNext() {
      if (this.queue.length === 0) {
        this.activeCard = null;
        return;
      }
      const next = this.queue.shift();
      const dir = Math.random() < 0.5 ? -1 : 1;
      const fromLowerHalf = next.y > window.innerHeight * 0.55;
      this.activeCard = {
        suit: next.suit,
        rank: next.rank,
        color: next.color,
        x: next.x,
        y: next.y,
        vx: dir * randRange(2.8, 6.2),
        vy: fromLowerHalf ? randRange(-17.5, -11.5) : randRange(-9.5, -4.5)
      };
    }

    drawCard(card) {
      const ctx = this.ctx;
      const x = card.x;
      const y = card.y;
      const w = this.cardW;
      const h = this.cardH;
      const r = Math.max(6, Math.min(11, w * 0.09));

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();

      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#f3efe5');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.lineWidth = 1.1;
      ctx.strokeStyle = 'rgba(20, 30, 26, 0.36)';
      ctx.stroke();

      const ink = card.color === 'red' ? '#c81e32' : '#17202a';
      ctx.fillStyle = ink;
      const rankStr = RANK_LABEL[card.rank];
      const sym = SUIT_SYMBOL[card.suit];

      ctx.font = `800 ${Math.round(w * 0.2)}px Inter, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(rankStr, x + w * 0.08, y + h * 0.05);

      ctx.font = `${Math.round(w * 0.19)}px Inter, sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText(sym, x + w * 0.92, y + h * 0.05);

      ctx.font = `${Math.round(w * 0.44)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, x + w * 0.5, y + h * 0.54);

      ctx.restore();
    }

    tick(now) {
      if (!this.running) return;
      const dt = Math.min(2.2, (now - this.lastTime) / 16.666);
      this.lastTime = now;

      if (!this.activeCard) {
        this.spawnNext();
        if (!this.activeCard) {
          this.running = false;
          return;
        }
      }

      const c = this.activeCard;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 0.52 * dt;

      const floorY = window.innerHeight - this.cardH;
      if (c.y >= floorY) {
        c.y = floorY;
        c.vy = -Math.abs(c.vy) * 0.78;
        if (Math.abs(c.vy) < 2.2) {
          c.vy = -4.2;
        }
      }

      // Draw without clearing canvas to preserve classic Solitaire cascading trails
      this.drawCard(c);

      if (c.x < -this.cardW - 20 || c.x > window.innerWidth + 20) {
        this.activeCard = null;
      }

      this.rafId = requestAnimationFrame((t) => this.tick(t));
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.queue = [];
      this.activeCard = null;
      this.canvas.classList.remove('active');
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
    }
  }

  /* ========================================================================
     7. Main Solitaire App (Persistent 52 DOM + FLIP Arc + Physics Drag)
     ======================================================================== */

  class SolitaireGame {
    constructor() {
      this.sound = new SoundEngine();

      // DOM elements
      this.boardStage = document.getElementById('board-stage');
      this.cardLayer = document.getElementById('card-layer');
      this.fxLayer = document.getElementById('fx-layer');
      this.slotStock = document.getElementById('slot-stock');
      this.slotWaste = document.getElementById('slot-waste');
      this.stockCountEl = document.getElementById('stock-count');
      this.slotFoundations = [0, 1, 2, 3].map((i) => document.getElementById(`slot-foundation-${i}`));
      this.slotTableaus = [0, 1, 2, 3, 4, 5, 6].map((i) => document.getElementById(`slot-tableau-${i}`));

      this.statScoreEl = document.getElementById('stat-score');
      this.statMovesEl = document.getElementById('stat-moves');
      this.statTimeEl = document.getElementById('stat-time');
      this.btnDrawMode = document.getElementById('btn-draw-mode');
      this.btnStockSide = document.getElementById('btn-stock-side');
      this.btnStockPos = document.getElementById('btn-stock-pos');
      this.btnSound = document.getElementById('btn-sound');
      this.btnHint = document.getElementById('btn-hint');
      this.btnUndo = document.getElementById('btn-undo');
      this.btnNewGame = document.getElementById('btn-new-game');
      this.themeButtons = Array.from(document.querySelectorAll('.theme-dot'));

      this.advisorBar = document.getElementById('advisor-bar');
      this.advisorBadge = document.getElementById('advisor-badge');
      this.advisorText = document.getElementById('advisor-text');
      this.btnAutoFinish = document.getElementById('btn-auto-finish');
      this.btnRewindValid = document.getElementById('btn-rewind-valid');

      this.victoryOverlay = document.getElementById('victory-overlay');
      this.vScoreEl = document.getElementById('v-score');
      this.vMovesEl = document.getElementById('v-moves');
      this.vTimeEl = document.getElementById('v-time');
      this.btnVictoryReplay = document.getElementById('btn-victory-replay');
      this.btnVictoryWatch = document.getElementById('btn-victory-watch');
      this.waterfall = new VictoryWaterfall(document.getElementById('victory-canvas'));

      // Game & Layout State (persisted via v1:sltr:* namespace)
      this.drawCount = 1;
      this.stockSide = readPref('stock_side', LEGACY_STORAGE_KEYS.stockSide, ['left', 'right'], 'left');
      this.stockPos = readPref('stock_pos', LEGACY_STORAGE_KEYS.stockPos, ['top', 'bottom'], 'top');
      this.theme = readPref('theme', null, ['green', 'dark', 'wafu'], 'green');
      document.body.dataset.theme = this.theme;
      this.themeButtons.forEach((b) =>
        b.classList.toggle('active', b.dataset.themeTarget === this.theme)
      );
      if (this.btnSound) {
        this.btnSound.textContent = this.sound.enabled ? '🔊' : '🔇';
        this.btnSound.setAttribute('aria-pressed', this.sound.enabled ? 'true' : 'false');
      }
      this.state = {
        stock: [],
        waste: [],
        foundations: [[], [], [], []],
        tableau: [[], [], [], [], [], [], []]
      };
      this.history = [];
      this.score = 0;
      this.moves = 0;
      this.elapsedSec = 0;
      this.timerId = null;
      this.hasStartedMove = false;
      this.isWon = false;
      this.isAutoFinishing = false;
      this.autoFinishTimers = [];
      this.watchingCascade = false;
      this.stockEmptyCooldownUntil = 0;

      // Persistent 52-card DOM & Visual State
      this.cardDomMap = new Map();
      this.visualState = new Map();
      this.activeFlights = new Map();
      this.flightSeq = 0;
      this.rafId = null;

      // Drag Physics State
      this.drag = {
        active: false,
        pointerId: null,
        started: false,
        startClientX: 0,
        startClientY: 0,
        lastClientX: 0,
        lastTime: 0,
        vx: 0,
        tilt: 0,
        alignProgress: 0,
        origin: null,
        cards: [],
        grabOffsetX: 0,
        grabOffsetY: 0,
        baseX: 0,
        baseY: 0,
        gapY: 24,
        startAngles: [],
        dropTarget: null
      };

      this.initPersistentCards();
      this.applyLayoutAttributes();
      this.bindEvents();
      if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
        window.PAudioUI.bindPortalBackLinks('solitaire');
      }
      initAnalytics();
      trackAnalytics('app_loaded', {
        draw_mode: this.drawCount,
        stock_side: this.stockSide,
        stock_pos: this.stockPos,
        theme: this.theme
      });
      this.startNewGame(false);
    }

    applyLayoutAttributes() {
      this.boardStage.dataset.stockSide = this.stockSide;
      this.boardStage.dataset.stockPos = this.stockPos;

      if (this.btnStockSide) {
        const isRight = this.stockSide === 'right';
        this.btnStockSide.textContent = isRight ? '右▶' : '◀左';
        this.btnStockSide.classList.toggle('is-custom', isRight);
        this.btnStockSide.setAttribute(
          'aria-label',
          isRight ? '山札の左右位置：現在右（クリックで左へ切替）' : '山札の左右位置：現在左（クリックで右へ切替）'
        );
      }

      if (this.btnStockPos) {
        const isBottom = this.stockPos === 'bottom';
        this.btnStockPos.textContent = isBottom ? '▼下' : '▲上';
        this.btnStockPos.classList.toggle('is-custom', isBottom);
        this.btnStockPos.setAttribute(
          'aria-label',
          isBottom ? '山札の上下位置：現在下部（クリックで上部へ切替）' : '山札の上下位置：現在上部（クリックで下部へ切替）'
        );
      }
    }

    updateBoardLayout(nextSide, nextPos) {
      if (nextSide === this.stockSide && nextPos === this.stockPos) return;
      this.cancelDrag(false);
      this.stockSide = nextSide;
      this.stockPos = nextPos;
      writePref('stock_side', LEGACY_STORAGE_KEYS.stockSide, this.stockSide);
      writePref('stock_pos', LEGACY_STORAGE_KEYS.stockPos, this.stockPos);

      this.applyLayoutAttributes();
      // Force synchronous layout reflow so slot coordinates reflect the new grid order immediately
      void this.boardStage.offsetHeight;

      this.sound.playLift(0.7);
      let landedSoundPlayed = false;
      this.syncBoardVisuals({
        animate: true,
        duration: 310,
        arcHeight: 34,
        onCardLand: () => {
          if (!landedSoundPlayed) {
            landedSoundPlayed = true;
            this.sound.playLand(0.65);
          }
        }
      });

      if (!this.isWon && !this.advisorBar.classList.contains('is-deadlock')) {
        const posLabel = this.stockPos === 'bottom' ? '下部' : '上部';
        const sideLabel = this.stockSide === 'right' ? '右' : '左';
        this.setAdvisorMessage(
          'AIナビ',
          `山札をボード${posLabel}・${sideLabel}側に配置しました。プレイ中でも自在に切り替えられます。`,
          'normal'
        );
      }

      trackAnalytics('layout_change', {
        stock_side: this.stockSide,
        stock_pos: this.stockPos
      });
    }

    /* ----------------------------------------------------------------------
       Persistent 52-Card DOM Creation (Created ONCE, Never Destroyed)
       ---------------------------------------------------------------------- */

    initPersistentCards() {
      const deck = createDeckCards();
      for (const card of deck) {
        const el = document.createElement('div');
        el.className = 'playing-card is-face-down';
        el.dataset.cardId = card.id;
        el.dataset.suit = card.suit;
        el.dataset.rank = String(card.rank);
        el.dataset.color = card.color;

        const bounce = document.createElement('div');
        bounce.className = 'card-bounce';

        const inner = document.createElement('div');
        inner.className = 'card-inner';

        const front = document.createElement('div');
        front.className = 'card-face card-front';
        front.innerHTML = this.buildCardFrontMarkup(card);

        const back = document.createElement('div');
        back.className = 'card-face card-back';
        back.innerHTML = '<div class="card-back-art"><div class="card-back-medallion">✦</div></div>';

        inner.appendChild(front);
        inner.appendChild(back);
        bounce.appendChild(inner);
        el.appendChild(bounce);

        this.cardLayer.appendChild(el);
        this.cardDomMap.set(card.id, { el, bounce, inner });
        this.visualState.set(card.id, {
          x: 0,
          y: 0,
          angle: 0,
          scale: 1,
          rotY: 180,
          z: 1
        });
      }
    }

    buildCardFrontMarkup(card) {
      const rankLabel = RANK_LABEL[card.rank];
      const symbol = SUIT_SYMBOL[card.suit];
      let centerHtml = '';

      if (card.rank === 1) {
        centerHtml = `<div class="center-ace"><span class="center-suit">${symbol}</span></div>`;
      } else if (card.rank >= 11) {
        const crown = card.rank === 13 ? '♛' : card.rank === 12 ? '♕' : '⚜';
        centerHtml = `
          <div class="center-court">
            <span class="court-crown">${crown}</span>
            <span class="court-letter">${rankLabel}</span>
            <span class="court-pip">${symbol}</span>
          </div>
        `;
      } else {
        centerHtml = `<span class="center-suit">${symbol}</span>`;
      }

      return `
        <div class="card-header">
          <span class="corner-rank">${rankLabel}</span>
          <span class="corner-suit">${symbol}</span>
        </div>
        <div class="card-center">${centerHtml}</div>
        <div class="card-footer">
          <span class="corner-rank">${rankLabel}</span>
          <span class="corner-suit">${symbol}</span>
        </div>
      `;
    }

    /* ----------------------------------------------------------------------
       Event Bindings
       ---------------------------------------------------------------------- */

    bindEvents() {
      // Stock keyboard access (pointer/touch is unified in onPointerDown so drawing the final card never triggers a follow-up click on #slot-stock)
      this.slotStock.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.sound.unlock();
          this.handleStockClick();
        }
      });

      // Card Pointer Events (Delegated on boardStage to support both #card-layer and #fx-layer)
      this.boardStage.addEventListener('pointerdown', (e) => this.onPointerDown(e));
      window.addEventListener('pointermove', (e) => this.onPointerMove(e));
      window.addEventListener('pointerup', (e) => this.onPointerUp(e));
      window.addEventListener('pointercancel', (e) => this.onPointerUp(e));

      // UI Controls
      this.btnDrawMode.addEventListener('click', () => {
        this.sound.unlock();
        this.drawCount = this.drawCount === 1 ? 3 : 1;
        this.btnDrawMode.textContent = this.drawCount === 1 ? '1枚めくり' : '3枚めくり';
        this.startNewGame(true);
      });

      if (this.btnStockSide) {
        this.btnStockSide.addEventListener('click', () => {
          this.sound.unlock();
          const nextSide = this.stockSide === 'left' ? 'right' : 'left';
          this.updateBoardLayout(nextSide, this.stockPos);
        });
      }

      if (this.btnStockPos) {
        this.btnStockPos.addEventListener('click', () => {
          this.sound.unlock();
          const nextPos = this.stockPos === 'top' ? 'bottom' : 'top';
          this.updateBoardLayout(this.stockSide, nextPos);
        });
      }

      const bindBtn =
        window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
          ? window.PAudioUI.bindAction
          : (el, fn) => el && el.addEventListener('click', fn);

      this.themeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const theme = btn.dataset.themeTarget;
          this.theme = theme;
          document.body.dataset.theme = theme;
          writePref('theme', null, theme);
          this.themeButtons.forEach((b) => b.classList.toggle('active', b === btn));
        });
      });

      bindBtn(
        this.btnSound,
        () => {
          this.sound.enabled = !this.sound.enabled;
          this.btnSound.textContent = this.sound.enabled ? '🔊' : '🔇';
          this.btnSound.setAttribute('aria-pressed', this.sound.enabled ? 'true' : 'false');
          if (this.sound.enabled) {
            this.sound.unlock();
            this.sound.playFlip();
          }
        },
        { cooldownMs: 180 }
      );

      this.btnHint.addEventListener('click', () => {
        this.sound.unlock();
        this.showHint();
      });

      this.btnUndo.addEventListener('click', () => {
        this.sound.unlock();
        this.undo();
      });

      bindBtn(this.btnNewGame, () => {
        this.sound.unlock();
        this.startNewGame(true);
      });

      bindBtn(this.btnAutoFinish, () => {
        this.sound.unlock();
        this.triggerAutoFinish();
      });

      bindBtn(this.btnRewindValid, () => {
        this.sound.unlock();
        this.rewindToLastValidTurn();
      });

      bindBtn(this.btnVictoryReplay, () => {
        this.sound.unlock();
        this.startNewGame(true);
      });

      this.btnVictoryWatch.addEventListener('click', () => {
        this.victoryOverlay.classList.add('hidden');
        this.watchingCascade = true;
      });

      window.addEventListener('click', () => {
        if (this.watchingCascade) {
          this.watchingCascade = false;
          this.victoryOverlay.classList.remove('hidden');
        }
      }, true);

      // Keyboard shortcuts (Ctrl/Cmd+Z undo, H hint)
      window.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          this.undo();
        } else if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey) {
          this.showHint();
        }
      });

      // Responsive layout recalculation on resize
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          this.syncBoardVisuals({ animate: false });
        }, 60);
      });
    }

    /* ----------------------------------------------------------------------
       New Game & Opening Deal Wave (30ms Staggered Arc + 3D Flip)
       ---------------------------------------------------------------------- */

    startNewGame(isUserInitiated) {
      this.clearAutoFinishTimers();
      this.waterfall.stop();
      this.watchingCascade = false;
      this.victoryOverlay.classList.add('hidden');
      this.clearHintHighlights();
      this.activeFlights.clear();
      this.cancelDrag(false);

      this.isWon = false;
      this.isAutoFinishing = false;
      this.stockEmptyCooldownUntil = 0;
      this.history = [];
      this.score = 0;
      this.moves = 0;
      this.elapsedSec = 0;
      this.hasStartedMove = false;
      this.stopTimer();
      this.updateHud();

      // Generate guaranteed solvable Klondike deal
      this.state = generateSolvableDeal(this.drawCount);

      // Place all 52 cards initially stacked at Stock position (face-down) for opening deal wave
      const stockPos = this.getSlotCoords(this.slotStock);
      for (const card of this.getAllCards()) {
        const dom = this.cardDomMap.get(card.id);
        if (dom.el.parentElement !== this.cardLayer) {
          this.cardLayer.appendChild(dom.el);
        }
        dom.el.classList.remove('is-dragging', 'is-flying', 'hint-source', 'hint-target', 'drop-valid');
        dom.el.classList.add('is-face-down');

        const startVis = {
          x: stockPos.x,
          y: stockPos.y,
          angle: randRange(-1.0, 1.0),
          scale: 1,
          rotY: 180,
          z: 5
        };
        this.visualState.set(card.id, startVis);
        this.applyCardTransform(card.id, startVis);
      }

      // Build rhythmic row-by-row dealing order (col 0..6, 1..6, ..., 6)
      const dealOrder = [];
      for (let row = 0; row < 7; row++) {
        for (let col = row; col < 7; col++) {
          const card = this.state.tableau[col][row];
          if (card) {
            dealOrder.push({ card, col, row, isTop: row === col });
          }
        }
      }

      const targets = this.computeTargetLayout();

      // Position stock cards cleanly right away
      for (const card of this.state.stock) {
        const tgt = targets.get(card.id);
        this.visualState.set(card.id, tgt);
        this.applyCardTransform(card.id, tgt);
      }

      // Launch 28 tableau cards at 30ms stagger with parabolic arcs & top-card 3D flips
      dealOrder.forEach((item, index) => {
        const tgt = targets.get(item.card.id);
        const delay = index * 30;
        this.launchFlight(item.card.id, tgt, {
          delay,
          duration: item.isTop ? 360 : 300,
          arcHeight: item.isTop ? 58 : 42,
          liftScale: 1.06,
          onLaunch: () => {
            if (isUserInitiated && index % 2 === 0) {
              this.sound.playLift(0.55);
            }
          },
          onLand: () => {
            if (isUserInitiated) {
              if (item.isTop) {
                this.sound.playFlip();
              } else if (index % 3 === 0) {
                this.sound.playLand(0.45);
              }
            }
            const dom = this.cardDomMap.get(item.card.id);
            dom.el.classList.toggle('is-face-down', !item.card.faceUp);
          }
        });
      });

      this.setAdvisorMessage(
        'AIナビ',
        `クリア保証配牌（${this.drawCount}枚めくり）を配りました。タップで自動移動、ドラッグで自在に重ねられます。`,
        'normal'
      );
      this.updateStockBadge();
      this.updateAutoFinishAvailability();

      trackAnalytics('game_start', {
        draw_mode: this.drawCount,
        guaranteed_solvable: true
      });
    }

    /* ----------------------------------------------------------------------
       Timer & HUD
       ---------------------------------------------------------------------- */

    ensureTimerStarted() {
      if (this.hasStartedMove) return;
      this.hasStartedMove = true;
      this.stopTimer();
      this.timerId = setInterval(() => {
        if (!this.isWon) {
          this.elapsedSec++;
          this.statTimeEl.textContent = this.formatTime(this.elapsedSec);
        }
      }, 1000);
    }

    stopTimer() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }

    formatTime(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    updateHud() {
      this.statScoreEl.textContent = String(this.score);
      this.statMovesEl.textContent = String(this.moves);
      this.statTimeEl.textContent = this.formatTime(this.elapsedSec);
      this.btnUndo.disabled = this.history.length === 0 || this.isAutoFinishing;
      this.updateStockBadge();
    }

    updateStockBadge() {
      const count = this.state.stock.length;
      const wasteCount = this.state.waste.length;
      const isEmpty = count === 0;
      const canRecycle = isEmpty && wasteCount > 0;
      const isExhausted = isEmpty && wasteCount === 0;

      this.stockCountEl.textContent = String(count);
      this.stockCountEl.style.opacity = count > 0 ? '1' : '0';

      this.slotStock.classList.toggle('is-empty', isEmpty);
      this.slotStock.classList.toggle('can-recycle', canRecycle);
      this.slotStock.classList.toggle('is-exhausted', isExhausted);
      this.slotStock.setAttribute(
        'aria-label',
        !isEmpty
          ? `山札を引く（残り${count}枚）`
          : canRecycle
            ? '山札は空です（タップで捨て札を山札に戻す）'
            : '山札なし'
      );
    }

    /* ----------------------------------------------------------------------
       Undo History (Preserves Exact Organic Jitter!)
       ---------------------------------------------------------------------- */

    cloneStateWithJitter(st) {
      const cloneCard = (c) => ({
        id: c.id,
        suit: c.suit,
        rank: c.rank,
        color: c.color,
        faceUp: c.faceUp,
        jitter: cloneJitter(c.jitter)
      });
      return {
        stock: st.stock.map(cloneCard),
        waste: st.waste.map(cloneCard),
        foundations: st.foundations.map((f) => f.map(cloneCard)),
        tableau: st.tableau.map((col) => col.map(cloneCard))
      };
    }

    pushHistorySnapshot() {
      const hadProductiveMove = evaluateDirectMoves(this.state).length > 0 || canCycleYieldMove(this.state, this.drawCount);
      this.history.push({
        state: this.cloneStateWithJitter(this.state),
        score: this.score,
        moves: this.moves,
        hadProductiveMove
      });
    }

    undo() {
      if (this.history.length === 0 || this.isAutoFinishing) return;
      this.clearAutoFinishTimers();
      this.cancelDrag(false);
      this.clearHintHighlights();

      const snapshot = this.history.pop();
      this.state = snapshot.state;
      this.score = snapshot.score;
      this.moves = snapshot.moves;
      this.stockEmptyCooldownUntil = 0;

      this.syncBoardVisuals({
        animate: true,
        duration: 280,
        arcHeight: 44,
        soundMode: 'undo'
      });

      this.updateHud();
      this.afterLogicalStateChange(false);
    }

    rewindToLastValidTurn() {
      if (this.history.length === 0 || this.isAutoFinishing) return;
      this.clearAutoFinishTimers();
      this.cancelDrag(false);
      this.clearHintHighlights();

      // Walk back until we find a state that has a direct productive move (preferring earlier decision points)
      let targetIdx = this.history.length - 1;
      for (let i = this.history.length - 1; i >= 0; i--) {
        const direct = evaluateDirectMoves(this.history[i].state);
        if (direct.length > 0) {
          targetIdx = i;
          break;
        }
      }

      const snapshot = this.history[targetIdx];
      this.history.length = targetIdx;
      this.state = snapshot.state;
      this.score = snapshot.score;
      this.moves = snapshot.moves;
      this.stockEmptyCooldownUntil = 0;

      this.syncBoardVisuals({
        animate: true,
        duration: 330,
        arcHeight: 54,
        soundMode: 'undo'
      });

      this.updateHud();
      this.btnRewindValid.classList.add('hidden');
      this.setAdvisorMessage('AIナビ', '最後の有効ターンまで巻き戻しました。ヒントボタンで次の一手を確認できます。', 'normal');
      this.updateAutoFinishAvailability();
    }

    /* ----------------------------------------------------------------------
       Layout Geometry Computation (100dvh Fit + Organic Jitter)
       ---------------------------------------------------------------------- */

    getStageRect() {
      return this.boardStage.getBoundingClientRect();
    }

    getSlotCoords(slotEl) {
      const stageRect = this.getStageRect();
      const rect = slotEl.getBoundingClientRect();
      return {
        x: rect.left - stageRect.left,
        y: rect.top - stageRect.top,
        w: rect.width,
        h: rect.height
      };
    }

    getAllCards() {
      const all = [];
      all.push(...this.state.stock, ...this.state.waste);
      for (const f of this.state.foundations) all.push(...f);
      for (const col of this.state.tableau) all.push(...col);
      return all;
    }

    computeTargetLayout() {
      const targets = new Map();
      const stageRect = this.getStageRect();
      const stockRect = this.getSlotCoords(this.slotStock);
      const wasteRect = this.getSlotCoords(this.slotWaste);
      const cardW = stockRect.w;
      const cardH = stockRect.h;

      // 1. Stock Pile (subtle uneven deck edges & thickness)
      this.state.stock.forEach((card, idx) => {
        const stackLift = -Math.min(idx, 16) * 0.24;
        targets.set(card.id, {
          x: stockRect.x + card.jitter.x + stackLift * 0.35,
          y: stockRect.y + card.jitter.y + stackLift,
          angle: card.jitter.angle,
          scale: 1,
          rotY: 180,
          z: 10 + idx
        });
      });

      // 2. Waste Pile (lively organic scatter; 3-card fan in Draw-3 mode)
      const wasteLen = this.state.waste.length;
      const visibleCount = this.drawCount === 3 ? Math.min(3, wasteLen) : Math.min(1, wasteLen);
      const fanStep = Math.min(cardW * 0.34, 34);

      this.state.waste.forEach((card, idx) => {
        let fanOffset = 0;
        if (this.drawCount === 3 && wasteLen > 0) {
          const firstVisibleIdx = Math.max(0, wasteLen - visibleCount);
          if (this.stockSide === 'right') {
            if (idx < firstVisibleIdx) {
              fanOffset = -(visibleCount - 1) * fanStep;
            } else {
              const visIdx = idx - firstVisibleIdx;
              fanOffset = -(visibleCount - 1 - visIdx) * fanStep;
            }
          } else if (idx >= firstVisibleIdx) {
            fanOffset = (idx - firstVisibleIdx) * fanStep;
          }
        }
        const stackLift = -Math.min(idx, 12) * 0.16;
        targets.set(card.id, {
          x: wasteRect.x + fanOffset + card.jitter.x,
          y: wasteRect.y + card.jitter.y + stackLift,
          angle: card.jitter.angle,
          scale: 1,
          rotY: 0,
          z: 50 + idx
        });
      });

      // 3. Foundations (layered deck thickness + slight peek jitter)
      this.state.foundations.forEach((pile, fIdx) => {
        const fRect = this.getSlotCoords(this.slotFoundations[fIdx]);
        pile.forEach((card, idx) => {
          const stackLift = -idx * 0.3;
          targets.set(card.id, {
            x: fRect.x + card.jitter.x,
            y: fRect.y + card.jitter.y + stackLift,
            angle: card.jitter.angle,
            scale: 1,
            rotY: 0,
            z: 90 + fIdx * 16 + idx
          });
        });
      });

      // 4. Tableau Columns (dynamic vertical compression to guarantee 100dvh fit)
      const baseFaceDownGap = Math.max(8, Math.min(15, cardH * 0.11));
      const baseFaceUpGap = Math.max(20, Math.min(32, cardH * 0.255));

      this.state.tableau.forEach((pile, colIdx) => {
        const tRect = this.getSlotCoords(this.slotTableaus[colIdx]);
        const bottomBoundary = this.stockPos === 'bottom'
          ? Math.max(tRect.y + cardH + 12, stockRect.y - 14)
          : stageRect.height - 10;
        const availableH = Math.max(cardH + 12, bottomBoundary - tRect.y);

        let faceDownCount = 0;
        let faceUpCount = 0;
        for (let i = 0; i < pile.length - 1; i++) {
          if (pile[i].faceUp) faceUpCount++;
          else faceDownCount++;
        }

        const neededExtra = faceDownCount * baseFaceDownGap + faceUpCount * baseFaceUpGap;
        const maxExtra = Math.max(12, availableH - cardH);
        const compress = neededExtra > maxExtra ? maxExtra / neededExtra : 1;

        let downGap = Math.max(6, baseFaceDownGap * compress);
        let upGap = Math.max(15, baseFaceUpGap * compress);

        if (this.stockPos === 'bottom') {
          const actualExtra = faceDownCount * downGap + faceUpCount * upGap;
          if (actualExtra > maxExtra && actualExtra > 0) {
            const strictScale = maxExtra / actualExtra;
            downGap *= strictScale;
            upGap *= strictScale;
          }
        }

        let curY = tRect.y;
        pile.forEach((card, idx) => {
          targets.set(card.id, {
            x: tRect.x + card.jitter.x,
            y: curY + card.jitter.y,
            angle: card.jitter.angle,
            scale: 1,
            rotY: card.faceUp ? 0 : 180,
            z: 160 + colIdx * 25 + idx
          });
          curY += card.faceUp ? upGap : downGap;
        });
      });

      return targets;
    }

    /* ----------------------------------------------------------------------
       FLIP Parabolic Flight Engine (Topmost #fx-layer, Non-Blocking)
       ---------------------------------------------------------------------- */

    applyCardTransform(cardId, vis) {
      const dom = this.cardDomMap.get(cardId);
      if (!dom) return;
      dom.el.style.transform = `translate3d(${vis.x.toFixed(2)}px, ${vis.y.toFixed(2)}px, 0) rotate(${vis.angle.toFixed(2)}deg) scale(${vis.scale.toFixed(4)})`;
      dom.el.style.zIndex = String(Math.round(vis.z));
      dom.inner.style.transform = `rotateY(${vis.rotY.toFixed(1)}deg)`;
    }

    launchFlight(cardId, target, options = {}) {
      const dom = this.cardDomMap.get(cardId);
      const start = this.visualState.get(cardId);
      if (!dom || !start) return;

      const dx = target.x - start.x;
      const dy = target.y - start.y;
      const dist = Math.hypot(dx, dy);
      const rotChanged = Math.abs(target.rotY - start.rotY) > 1;
      const angleChanged = Math.abs(target.angle - start.angle) > 0.25;

      if (dist < 0.8 && !rotChanged && !angleChanged && Math.abs(start.scale - target.scale) < 0.005) {
        this.activeFlights.delete(cardId);
        this.visualState.set(cardId, Object.assign({}, target));
        if (dom.el.parentElement !== this.cardLayer) {
          this.cardLayer.appendChild(dom.el);
        }
        dom.el.classList.remove('is-flying');
        this.applyCardTransform(cardId, target);
        if (options.onLand) options.onLand();
        return;
      }

      const defaultArc = Math.min(92, Math.max(22, dist * 0.22 + (rotChanged ? 20 : 0)));
      const flightZ = 520 + (++this.flightSeq % 220);

      // Promote persistent DOM node to topmost #fx-layer without destroying it
      if (dom.el.parentElement !== this.fxLayer) {
        this.fxLayer.appendChild(dom.el);
      }
      dom.el.classList.add('is-flying');

      this.activeFlights.set(cardId, {
        cardId,
        startX: start.x,
        startY: start.y,
        startAngle: start.angle,
        startScale: start.scale,
        startRotY: start.rotY,
        endX: target.x,
        endY: target.y,
        endAngle: target.angle,
        endScale: target.scale,
        endRotY: target.rotY,
        endZ: target.z,
        flightZ,
        arcHeight: options.arcHeight !== undefined ? options.arcHeight : defaultArc,
        liftScale: options.liftScale !== undefined ? options.liftScale : 1.06,
        startTime: performance.now(),
        delay: options.delay || 0,
        duration: options.duration || Math.min(370, Math.max(210, 175 + dist * 0.28)),
        launched: false,
        onLaunch: options.onLaunch || null,
        onLand: options.onLand || null
      });

      this.ensureLoopRunning();
    }

    syncBoardVisuals(options = {}) {
      const targets = this.computeTargetLayout();
      const animate = options.animate !== false;
      const movedIds = options.movedIds || null;
      const draggedIds = new Set(this.drag.active && this.drag.started ? this.drag.cards.map((c) => c.id) : []);

      let staggerIdx = 0;
      for (const card of this.getAllCards()) {
        if (draggedIds.has(card.id)) continue;
        const dom = this.cardDomMap.get(card.id);
        const tgt = targets.get(card.id);
        const cur = this.visualState.get(card.id);

        if (!animate) {
          this.activeFlights.delete(card.id);
          if (dom.el.parentElement !== this.cardLayer) {
            this.cardLayer.appendChild(dom.el);
          }
          dom.el.classList.remove('is-flying', 'is-dragging');
          dom.el.classList.toggle('is-face-down', !card.faceUp);
          this.visualState.set(card.id, Object.assign({}, tgt));
          this.applyCardTransform(card.id, tgt);
          continue;
        }

        const isPriority = movedIds ? movedIds.has(card.id) : false;
        const dist = Math.hypot(tgt.x - cur.x, tgt.y - cur.y);
        const flipped = Math.abs(tgt.rotY - cur.rotY) > 1;

        if (dist > 0.8 || flipped || Math.abs(tgt.angle - cur.angle) > 0.3 || Math.abs(cur.scale - 1) > 0.01) {
          const delay = isPriority && options.staggerMs ? staggerIdx * options.staggerMs : 0;
          if (isPriority) staggerIdx++;
          const isFirstMoved = isPriority && staggerIdx === 1;

          this.launchFlight(card.id, tgt, {
            delay,
            duration: options.duration,
            arcHeight: options.arcHeight !== undefined ? options.arcHeight : (isPriority ? undefined : 14),
            liftScale: isPriority ? 1.06 : 1.02,
            onLaunch: () => {
              if (options.soundMode === 'undo' && isFirstMoved) {
                this.sound.playLift(0.75);
              }
            },
            onLand: () => {
              dom.el.classList.toggle('is-face-down', !card.faceUp);
              if (options.onCardLand) {
                options.onCardLand(card, isFirstMoved);
              } else if (options.soundMode === 'undo' && isFirstMoved) {
                this.sound.playLand(0.65);
              }
            }
          });
        } else {
          this.activeFlights.delete(card.id);
          if (dom.el.parentElement !== this.cardLayer) {
            this.cardLayer.appendChild(dom.el);
          }
          dom.el.classList.remove('is-flying', 'is-dragging');
          dom.el.classList.toggle('is-face-down', !card.faceUp);
          this.visualState.set(card.id, Object.assign({}, tgt));
          this.applyCardTransform(card.id, tgt);
        }
      }
    }

    ensureLoopRunning() {
      if (this.rafId !== null) return;
      this.rafId = requestAnimationFrame((t) => this.animationTick(t));
    }

    animationTick(now) {
      let needsMore = false;

      // 1. Update active FLIP parabolic flights
      for (const [cardId, f] of Array.from(this.activeFlights.entries())) {
        const elapsed = now - f.startTime - f.delay;
        if (elapsed < 0) {
          needsMore = true;
          continue;
        }

        if (!f.launched) {
          f.launched = true;
          if (f.onLaunch) f.onLaunch();
        }

        const t = Math.min(1, elapsed / f.duration);
        // Smooth ease-out-cubic with very light landing spring settle
        const ease = 1 - Math.pow(1 - t, 3);
        const arcLift = Math.sin(Math.PI * t) * f.arcHeight;
        const scale = f.startScale + (f.endScale - f.startScale) * ease + (f.liftScale - 1) * Math.sin(Math.PI * t);

        const vis = {
          x: f.startX + (f.endX - f.startX) * ease,
          y: f.startY + (f.endY - f.startY) * ease - arcLift,
          angle: f.startAngle + (f.endAngle - f.startAngle) * ease,
          scale,
          rotY: f.startRotY + (f.endRotY - f.startRotY) * ease,
          z: t < 1 ? f.flightZ : f.endZ
        };

        this.visualState.set(cardId, vis);
        this.applyCardTransform(cardId, vis);

        if (t >= 1) {
          this.activeFlights.delete(cardId);
          const dom = this.cardDomMap.get(cardId);
          if (dom) {
            if (dom.el.parentElement !== this.cardLayer) {
              this.cardLayer.appendChild(dom.el);
            }
            dom.el.classList.remove('is-flying');
            dom.el.classList.toggle('is-face-down', f.endRotY > 90);
            const finalVis = {
              x: f.endX,
              y: f.endY,
              angle: f.endAngle,
              scale: f.endScale,
              rotY: f.endRotY,
              z: f.endZ
            };
            this.visualState.set(cardId, finalVis);
            this.applyCardTransform(cardId, finalVis);
          }
          if (f.onLand) f.onLand();
        } else {
          needsMore = true;
        }
      }

      // 2. Update Drag Physics (Alignment toward 0deg + Inertia Tilt)
      if (this.drag.active && this.drag.started) {
        needsMore = true;
        const sinceMove = now - this.drag.lastTime;
        if (sinceMove > 28) {
          this.drag.vx *= 0.78;
        }
        const targetTilt = Math.max(-6, Math.min(6, this.drag.vx * 0.26));
        this.drag.tilt += (targetTilt - this.drag.tilt) * 0.24;
        this.drag.alignProgress = Math.min(1, this.drag.alignProgress + 0.22);

        this.drag.cards.forEach((card, idx) => {
          const origAngle = this.drag.startAngles[idx] || 0;
          const alignedAngle = origAngle * (1 - this.drag.alignProgress);
          const trailX = idx * this.drag.tilt * 0.45;
          const vis = {
            x: this.drag.baseX + trailX,
            y: this.drag.baseY + idx * this.drag.gapY,
            angle: alignedAngle + this.drag.tilt,
            scale: 1 + 0.06 * this.drag.alignProgress,
            rotY: 0,
            z: 700 + idx
          };
          this.visualState.set(card.id, vis);
          this.applyCardTransform(card.id, vis);
        });
      }

      if (needsMore) {
        this.rafId = requestAnimationFrame((t) => this.animationTick(t));
      } else {
        this.rafId = null;
      }
    }

    /* ----------------------------------------------------------------------
       Impact Wave Bounce & Foundation Ripple / Star FX
       ---------------------------------------------------------------------- */

    triggerTableauWaveBounce(colIdx, landedCount) {
      const pile = this.state.tableau[colIdx];
      if (!pile || pile.length === 0) return;

      const landedStartIdx = Math.max(0, pile.length - landedCount);
      pile.forEach((card, idx) => {
        const dom = this.cardDomMap.get(card.id);
        if (!dom) return;
        const distFromImpact = Math.abs(idx - landedStartIdx);
        const delayMs = distFromImpact * 18;
        const amp = Math.max(3.2, 6.8 - distFromImpact * 0.45);

        dom.bounce.classList.remove('impact-bounce', 'settle-pop');
        void dom.bounce.offsetWidth;
        dom.bounce.style.setProperty('--impact-delay', `${delayMs}ms`);
        dom.bounce.style.setProperty('--impact-amp', `${amp.toFixed(1)}px`);
        dom.bounce.classList.add('impact-bounce');
      });
    }

    triggerSettlePop(cardId) {
      const dom = this.cardDomMap.get(cardId);
      if (!dom) return;
      dom.bounce.classList.remove('impact-bounce', 'settle-pop');
      void dom.bounce.offsetWidth;
      dom.bounce.classList.add('settle-pop');
    }

    spawnFoundationSparkle(fIdx) {
      const slotCoords = this.getSlotCoords(this.slotFoundations[fIdx]);
      const cx = slotCoords.x + slotCoords.w * 0.5;
      const cy = slotCoords.y + slotCoords.h * 0.5;

      // Luminous expanding ripple ring
      const ripple = document.createElement('div');
      ripple.className = 'fx-ripple';
      ripple.style.left = `${cx}px`;
      ripple.style.top = `${cy}px`;
      this.fxLayer.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());

      // Burst of sparkling star particles
      const starCount = 12;
      for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'fx-star';
        star.textContent = i % 2 === 0 ? '✦' : '★';
        star.style.left = `${cx}px`;
        star.style.top = `${cy}px`;
        const angle = (Math.PI * 2 * i) / starCount + randRange(-0.2, 0.2);
        const radius = randRange(34, 72);
        star.style.setProperty('--tx', `${(Math.cos(angle) * radius).toFixed(1)}px`);
        star.style.setProperty('--ty', `${(Math.sin(angle) * radius).toFixed(1)}px`);
        this.fxLayer.appendChild(star);
        star.addEventListener('animationend', () => star.remove());
      }
    }

    /* ----------------------------------------------------------------------
       Stock Draw & Recycle Actions
       ---------------------------------------------------------------------- */

    handleStockClick() {
      if (this.isWon || this.isAutoFinishing) return;
      this.clearHintHighlights();

      if (this.state.stock.length > 0) {
        this.ensureTimerStarted();
        this.pushHistorySnapshot();

        const count = Math.min(this.drawCount, this.state.stock.length);
        const drawnIds = new Set();
        const drawnCards = [];

        for (let i = 0; i < count; i++) {
          const card = this.state.stock.pop();
          card.faceUp = true;
          card.jitter = createJitter('waste');
          this.state.waste.push(card);
          drawnIds.add(card.id);
          drawnCards.push(card);
        }

        if (this.state.stock.length === 0) {
          // Guard against accidental rapid-tap recycling while the final card lifts off to reveal the empty stock slot
          this.stockEmptyCooldownUntil = performance.now() + 360;
        }

        this.moves++;
        this.updateHud();

        // Animate existing waste cards sliding left + new drawn cards arcing & 3D-flipping
        const targets = this.computeTargetLayout();

        // Slide existing waste cards smoothly
        for (const wCard of this.state.waste) {
          if (drawnIds.has(wCard.id)) continue;
          const tgt = targets.get(wCard.id);
          this.launchFlight(wCard.id, tgt, {
            duration: 210,
            arcHeight: 8,
            liftScale: 1.01
          });
        }

        // Arc-flip newly drawn cards
        drawnCards.forEach((card, idx) => {
          const tgt = targets.get(card.id);
          this.launchFlight(card.id, tgt, {
            delay: idx * 55,
            duration: 310,
            arcHeight: 54,
            liftScale: 1.06,
            onLaunch: () => {
              this.sound.playFlip();
            },
            onLand: () => {
              const dom = this.cardDomMap.get(card.id);
              dom.el.classList.remove('is-face-down');
              this.triggerSettlePop(card.id);
              this.sound.playLand(0.8);
            }
          });
        });

        this.afterLogicalStateChange(true);
      } else if (this.state.waste.length > 0) {
        if (performance.now() < this.stockEmptyCooldownUntil) return;
        // Recycle Waste back into Stock in continuous parabolic arcs
        this.ensureTimerStarted();
        this.pushHistorySnapshot();

        const recycled = [];
        while (this.state.waste.length > 0) {
          const card = this.state.waste.pop();
          card.faceUp = false;
          card.jitter = createJitter('stock');
          this.state.stock.push(card);
          recycled.push(card);
        }

        this.moves++;
        this.score = Math.max(0, this.score - 15);
        this.updateHud();
        this.sound.playRecycle();

        const targets = this.computeTargetLayout();
        const stagger = Math.min(16, Math.max(7, Math.floor(220 / Math.max(1, recycled.length))));

        recycled.forEach((card, idx) => {
          const tgt = targets.get(card.id);
          this.launchFlight(card.id, tgt, {
            delay: idx * stagger,
            duration: 270,
            arcHeight: 46,
            liftScale: 1.04,
            onLand: () => {
              const dom = this.cardDomMap.get(card.id);
              dom.el.classList.add('is-face-down');
              if (idx === recycled.length - 1) {
                this.sound.playLand(0.75);
              }
            }
          });
        });

        this.afterLogicalStateChange(true);
      }
    }

    /* ----------------------------------------------------------------------
       Locate Card & Execute Moves
       ---------------------------------------------------------------------- */

    locateCard(cardId) {
      if (this.state.stock.some((c) => c.id === cardId)) {
        return { pile: 'stock', index: 0, cardIndex: this.state.stock.findIndex((c) => c.id === cardId) };
      }
      const wIdx = this.state.waste.findIndex((c) => c.id === cardId);
      if (wIdx !== -1) {
        return { pile: 'waste', index: 0, cardIndex: wIdx };
      }
      for (let f = 0; f < 4; f++) {
        const idx = this.state.foundations[f].findIndex((c) => c.id === cardId);
        if (idx !== -1) return { pile: 'foundation', index: f, cardIndex: idx };
      }
      for (let col = 0; col < 7; col++) {
        const idx = this.state.tableau[col].findIndex((c) => c.id === cardId);
        if (idx !== -1) return { pile: 'tableau', index: col, cardIndex: idx };
      }
      return null;
    }

    getMovableStack(loc) {
      if (!loc) return null;
      if (loc.pile === 'waste') {
        if (loc.cardIndex !== this.state.waste.length - 1) return null;
        return [this.state.waste[loc.cardIndex]];
      }
      if (loc.pile === 'foundation') {
        const fPile = this.state.foundations[loc.index];
        if (loc.cardIndex !== fPile.length - 1) return null;
        return [fPile[loc.cardIndex]];
      }
      if (loc.pile === 'tableau') {
        const col = this.state.tableau[loc.index];
        const card = col[loc.cardIndex];
        if (!card || !card.faceUp) return null;
        return col.slice(loc.cardIndex);
      }
      return null;
    }

    canExtractCards(from) {
      if (!from) return false;
      if (from.pile === 'waste') {
        return this.state.waste.length > 0;
      }
      if (from.pile === 'foundation') {
        const pile = this.state.foundations[from.index];
        return Boolean(pile && pile.length > 0);
      }
      if (from.pile === 'tableau') {
        const col = this.state.tableau[from.index];
        return Boolean(col && from.cardIndex >= 0 && from.cardIndex < col.length);
      }
      return false;
    }

    executeMove(from, to, options = {}) {
      if (!this.canExtractCards(from)) return false;

      if (!options.skipHistory) {
        this.ensureTimerStarted();
        this.pushHistorySnapshot();
      }

      const movedCards = this.extractCards(from);
      if (!movedCards || movedCards.length === 0) return false;

      // Generate fresh organic jitter for destination pile
      for (const c of movedCards) {
        c.faceUp = true;
        c.jitter = createJitter(to.pile);
      }

      if (to.pile === 'foundation') {
        this.state.foundations[to.index].push(...movedCards);
        this.score += from.pile === 'foundation' ? 0 : 10;
      } else if (to.pile === 'tableau') {
        this.state.tableau[to.index].push(...movedCards);
        if (from.pile === 'waste') this.score += 5;
        else if (from.pile === 'foundation') this.score = Math.max(0, this.score - 10);
      }

      // Auto-reveal newly exposed face-down card on source tableau column
      let revealedCard = null;
      if (from.pile === 'tableau') {
        const srcCol = this.state.tableau[from.index];
        if (srcCol.length > 0 && !srcCol[srcCol.length - 1].faceUp) {
          revealedCard = srcCol[srcCol.length - 1];
          revealedCard.faceUp = true;
          this.score += 5;
        }
      }

      this.moves++;
      this.clearHintHighlights();
      this.updateHud();

      const movedIds = new Set(movedCards.map((c) => c.id));
      const targets = this.computeTargetLayout();

      // Launch flights for moved cards
      movedCards.forEach((card, idx) => {
        const tgt = targets.get(card.id);
        const isLead = idx === 0;
        this.launchFlight(card.id, tgt, {
          delay: options.delay || 0,
          duration: options.duration || (options.fromDrag ? 185 : 290),
          arcHeight: options.fromDrag ? 16 : (to.pile === 'foundation' ? 62 : 46),
          liftScale: options.fromDrag ? 1.03 : 1.06,
          onLaunch: () => {
            if (isLead && !options.fromDrag && !options.silentLaunch) {
              this.sound.playLift(0.85);
            }
          },
          onLand: () => {
            const dom = this.cardDomMap.get(card.id);
            dom.el.classList.remove('is-face-down');
            if (isLead) {
              if (to.pile === 'tableau') {
                this.triggerTableauWaveBounce(to.index, movedCards.length);
                this.sound.playLand(1.0);
              } else if (to.pile === 'foundation') {
                this.triggerSettlePop(card.id);
                this.spawnFoundationSparkle(to.index);
                if (options.autoFinishStep !== undefined) {
                  this.sound.playAutoFinishStep(options.autoFinishStep);
                } else {
                  this.sound.playFoundation(card.rank);
                }
              }
            }
          }
        });
      });

      // Animate newly revealed card 3D flip in place
      if (revealedCard) {
        const revTarget = targets.get(revealedCard.id);
        this.launchFlight(revealedCard.id, revTarget, {
          delay: 95,
          duration: 280,
          arcHeight: 22,
          liftScale: 1.05,
          onLaunch: () => this.sound.playFlip(),
          onLand: () => {
            const dom = this.cardDomMap.get(revealedCard.id);
            dom.el.classList.remove('is-face-down');
          }
        });
      }

      // Gently re-adjust remaining cards in source/dest columns (e.g., vertical compression change or waste fan)
      for (const card of this.getAllCards()) {
        if (movedIds.has(card.id) || (revealedCard && card.id === revealedCard.id)) continue;
        const tgt = targets.get(card.id);
        const cur = this.visualState.get(card.id);
        if (Math.hypot(tgt.x - cur.x, tgt.y - cur.y) > 1.2) {
          this.launchFlight(card.id, tgt, {
            duration: 220,
            arcHeight: 6,
            liftScale: 1.01
          });
        } else {
          this.visualState.set(card.id, Object.assign({}, tgt));
          this.applyCardTransform(card.id, tgt);
        }
      }

      if (!options.skipPostCheck) {
        this.afterLogicalStateChange(true);
      }

      return true;
    }

    extractCards(from) {
      if (from.pile === 'waste') {
        if (this.state.waste.length === 0) return null;
        return [this.state.waste.pop()];
      }
      if (from.pile === 'foundation') {
        const pile = this.state.foundations[from.index];
        if (pile.length === 0) return null;
        return [pile.pop()];
      }
      if (from.pile === 'tableau') {
        const col = this.state.tableau[from.index];
        return col.splice(from.cardIndex);
      }
      return null;
    }

    /* ----------------------------------------------------------------------
       Pointer Drag & Smart Click Handling
       ---------------------------------------------------------------------- */

    onPointerDown(e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (this.isWon || this.isAutoFinishing) return;

      const cardEl = e.target.closest('.playing-card');
      if (!cardEl) {
        if (e.target.closest('#slot-stock')) {
          e.preventDefault();
          this.sound.unlock();
          this.handleStockClick();
        }
        return;
      }

      this.sound.unlock();
      const cardId = cardEl.dataset.cardId;
      const loc = this.locateCard(cardId);
      if (!loc) return;

      // Tapping a card on the Stock triggers draw
      if (loc.pile === 'stock') {
        e.preventDefault();
        this.handleStockClick();
        return;
      }

      const stack = this.getMovableStack(loc);
      if (!stack) return;

      // Interrupt any active flights for the grabbed cards (Non-Blocking!)
      const startAngles = [];
      for (const c of stack) {
        this.activeFlights.delete(c.id);
        const vis = this.visualState.get(c.id);
        startAngles.push(vis ? vis.angle : 0);
      }

      const stageRect = this.getStageRect();
      const leadVis = this.visualState.get(stack[0].id);
      const pointerX = e.clientX - stageRect.left;
      const pointerY = e.clientY - stageRect.top;

      let gapY = 26;
      if (stack.length >= 2) {
        const secondVis = this.visualState.get(stack[1].id);
        gapY = Math.max(18, secondVis.y - leadVis.y);
      }

      this.drag = {
        active: true,
        pointerId: e.pointerId,
        started: false,
        startClientX: e.clientX,
        startClientY: e.clientY,
        lastClientX: e.clientX,
        lastTime: performance.now(),
        vx: 0,
        tilt: 0,
        alignProgress: 0,
        origin: loc,
        cards: stack,
        grabOffsetX: pointerX - leadVis.x,
        grabOffsetY: pointerY - leadVis.y,
        baseX: leadVis.x,
        baseY: leadVis.y,
        gapY,
        startAngles,
        dropTarget: null
      };
    }

    onPointerMove(e) {
      if (!this.drag.active || e.pointerId !== this.drag.pointerId) return;

      const dx = e.clientX - this.drag.startClientX;
      const dy = e.clientY - this.drag.startClientY;

      if (!this.drag.started) {
        if (Math.hypot(dx, dy) < 6) return;
        this.drag.started = true;
        this.clearHintHighlights();
        this.sound.playLift(0.75);

        // Move dragged stack to topmost #fx-layer with elevated shadow
        for (const c of this.drag.cards) {
          const dom = this.cardDomMap.get(c.id);
          if (dom.el.parentElement !== this.fxLayer) {
            this.fxLayer.appendChild(dom.el);
          }
          dom.el.classList.remove('is-flying');
          dom.el.classList.add('is-dragging');
        }
        this.ensureLoopRunning();
      }

      const now = performance.now();
      const dt = Math.max(4, now - this.drag.lastTime);
      const instVx = ((e.clientX - this.drag.lastClientX) / dt) * 16.666;
      this.drag.vx = this.drag.vx * 0.55 + instVx * 0.45;
      this.drag.lastClientX = e.clientX;
      this.drag.lastTime = now;

      const stageRect = this.getStageRect();
      this.drag.baseX = e.clientX - stageRect.left - this.drag.grabOffsetX;
      this.drag.baseY = e.clientY - stageRect.top - this.drag.grabOffsetY;

      this.updateDropHighlight();
    }

    onPointerUp(e) {
      if (!this.drag.active || e.pointerId !== this.drag.pointerId) return;

      const wasDrag = this.drag.started;
      const origin = this.drag.origin;
      const stack = this.drag.cards;
      const target = this.drag.dropTarget;

      this.clearDropHighlights();

      for (const c of stack) {
        const dom = this.cardDomMap.get(c.id);
        dom.el.classList.remove('is-dragging');
      }

      this.drag.active = false;
      this.drag.started = false;

      if (!wasDrag) {
        // Smart Click (1-tap optimal auto-move)
        this.handleSmartClick(origin, stack);
        return;
      }

      if (target) {
        this.executeMove(origin, target, { fromDrag: true });
      } else {
        // Snap back smoothly to original position & preserved organic jitter
        this.sound.playInvalid();
        this.syncBoardVisuals({
          animate: true,
          duration: 240,
          arcHeight: 18
        });
      }
    }

    cancelDrag(restoreVisuals) {
      if (!this.drag.active) return;
      this.clearDropHighlights();
      for (const c of this.drag.cards) {
        const dom = this.cardDomMap.get(c.id);
        dom.el.classList.remove('is-dragging');
      }
      this.drag.active = false;
      this.drag.started = false;
      if (restoreVisuals) {
        this.syncBoardVisuals({ animate: true, duration: 220, arcHeight: 14 });
      }
    }

    findBestDropTarget(stack, cardX, cardY) {
      const lead = stack[0];
      const stockRect = this.getSlotCoords(this.slotStock);
      const cardW = stockRect.w;
      const cardH = stockRect.h;

      const cardBox = {
        left: cardX,
        top: cardY,
        right: cardX + cardW,
        bottom: cardY + cardH
      };

      let best = null;
      let bestArea = 0;

      const overlapArea = (boxA, boxB) => {
        const ow = Math.max(0, Math.min(boxA.right, boxB.right) - Math.max(boxA.left, boxB.left));
        const oh = Math.max(0, Math.min(boxA.bottom, boxB.bottom) - Math.max(boxA.top, boxB.top));
        return ow * oh;
      };

      // Check Foundations (single card only)
      if (stack.length === 1) {
        for (let f = 0; f < 4; f++) {
          if (this.drag.origin.pile === 'foundation' && this.drag.origin.index === f) continue;
          if (!canPlaceOnFoundation(lead, this.state.foundations[f], f)) continue;
          const r = this.getSlotCoords(this.slotFoundations[f]);
          const area = overlapArea(cardBox, { left: r.x - 10, top: r.y - 10, right: r.x + r.w + 10, bottom: r.y + r.h + 10 });
          if (area > bestArea) {
            bestArea = area;
            best = { pile: 'foundation', index: f };
          }
        }
      }

      // Check Tableau Columns
      for (let col = 0; col < 7; col++) {
        if (this.drag.origin.pile === 'tableau' && this.drag.origin.index === col) continue;
        const pile = this.state.tableau[col];
        if (!canPlaceOnTableau(lead, pile)) continue;

        let targetBox;
        if (pile.length === 0) {
          const r = this.getSlotCoords(this.slotTableaus[col]);
          targetBox = { left: r.x - 10, top: r.y - 10, right: r.x + r.w + 10, bottom: r.y + r.h + 24 };
        } else {
          const topCard = pile[pile.length - 1];
          const vis = this.visualState.get(topCard.id);
          targetBox = { left: vis.x - 10, top: vis.y - 12, right: vis.x + cardW + 10, bottom: vis.y + cardH + 28 };
        }

        const area = overlapArea(cardBox, targetBox);
        if (area > bestArea) {
          bestArea = area;
          best = { pile: 'tableau', index: col };
        }
      }

      return bestArea > 120 ? best : null;
    }

    updateDropHighlight() {
      const target = this.findBestDropTarget(this.drag.cards, this.drag.baseX, this.drag.baseY);
      this.drag.dropTarget = target;
      this.clearDropHighlights();

      if (!target) return;
      if (target.pile === 'foundation') {
        this.slotFoundations[target.index].classList.add('drop-valid');
      } else if (target.pile === 'tableau') {
        const pile = this.state.tableau[target.index];
        if (pile.length === 0) {
          this.slotTableaus[target.index].classList.add('drop-valid');
        } else {
          const topCard = pile[pile.length - 1];
          const dom = this.cardDomMap.get(topCard.id);
          if (dom) dom.el.classList.add('drop-valid');
        }
      }
    }

    clearDropHighlights() {
      this.slotFoundations.forEach((s) => s.classList.remove('drop-valid'));
      this.slotTableaus.forEach((s) => s.classList.remove('drop-valid'));
      for (const dom of this.cardDomMap.values()) {
        dom.el.classList.remove('drop-valid');
      }
    }

    handleSmartClick(origin, stack) {
      const lead = stack[0];

      // 1. Prefer Foundation if single card (and not already on Foundation)
      if (stack.length === 1 && origin.pile !== 'foundation') {
        const fIdx = SUIT_FOUNDATION_INDEX[lead.suit];
        if (canPlaceOnFoundation(lead, this.state.foundations[fIdx], fIdx)) {
          this.executeMove(origin, { pile: 'foundation', index: fIdx });
          return;
        }
      }

      // 2. Otherwise pick best valid Tableau column (prefer non-empty build over empty for non-K, and avoid useless K-to-empty oscillation)
      let bestCol = -1;
      let bestScore = -1;
      for (let col = 0; col < 7; col++) {
        if (origin.pile === 'tableau' && origin.index === col) continue;
        const pile = this.state.tableau[col];
        if (!canPlaceOnTableau(lead, pile)) continue;
        if (lead.rank === 13 && origin.pile === 'tableau' && origin.cardIndex === 0 && pile.length === 0) {
          continue;
        }
        const score = pile.length > 0 ? 20 + pile.length : 10;
        if (score > bestScore) {
          bestScore = score;
          bestCol = col;
        }
      }

      if (bestCol !== -1) {
        this.executeMove(origin, { pile: 'tableau', index: bestCol });
        return;
      }

      this.sound.playInvalid();
      this.syncBoardVisuals({ animate: true, duration: 200, arcHeight: 10 });
    }

    /* ----------------------------------------------------------------------
       Post-Move Checks: Victory, Auto-Finish, Deadlock Detection
       ---------------------------------------------------------------------- */

    afterLogicalStateChange(allowAutoTrigger) {
      const totalFoundation = this.state.foundations.reduce((s, f) => s + f.length, 0);
      if (totalFoundation === 52) {
        this.handleVictory();
        return;
      }

      const canAuto = this.updateAutoFinishAvailability();
      if (canAuto && allowAutoTrigger && this.state.stock.length === 0 && this.state.waste.length === 0) {
        // Launch thrilling automatic card waterfall to foundations!
        this.setAdvisorMessage('オートフィニッシュ', '全カードが表になりました！組札へ一気にまとめます…', 'normal');
        const t = setTimeout(() => this.triggerAutoFinish(), 320);
        this.autoFinishTimers.push(t);
        return;
      }

      // Deadlock detection
      const bestMove = findBestMove(this.state, this.drawCount);
      if (!bestMove) {
        this.btnRewindValid.classList.toggle('hidden', this.history.length === 0);
        this.setAdvisorMessage(
          '手詰まり検知',
          '有効な手がなくなりました。「最後の有効ターンまで巻き戻す」からやり直せます。',
          'deadlock'
        );
      } else {
        this.btnRewindValid.classList.add('hidden');
        if (this.advisorBar.classList.contains('is-deadlock') || this.advisorBar.classList.contains('is-hint')) {
          this.setAdvisorMessage('AIナビ', '順調に進んでいます。迷ったら「💡 ヒント」で最善手をガイドします。', 'normal');
        }
      }
    }

    isAutoFinishReady() {
      if (this.isWon || this.isAutoFinishing) return false;
      const allTableauFaceUp = this.state.tableau.every((col) => col.every((c) => c.faceUp));
      if (!allTableauFaceUp) return false;
      // Ready when stock & waste are empty, OR in Draw-1 mode when all tableau cards are face-up
      return (this.state.stock.length === 0 && this.state.waste.length === 0) || this.drawCount === 1;
    }

    updateAutoFinishAvailability() {
      const ready = this.isAutoFinishReady();
      this.btnAutoFinish.classList.toggle('hidden', !ready);
      return ready;
    }

    triggerAutoFinish() {
      if (this.isAutoFinishing || this.isWon) return;
      this.isAutoFinishing = true;
      this.btnAutoFinish.classList.add('hidden');
      this.btnRewindValid.classList.add('hidden');
      this.btnUndo.disabled = true;
      this.clearHintHighlights();

      let step = 0;

      const runStep = () => {
        if (!this.isAutoFinishing || this.isWon) return;

        const totalF = this.state.foundations.reduce((s, f) => s + f.length, 0);
        if (totalF === 52) {
          this.isAutoFinishing = false;
          this.handleVictory();
          return;
        }

        // Find lowest-rank eligible card from tableau or waste
        let bestCandidate = null;
        let lowestRank = 99;

        for (let col = 0; col < 7; col++) {
          const pile = this.state.tableau[col];
          if (pile.length === 0) continue;
          const top = pile[pile.length - 1];
          const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
          if (canPlaceOnFoundation(top, this.state.foundations[fIdx], fIdx) && top.rank < lowestRank) {
            lowestRank = top.rank;
            bestCandidate = {
              from: { pile: 'tableau', index: col, cardIndex: pile.length - 1 },
              to: { pile: 'foundation', index: fIdx }
            };
          }
        }

        if (this.state.waste.length > 0) {
          const top = this.state.waste[this.state.waste.length - 1];
          const fIdx = SUIT_FOUNDATION_INDEX[top.suit];
          if (canPlaceOnFoundation(top, this.state.foundations[fIdx], fIdx) && top.rank < lowestRank) {
            lowestRank = top.rank;
            bestCandidate = {
              from: { pile: 'waste', index: 0, cardIndex: this.state.waste.length - 1 },
              to: { pile: 'foundation', index: fIdx }
            };
          }
        }

        if (bestCandidate) {
          this.executeMove(bestCandidate.from, bestCandidate.to, {
            skipHistory: true,
            skipPostCheck: true,
            silentLaunch: true,
            duration: 280,
            autoFinishStep: step++
          });
          const t = setTimeout(runStep, 55);
          this.autoFinishTimers.push(t);
          return;
        }

        // If Draw-1 still has stock/waste cards to draw during auto-finish
        if (this.state.stock.length > 0 || this.state.waste.length > 0) {
          if (this.state.stock.length > 0) {
            const c = this.state.stock.pop();
            c.faceUp = true;
            c.jitter = createJitter('waste');
            this.state.waste.push(c);
          } else {
            while (this.state.waste.length > 0) {
              const c = this.state.waste.pop();
              c.faceUp = false;
              c.jitter = createJitter('stock');
              this.state.stock.push(c);
            }
          }
          this.syncBoardVisuals({ animate: true, duration: 150, arcHeight: 24 });
          this.updateStockBadge();
          const t = setTimeout(runStep, 65);
          this.autoFinishTimers.push(t);
          return;
        }

        this.isAutoFinishing = false;
        this.updateHud();
      };

      runStep();
    }

    clearAutoFinishTimers() {
      for (const t of this.autoFinishTimers) {
        clearTimeout(t);
      }
      this.autoFinishTimers = [];
    }

    /* ----------------------------------------------------------------------
       AI Hint Visual Highlights
       ---------------------------------------------------------------------- */

    clearHintHighlights() {
      this.btnHint.classList.remove('active');
      this.slotStock.classList.remove('hint-target');
      this.slotFoundations.forEach((s) => s.classList.remove('hint-target'));
      this.slotTableaus.forEach((s) => s.classList.remove('hint-target'));
      for (const dom of this.cardDomMap.values()) {
        dom.el.classList.remove('hint-source', 'hint-target');
      }
    }

    setAdvisorMessage(badge, text, mode) {
      this.advisorBadge.textContent = badge;
      this.advisorText.textContent = text;
      this.advisorBar.classList.toggle('is-hint', mode === 'hint');
      this.advisorBar.classList.toggle('is-deadlock', mode === 'deadlock');
    }

    showHint() {
      if (this.isWon || this.isAutoFinishing) return;
      this.clearHintHighlights();

      const best = findBestMove(this.state, this.drawCount);
      if (!best) {
        this.btnRewindValid.classList.toggle('hidden', this.history.length === 0);
        this.setAdvisorMessage(
          '手詰まり検知',
          '有効な手が見つかりませんでした。「最後の有効ターンまで巻き戻す」をお試しください。',
          'deadlock'
        );
        this.sound.playInvalid();
        return;
      }

      this.btnHint.classList.add('active');
      this.setAdvisorMessage('AI最善手', best.reason, 'hint');
      this.sound.playFlip();

      if (best.type === 'draw' || best.type === 'recycle') {
        this.slotStock.classList.add('hint-target');
        if (this.state.stock.length > 0) {
          const topStock = this.state.stock[this.state.stock.length - 1];
          const dom = this.cardDomMap.get(topStock.id);
          if (dom) dom.el.classList.add('hint-source');
        }
        return;
      }

      // Highlight source card
      const srcDom = this.cardDomMap.get(best.cardId);
      if (srcDom) srcDom.el.classList.add('hint-source');

      // Highlight destination slot or top card
      if (best.to.pile === 'foundation') {
        const fPile = this.state.foundations[best.to.index];
        if (fPile.length === 0) {
          this.slotFoundations[best.to.index].classList.add('hint-target');
        } else {
          const topDom = this.cardDomMap.get(fPile[fPile.length - 1].id);
          if (topDom) topDom.el.classList.add('hint-target');
        }
      } else if (best.to.pile === 'tableau') {
        const tPile = this.state.tableau[best.to.index];
        if (tPile.length === 0) {
          this.slotTableaus[best.to.index].classList.add('hint-target');
        } else {
          const topDom = this.cardDomMap.get(tPile[tPile.length - 1].id);
          if (topDom) topDom.el.classList.add('hint-target');
        }
      }
    }

    /* ----------------------------------------------------------------------
       Victory Celebration & Canvas Waterfall
       ---------------------------------------------------------------------- */

    handleVictory() {
      if (this.isWon) return;
      this.isWon = true;
      this.isAutoFinishing = false;
      this.stopTimer();
      this.btnAutoFinish.classList.add('hidden');
      this.btnRewindValid.classList.add('hidden');
      this.clearHintHighlights();

      // Time bonus
      const timeBonus = Math.max(0, 500 - this.elapsedSec * 2);
      this.score += timeBonus;
      this.updateHud();

      this.setAdvisorMessage('CLEAR!', 'おめでとうございます！全52枚のカードが美しく揃いました！', 'hint');
      this.sound.playVictoryFanfare();

      trackAnalytics('game_clear', {
        draw_mode: this.drawCount,
        score: this.score,
        moves: this.moves,
        time_sec: this.elapsedSec
      });
      if (window.ScoreAPI) {
        window.ScoreAPI.recordAndNotify({
          gameId: 'sltr',
          score: this.score,
          order: 'desc',
          meta: {
            mode: 'draw_' + this.drawCount,
            moves: this.moves,
            timeSec: this.elapsedSec
          }
        });
      }

      // Start classic bouncing card waterfall on #victory-canvas
      const fRects = this.slotFoundations.map((el) => el.getBoundingClientRect());
      const sampleRect = fRects[0];
      setTimeout(() => {
        if (!this.isWon) return;
        this.waterfall.start(fRects, sampleRect.width, sampleRect.height);
      }, 260);

      // Reveal modal slightly after waterfall starts so player sees the cascade burst first
      this.vScoreEl.textContent = String(this.score);
      this.vMovesEl.textContent = String(this.moves);
      this.vTimeEl.textContent = this.formatTime(this.elapsedSec);
      setTimeout(() => {
        if (!this.isWon) return;
        this.victoryOverlay.classList.remove('hidden');
      }, 1050);
    }
  }

  /* ========================================================================
     8. Bootstrap
     ======================================================================== */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.solitaireGame = new SolitaireGame();
    });
  } else {
    window.solitaireGame = new SolitaireGame();
  }
})();
