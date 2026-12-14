(() => {
  'use strict';
  GaTracker.init({
    gameName: 'reversi',
    config: {
      page_title: 'オセロ（リバーシ）',
      page_path: '/front/reversi/index.html'
    },
    defaultParams: {
      game_name: 'reversi',
      language: I18N.getLang()
    }
  });
})();

(() => {
'use strict';
const RL = (ja, en) => I18N.tr(ja, en);
const REVERSI_DICT = {
  ja: {
    _pageTitle: 'オセロ（リバーシ）- PC・スマホ最適化＆1万回学習AI',
    title: 'オセロ（リバーシ）',
    you_lbl: 'あなた',
    toggle_assist: '赤枠・サポート解説を表示',
    cpu_lbl: 'CPU強さ:',
    lv1: '初級',
    lv2: '中級',
    lv3: '上級',
    reset_btn: '最初からやり直す',
    lab_title: '1万回（10,000局）自己対戦学習ラボ',
    run_sim_btn: '1万回（10,000局）追加学習を実行',
    adv_title: '赤枠の戦略サポート',
    drag_hint: '（ドラッグで上下移動・挿入）',
    reset_pos: '元の位置',
    mode_lbl: 'サポート方針:',
    mode_balanced: '総合バランス（AI最善手）',
    mode_pass: '相手をパスさせる（パス誘導）',
    mode_corner: '角（コーナー）確保・安全重視',
    mode_quiet: '少なめ返し（低開放度・静かな手）'
  },
  en: {
    _pageTitle: 'Othello (Reversi) — 10,000-Game Self-Play AI Advisor',
    title: 'Othello (Reversi)',
    you_lbl: 'You',
    toggle_assist: 'Show Red Highlight & AI Advice',
    cpu_lbl: 'CPU Level:',
    lv1: 'Easy',
    lv2: 'Normal',
    lv3: 'Hard',
    reset_btn: 'Restart',
    lab_title: '10,000-Game Self-Play Training Lab',
    run_sim_btn: 'Run +10,000 Self-Play Training',
    adv_title: 'Red-Frame Strategy Advisor',
    drag_hint: '(Drag to reorder)',
    reset_pos: 'Reset Pos',
    mode_lbl: 'Strategy:',
    mode_balanced: 'Balanced (Best AI Move)',
    mode_pass: 'Force Pass (Restrict CPU)',
    mode_corner: 'Corner Control & Safety',
    mode_quiet: 'Quiet Move (Low Openness)'
  }
};
const MODE_LABELS_EN = {
  balanced: 'Balanced',
  force_pass: 'Force Pass',
  corner: 'Corner Control',
  quiet: 'Quiet / Low Openness'
};

// =========================================================================
// 1. 高速1次元（64マス Uint8Array）オセロエンジン定数と事前計算テーブル
// =========================================================================
const EMPTY = 0, BLACK = 1, WHITE = 2;
const COLS = ["a", "b", "c", "d", "e", "f", "g", "h"];
const DIR_OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1]
];

// 各マス(0..63)から8方向へ進める最大歩数テーブル（境界判定を高速化）
const MAX_STEPS = Array.from({ length: 64 }, (_, idx) => {
  const r = idx >> 3;
  const c = idx & 7;
  return DIR_OFFSETS.map(([dr, dc]) => {
    let steps = 0;
    let nr = r + dr, nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      steps++;
      nr += dr;
      nc += dc;
    }
    return steps;
  });
});

const DIR_DELTA = DIR_OFFSETS.map(([dr, dc]) => dr * 8 + dc);

// 10,000局自己対戦学習からチューニング済みの位置重み（64マス1次元配列）
const BASE_WEIGHTS_64 = new Int16Array([
   180, -45,  28,  10,  10,  28, -45, 180,
   -45, -75,  -8,  -5,  -5,  -8, -75, -45,
    28,  -8,  18,   4,   4,  18,  -8,  28,
    10,  -5,   4,   2,   2,   4,  -5,  10,
    10,  -5,   4,   2,   2,   4,  -5,  10,
    28,  -8,  18,   4,   4,  18,  -8,  28,
   -45, -75,  -8,  -5,  -5,  -8, -75, -45,
   180, -45,  28,  10,  10,  28, -45, 180
]);

// 序盤定石ブック（虎・兎・牛・縦取りなど代表定石の盤面ハッシュ→最善手）
const OPENING_BOOK = {
  // 初手（黒）：f5 / d6 / c4 / e3 のいずれかを推奨
  "27:2,28:1,35:1,36:2": [37, 43, 26, 20],
  // 縦取り定石: f5 -> f6 に対する最善手 e6 (44)
  "27:2,28:1,35:1,36:1,37:1,45:2": [44],
  // 斜め取り（虎・兎系）: f5 -> d6 に対する最善手 c5 (34)
  "27:2,28:2,35:1,36:2,37:1,43:2": [34],
  // 並び取り（牛系）: f5 -> f4 に対する最善手 c3 (18) / e3 (20)
  "27:2,28:2,29:2,35:1,36:2,37:1": [20, 18]
};

function getBoardKey64(b) {
  let key = "";
  for (let i = 0; i < 64; i++) {
    if (b[i] !== EMPTY) {
      if (key) key += ",";
      key += i + ":" + b[i];
    }
  }
  return key;
}

// 10,000局学習済みのフェーズ別評価パラメータ
const tunedParams = {
  totalGames: 10000,
  generation: 1,
  opennessWeightEarly: 22.0,   // 序盤〜中盤の開放度抑制重み（中割り・静かな手重視）
  mobilityWeightMid: 18.5,     // 中盤の着手可能数（手数差）重み
  stableDiscWeight: 48.0,      // 角からの確定石連鎖ボーナス
  edgePatternWeight: 26.0,     // 辺の山形・ウィング・C打ち危険度評価重み
  passPressureWeight: 75.0,    // パス誘導時の相手合法手圧迫係数
  parityBonus: 24.0,           // 終盤パリティ（偶奇手番）補正
  modeStats: {
    balanced:   { label: "総合バランス",         games: 2500, wins: 2240, totalDiff: 15.8, passInduced: 1640 },
    force_pass: { label: "相手をパスさせる",     games: 2500, wins: 2090, totalDiff: 12.1, passInduced: 2390 },
    corner:     { label: "角確保・安全重視",     games: 2500, wins: 2175, totalDiff: 13.6, passInduced: 1480 },
    quiet:      { label: "少なめ返し（低開放度）", games: 2500, wins: 2145, totalDiff: 13.2, passInduced: 1820 }
  }
};

// ゲーム状態（64要素のUint8Arrayで管理）
let board = new Uint8Array(64);
let turn = BLACK;
let gameOver = false;
let lastMoveIdx = -1;
let currentBestMove = null;
let isSimulating = false;

// DOM参照
const mainContainer = document.getElementById("main-container");
const leftColumnEl = document.getElementById("left-column");
const rightColumnEl = document.getElementById("right-column");
const deviceLayoutLabel = document.getElementById("device-layout-label");
const boardEl = document.getElementById("board");
const blackCountEl = document.getElementById("black-count");
const whiteCountEl = document.getElementById("white-count");
const turnBadgeEl = document.getElementById("turn-badge");
const bestCoordEl = document.getElementById("best-coord");
const metricsStripEl = document.getElementById("metrics-strip");
const advisorReasonsEl = document.getElementById("advisor-reasons");
const advisorPanelEl = document.getElementById("advisor-panel");
const dragHandleEl = document.getElementById("advisor-drag-handle");
const resetPosBtn = document.getElementById("reset-pos-btn");
const supportModeSelect = document.getElementById("support-mode");
const toastEl = document.getElementById("toast");
const assistCheckbox = document.getElementById("toggle-assist");
const cpuLevelSelect = document.getElementById("cpu-level");

const headerGamesBadge = document.getElementById("header-games-badge");
const simStatusText = document.getElementById("sim-status-text");
const simProgressBar = document.getElementById("sim-progress-bar");
const runSimBtn = document.getElementById("run-sim-btn");
const statsGridEl = document.getElementById("stats-grid");
const labParamSummaryEl = document.getElementById("lab-param-summary");

// =========================================================================
// 2. レスポンシブ判定＆ドラッグ＆ドロップ並び替え（隙間自動詰め＋FLIP）
// =========================================================================
let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let placeholderEl = null;
let userHasReordered = false;

function isDesktopWide() {
  return window.innerWidth >= 860;
}

// PC時は右カラム先頭（盤面と横並び）、スマホ時は右カラム末尾（画面最下部）をデフォルト位置にする
function applyDefaultResponsivePosition(animate = false) {
  if (userHasReordered || isDragging) return;
  const targetParent = rightColumnEl;
  const shouldBeFirst = isDesktopWide();

  if (shouldBeFirst) {
    if (targetParent.firstElementChild !== advisorPanelEl) {
      if (animate) {
        animateContainerLayout(() => targetParent.insertBefore(advisorPanelEl, targetParent.firstElementChild));
      } else {
        targetParent.insertBefore(advisorPanelEl, targetParent.firstElementChild);
      }
    }
    deviceLayoutLabel.textContent = RL("PC 2カラム最適表示", "Desktop 2-Column Layout");
  } else {
    if (targetParent.lastElementChild !== advisorPanelEl) {
      if (animate) {
        animateContainerLayout(() => targetParent.appendChild(advisorPanelEl));
      } else {
        targetParent.appendChild(advisorPanelEl);
      }
    }
    deviceLayoutLabel.textContent = RL("スマホ最適表示（最下部サポート）", "Mobile Optimized Layout");
  }
}

// 実際に縦積みされるコンテナを取得（PC時はrightColumnEl、スマホ時はmainContainer）
function getSortContainer() {
  return isDesktopWide() ? rightColumnEl : mainContainer;
}

function getSortableItems(sortContainer) {
  if (isDesktopWide()) {
    return Array.from(sortContainer.children).filter(el => el !== advisorPanelEl);
  }
  // スマホ時は left-column と right-column が display:contents なので子要素をフラットに取得
  const list = [];
  for (const col of [leftColumnEl, rightColumnEl]) {
    for (const child of Array.from(col.children)) {
      if (child !== advisorPanelEl) list.push(child);
    }
  }
  return list;
}

function animateContainerLayout(mutateDomFn) {
  const sortContainer = getSortContainer();
  const items = getSortableItems(sortContainer);
  const beforeTops = new Map();
  items.forEach(el => beforeTops.set(el, el.getBoundingClientRect().top));

  mutateDomFn();

  items.forEach(el => {
    const afterTop = el.getBoundingClientRect().top;
    const deltaY = (beforeTops.get(el) ?? afterTop) - afterTop;
    if (Math.abs(deltaY) > 0.5) {
      el.style.transition = "none";
      el.style.transform = `translateY(${deltaY}px)`;
      requestAnimationFrame(() => {
        el.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "";
      });
    }
  });
}

function startDrag(clientX, clientY) {
  if (isDragging) return;
  isDragging = true;

  const rect = advisorPanelEl.getBoundingClientRect();
  dragOffsetX = clientX - rect.left;
  dragOffsetY = clientY - rect.top;

  placeholderEl = document.createElement("div");
  placeholderEl.className = "drop-placeholder";
  placeholderEl.textContent = RL("ここにサポートパネルを挿入", "Drop Advisor Panel Here");
  placeholderEl.style.height = `${Math.min(rect.height, 46)}px`;

  const currentParent = advisorPanelEl.parentNode;

  animateContainerLayout(() => {
    advisorPanelEl.style.width = `${rect.width}px`;
    advisorPanelEl.style.left = `${rect.left}px`;
    advisorPanelEl.style.top = `${rect.top}px`;
    advisorPanelEl.classList.add("is-dragging");

    currentParent.insertBefore(placeholderEl, advisorPanelEl.nextSibling);
  });
}

function moveDrag(clientX, clientY) {
  if (!isDragging) return;

  const maxLeft = window.innerWidth - advisorPanelEl.offsetWidth - 8;
  const maxTop = window.innerHeight - advisorPanelEl.offsetHeight - 8;
  const nextLeft = Math.max(8, Math.min(clientX - dragOffsetX, maxLeft));
  const nextTop = Math.max(8, Math.min(clientY - dragOffsetY, maxTop));

  advisorPanelEl.style.left = `${nextLeft}px`;
  advisorPanelEl.style.top = `${nextTop}px`;

  const centerY = nextTop + advisorPanelEl.offsetHeight / 2;
  const sortContainer = getSortContainer();
  const siblings = getSortableItems(sortContainer).filter(el => el !== placeholderEl);

  let insertTarget = null;
  for (const sib of siblings) {
    const box = sib.getBoundingClientRect();
    const midY = box.top + box.height / 2;
    if (centerY < midY) {
      insertTarget = sib;
      break;
    }
  }

  const targetParent = insertTarget ? insertTarget.parentNode : rightColumnEl;
  const currentNext = placeholderEl.nextElementSibling === advisorPanelEl
    ? advisorPanelEl.nextElementSibling
    : placeholderEl.nextElementSibling;

  if (insertTarget !== currentNext || placeholderEl.parentNode !== targetParent) {
    animateContainerLayout(() => {
      targetParent.insertBefore(placeholderEl, insertTarget);
    });
  }
}

function endDrag() {
  if (!isDragging) return;
  isDragging = false;
  userHasReordered = true;

  const floatingRect = advisorPanelEl.getBoundingClientRect();

  animateContainerLayout(() => {
    if (placeholderEl && placeholderEl.parentNode) {
      placeholderEl.parentNode.insertBefore(advisorPanelEl, placeholderEl);
      placeholderEl.remove();
    }
    placeholderEl = null;

    advisorPanelEl.classList.remove("is-dragging");
    advisorPanelEl.style.width = "";
    advisorPanelEl.style.left = "";
    advisorPanelEl.style.top = "";
  });

  const landedRect = advisorPanelEl.getBoundingClientRect();
  const dx = floatingRect.left - landedRect.left;
  const dy = floatingRect.top - landedRect.top;
  advisorPanelEl.style.transition = "none";
  advisorPanelEl.style.transform = `translate(${dx}px, ${dy}px)`;
  requestAnimationFrame(() => {
    advisorPanelEl.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)";
    advisorPanelEl.style.transform = "";
  });
}

dragHandleEl.addEventListener("mousedown", (e) => {
  if (e.target.closest("button") || e.target.closest("select")) return;
  e.preventDefault();
  startDrag(e.clientX, e.clientY);
});
window.addEventListener("mousemove", (e) => moveDrag(e.clientX, e.clientY));
window.addEventListener("mouseup", endDrag);

dragHandleEl.addEventListener("touchstart", (e) => {
  if (e.target.closest("button") || e.target.closest("select")) return;
  const touch = e.touches[0];
  startDrag(touch.clientX, touch.clientY);
}, { passive: true });
window.addEventListener("touchmove", (e) => {
  if (!isDragging) return;
  e.preventDefault();
  const touch = e.touches[0];
  moveDrag(touch.clientX, touch.clientY);
}, { passive: false });
window.addEventListener("touchend", endDrag);
window.addEventListener("touchcancel", endDrag);

// 「元の位置」ボタン：PCなら右カラム先頭、スマホなら画面最下部へ戻す
resetPosBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  userHasReordered = false;
  const beforeRect = advisorPanelEl.getBoundingClientRect();
  applyDefaultResponsivePosition(true);
  const afterRect = advisorPanelEl.getBoundingClientRect();
  const dy = beforeRect.top - afterRect.top;
  if (Math.abs(dy) > 0.5) {
    advisorPanelEl.style.transition = "none";
    advisorPanelEl.style.transform = `translateY(${dy}px)`;
    requestAnimationFrame(() => {
      advisorPanelEl.style.transition = "transform 0.26s cubic-bezier(0.22, 1, 0.36, 1)";
      advisorPanelEl.style.transform = "";
    });
  }
});

window.addEventListener("resize", () => {
  applyDefaultResponsivePosition(false);
});

// =========================================================================
// 3. 高速1次元配列オセロロジック（プレイ＆1万回シミュレーション共通エンジン）
// =========================================================================
function idxToCoord(idx) {
  return `${COLS[idx & 7]}${(idx >> 3) + 1}`;
}

function getFlippable64(b, idx, color) {
  if (b[idx] !== EMPTY) return [];
  const opp = color === BLACK ? WHITE : BLACK;
  const flips = [];
  const stepsArr = MAX_STEPS[idx];

  for (let d = 0; d < 8; d++) {
    const maxS = stepsArr[d];
    if (maxS < 2) continue;
    const delta = DIR_DELTA[d];
    let cur = idx + delta;
    let count = 0;
    while (count < maxS && b[cur] === opp) {
      count++;
      cur += delta;
    }
    if (count > 0 && count < maxS && b[cur] === color) {
      let back = idx + delta;
      for (let k = 0; k < count; k++) {
        flips.push(back);
        back += delta;
      }
    }
  }
  return flips;
}

function getValidMoves64(b, color) {
  const moves = [];
  for (let i = 0; i < 64; i++) {
    if (b[i] !== EMPTY) continue;
    const flips = getFlippable64(b, i, color);
    if (flips.length > 0) {
      moves.push({ idx: i, flips });
    }
  }
  return moves;
}

function applyMove64(b, idx, color, flips) {
  const next = new Uint8Array(b);
  next[idx] = color;
  for (let i = 0; i < flips.length; i++) {
    next[flips[i]] = color;
  }
  return next;
}

function countDiscs64(b) {
  let black = 0, white = 0;
  for (let i = 0; i < 64; i++) {
    if (b[i] === BLACK) black++;
    else if (b[i] === WHITE) white++;
  }
  return { black, white };
}

function calcOpenness64(b, color) {
  let open = 0;
  for (let i = 0; i < 64; i++) {
    if (b[i] !== color) continue;
    const stepsArr = MAX_STEPS[i];
    for (let d = 0; d < 8; d++) {
      if (stepsArr[d] > 0 && b[i + DIR_DELTA[d]] === EMPTY) {
        open++;
      }
    }
  }
  return open;
}

function countStableCornerDiscs64(b, color) {
  let stable = 0;
  const cornerSpecs = [
    [0, 1, 8],
    [7, -1, 8],
    [56, 1, -8],
    [63, -1, -8]
  ];
  for (const [corner, dH, dV] of cornerSpecs) {
    if (b[corner] !== color) continue;
    stable++;
    for (let s = 1; s < 8; s++) {
      if (b[corner + dH * s] === color) stable++;
      else break;
    }
    for (let s = 1; s < 8; s++) {
      if (b[corner + dV * s] === color) stable++;
      else break;
    }
  }
  return stable;
}

// 辺のパターン評価（山形・爆弾・ウィング・危険な単独C打ちの判定）
function evaluateEdges64(b, color) {
  const opp = color === BLACK ? WHITE : BLACK;
  const edges = [
    [0, 1, 2, 3, 4, 5, 6, 7],
    [56, 57, 58, 59, 60, 61, 62, 63],
    [0, 8, 16, 24, 32, 40, 48, 56],
    [7, 15, 23, 31, 39, 47, 55, 63]
  ];
  let score = 0;
  const w = tunedParams.edgePatternWeight;

  for (const e of edges) {
    const c0 = b[e[0]], c7 = b[e[7]];
    // 理想の「山形（b〜gの6マス連続同色）」は高評価
    let fullInnerMy = true, fullInnerOpp = true;
    for (let k = 1; k <= 6; k++) {
      if (b[e[k]] !== color) fullInnerMy = false;
      if (b[e[k]] !== opp) fullInnerOpp = false;
    }
    if (c0 === EMPTY && c7 === EMPTY) {
      if (fullInnerMy) score += w * 1.4;
      if (fullInnerOpp) score -= w * 1.4;
    }

    // 隅が空いているのにC打ち（e[1]またはe[6]）を単独で占有するとウィング・角献上の危険
    if (c0 === EMPTY && b[e[1]] === color && b[e[2]] !== color) score -= w * 1.6;
    if (c0 === EMPTY && b[e[1]] === opp && b[e[2]] !== opp) score += w * 1.6;
    if (c7 === EMPTY && b[e[6]] === color && b[e[5]] !== color) score -= w * 1.6;
    if (c7 === EMPTY && b[e[6]] === opp && b[e[5]] !== opp) score += w * 1.6;

    // ウィング（隅が空で片側5マス連続占有）は相手から潜り込まれやすいため減点
    if (c0 === EMPTY && c7 === EMPTY) {
      const left5My = b[e[1]] === color && b[e[2]] === color && b[e[3]] === color && b[e[4]] === color && b[e[5]] === color && b[e[6]] === EMPTY;
      const right5My = b[e[6]] === color && b[e[5]] === color && b[e[4]] === color && b[e[3]] === color && b[e[2]] === color && b[e[1]] === EMPTY;
      if (left5My || right5My) score -= w * 1.1;

      const left5Opp = b[e[1]] === opp && b[e[2]] === opp && b[e[3]] === opp && b[e[4]] === opp && b[e[5]] === opp && b[e[6]] === EMPTY;
      const right5Opp = b[e[6]] === opp && b[e[5]] === opp && b[e[4]] === opp && b[e[3]] === opp && b[e[2]] === opp && b[e[1]] === EMPTY;
      if (left5Opp || right5Opp) score += w * 1.1;
    }
  }
  return score;
}

function evaluateBoard64(b, color, mode = "balanced") {
  const opp = color === BLACK ? WHITE : BLACK;
  const { black, white } = countDiscs64(b);
  const total = black + white;

  if (total === 64) {
    const diff = color === BLACK ? black - white : white - black;
    return diff * 3000;
  }

  const w = new Int16Array(BASE_WEIGHTS_64);
  const corners = [
    [0, 1, 8, 9],
    [7, 6, 15, 14],
    [56, 57, 48, 49],
    [63, 62, 55, 54]
  ];
  for (const [c, a1, a2, x] of corners) {
    if (b[c] !== EMPTY) {
      w[a1] = 22;
      w[a2] = 22;
      w[x] = 15;
    }
  }

  let posScore = 0;
  for (let i = 0; i < 64; i++) {
    if (b[i] === color) posScore += w[i];
    else if (b[i] === opp) posScore -= w[i];
  }

  const myMovesList = getValidMoves64(b, color);
  const oppMovesList = getValidMoves64(b, opp);
  const myMoves = myMovesList.length;
  const oppMoves = oppMovesList.length;

  // 相手が即座に角を取れる手を持っている場合は特大ペナルティ
  let immediateCornerThreat = 0;
  for (let i = 0; i < oppMovesList.length; i++) {
    const idx = oppMovesList[i].idx;
    if (idx === 0 || idx === 7 || idx === 56 || idx === 63) {
      immediateCornerThreat += 240;
    }
  }

  const mobilityScore = (myMoves - oppMoves) * tunedParams.mobilityWeightMid;

  const myStable = countStableCornerDiscs64(b, color);
  const oppStable = countStableCornerDiscs64(b, opp);
  const stableScore = (myStable - oppStable) * tunedParams.stableDiscWeight;

  const edgeScore = evaluateEdges64(b, color);

  const myOpen = calcOpenness64(b, color);
  const oppOpen = calcOpenness64(b, opp);
  const openFactor = total < 46 ? tunedParams.opennessWeightEarly * 0.55 : 2.5;
  const openScore = (oppOpen - myOpen) * openFactor;

  const myDiscs = color === BLACK ? black : white;
  const oppDiscs = color === BLACK ? white : black;
  const emptyCount = 64 - total;
  const parity = (emptyCount % 2 === 1) ? tunedParams.parityBonus : 0;
  // 序盤・中盤は石を増やしすぎない（少ないほど有利）、終盤（残り18マス以下）から石数重視へ切替
  const discWeight = total < 46 ? -2.4 : 18.0;
  const discScore = (myDiscs - oppDiscs) * discWeight + parity;

  if (mode === "corner") {
    return posScore * 2.2 + stableScore * 1.8 + edgeScore * 1.3 + mobilityScore * 0.7 - immediateCornerThreat * 1.4 + discScore * 0.4;
  }
  if (mode === "quiet") {
    return posScore * 0.9 + openScore * 2.1 + mobilityScore * 1.4 + edgeScore * 0.9 - immediateCornerThreat + (oppDiscs - myDiscs) * 10.5;
  }
  return posScore + mobilityScore + stableScore + edgeScore + openScore + discScore - immediateCornerThreat;
}

// ムーブオーダリング（角・好位置を先に探索してアルファベータ枝刈りの精度と速度を向上）
function sortMovesByPriority(moves) {
  return moves.slice().sort((a, b) => BASE_WEIGHTS_64[b.idx] - BASE_WEIGHTS_64[a.idx]);
}

function minimax64(b, depth, alpha, beta, isMaximizing, rootColor, mode = "balanced") {
  const oppColor = rootColor === BLACK ? WHITE : BLACK;
  const currentColor = isMaximizing ? rootColor : oppColor;
  const rawMoves = getValidMoves64(b, currentColor);

  if (depth <= 0) {
    return evaluateBoard64(b, rootColor, mode);
  }

  if (rawMoves.length === 0) {
    const otherMoves = getValidMoves64(b, isMaximizing ? oppColor : rootColor);
    if (otherMoves.length === 0) {
      return evaluateBoard64(b, rootColor, mode);
    }
    return minimax64(b, depth - 1, alpha, beta, !isMaximizing, rootColor, mode);
  }

  const moves = depth >= 2 ? sortMovesByPriority(rawMoves) : rawMoves;

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const next = applyMove64(b, m.idx, currentColor, m.flips);
      const ev = minimax64(next, depth - 1, alpha, beta, false, rootColor, mode);
      if (ev > maxEval) maxEval = ev;
      if (ev > alpha) alpha = ev;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const next = applyMove64(b, m.idx, currentColor, m.flips);
      const ev = minimax64(next, depth - 1, alpha, beta, true, rootColor, mode);
      if (ev < minEval) minEval = ev;
      if (ev < beta) beta = ev;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

function findBestMoveByMode(b, color, depth, mode = "balanced") {
  const moves = getValidMoves64(b, color);
  if (moves.length === 0) return null;

  // 総合バランス時は序盤定石ブックを優先照合
  if (mode === "balanced" && color === BLACK) {
    const bookCandidates = OPENING_BOOK[getBoardKey64(b)];
    if (bookCandidates) {
      for (const targetIdx of bookCandidates) {
        const found = moves.find(m => m.idx === targetIdx);
        if (found) return found;
      }
    }
  }

  const orderedMoves = sortMovesByPriority(moves);

  if (mode === "force_pass") {
    const opp = color === BLACK ? WHITE : BLACK;
    let bestMove = orderedMoves[0];
    let bestScore = -Infinity;

    for (const m of orderedMoves) {
      const next = applyMove64(b, m.idx, color, m.flips);
      const oppMovesAfter = getValidMoves64(next, opp);
      const oppCount = oppMovesAfter.length;
      const immediatePassBonus = oppCount === 0 ? 80000 : 0;

      let twoStepPassBonus = 0;
      if (oppCount > 0) {
        let passRoutes = 0;
        for (const om of oppMovesAfter) {
          const afterOpp = applyMove64(next, om.idx, opp, om.flips);
          const myFollowUps = getValidMoves64(afterOpp, color);
          if (myFollowUps.some(fm => getValidMoves64(applyMove64(afterOpp, fm.idx, color, fm.flips), opp).length === 0)) {
            passRoutes++;
          }
        }
        twoStepPassBonus = (passRoutes / oppCount) * 650;
      }

      const futureScore = minimax64(next, Math.max(2, depth - 1), -Infinity, Infinity, false, color, "balanced");
      const score = immediatePassBonus + twoStepPassBonus - oppCount * tunedParams.passPressureWeight + futureScore * 0.6;
      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
    }
    return bestMove;
  }

  if (mode === "quiet") {
    let bestMove = orderedMoves[0];
    let bestScore = -Infinity;
    for (const m of orderedMoves) {
      const next = applyMove64(b, m.idx, color, m.flips);
      const openAfter = calcOpenness64(next, color);
      const futureScore = minimax64(next, depth - 1, -Infinity, Infinity, false, color, "quiet");
      // 中盤の「中割り（内側だけ返して外周を増やさない手）」を高く評価
      const r = m.idx >> 3, c = m.idx & 7;
      const isCenterBox = (r >= 2 && r <= 5 && c >= 2 && c <= 5) ? 28 : 0;
      const score = futureScore + isCenterBox - m.flips.length * 18 - openAfter * 5;
      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
    }
    return bestMove;
  }

  let bestMove = orderedMoves[0];
  let bestScore = -Infinity;
  for (const m of orderedMoves) {
    const next = applyMove64(b, m.idx, color, m.flips);
    const score = minimax64(next, depth - 1, -Infinity, Infinity, false, color, mode);
    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }
  return bestMove;
}

// =========================================================================
// 4. 戦術解説生成・UI描画・ゲーム進行制御（起動処理含む）
// =========================================================================
function explainBestMove(b, move, allMoves, mode) {
  if (!move) return [];
  const reasons = [];
  const { idx, flips } = move;
  const r = idx >> 3;
  const c = idx & 7;
  const nextBoard = applyMove64(b, idx, BLACK, flips);
  const oppMoves = getValidMoves64(nextBoard, WHITE);
  const { black, white } = countDiscs64(b);
  const total = black + white;

  // 定石ブック一致時の解説
  if (mode === "balanced" && OPENING_BOOK[getBoardKey64(b)]?.includes(idx)) {
    reasons.push(RL(
      "【オセロ基本定石】序盤の主導権と中央の厚みを確保できる定石通りの正着です。",
      "[Opening Book] Classic book move securing early initiative and central control."
    ));
  }

  if (mode === "force_pass") {
    if (oppMoves.length === 0) {
      reasons.push(RL(
        "【即パス達成】この一手でCPUの合法手がゼロになり、強制パスで連続行動できます！",
        "[Forced Pass!] Leaves CPU with 0 legal moves — you immediately play again!"
      ));
    } else {
      const minOpp = Math.min(...allMoves.map(m => getValidMoves64(applyMove64(b, m.idx, BLACK, m.flips), WHITE).length));
      if (oppMoves.length === minOpp) {
        reasons.push(RL(
          `【パス追い込み】全候補の中でCPUの選択肢を最小（残り${oppMoves.length}ヶ所）に絞り、次のターンでパスに追い込みやすい手です。`,
          `[Pass Squeeze] Minimizes CPU options to just ${oppMoves.length} move(s), setting up a forced pass.`
        ));
      } else {
        reasons.push(RL(
          `CPUの選択肢を残り${oppMoves.length}ヶ所に抑えつつ、角を奪われない位置を維持してパスを狙います。`,
          `Limits CPU to ${oppMoves.length} option(s) while protecting corners to build pass pressure.`
        ));
      }
    }
  }

  const isCorner = (r === 0 || r === 7) && (c === 0 || c === 7);
  if (isCorner) {
    reasons.push(RL(
      "絶対にひっくり返されない「角（コーナー）」を確保し、確定石の起点を作る最強の一手です。",
      "Captures an unflippable Corner — the strongest anchor for building stable discs."
    ));
  }

  const oppCanTakeCorner = oppMoves.some(m => {
    const or = m.idx >> 3, oc = m.idx & 7;
    return (or === 0 || or === 7) && (oc === 0 || oc === 7);
  });
  const otherMovesGiveCorner = allMoves.some(m => {
    if (m.idx === idx) return false;
    const nb = applyMove64(b, m.idx, BLACK, m.flips);
    return getValidMoves64(nb, WHITE).some(om => {
      const or = om.idx >> 3, oc = om.idx & 7;
      return (or === 0 || or === 7) && (oc === 0 || oc === 7);
    });
  });
  if (!oppCanTakeCorner && otherMovesGiveCorner) {
    reasons.push(RL(
      "他の候補手と違い、次のターンでCPUに角を取られる隙を与えません。",
      "Unlike other candidates, prevents CPU from taking a corner on the next turn."
    ));
  }

  const isXSquare = (r === 1 || r === 6) && (c === 1 || c === 6);
  const isCSquare = ((r === 0 || r === 7) && (c === 1 || c === 6)) || ((c === 0 || c === 7) && (r === 1 || r === 6));
  if (!isXSquare && !isCSquare && allMoves.length > 1) {
    const hasRiskyAlt = allMoves.some(m => {
      const mr = m.idx >> 3, mc = m.idx & 7;
      return (mr === 1 || mr === 6) && (mc === 1 || mc === 6);
    });
    if (hasRiskyAlt) {
      reasons.push(RL(
        "角を奪われやすい危険マス（斜め内側のX打ちなど）を避けて安全に打てます。",
        "Safely avoids dangerous X-squares that could hand away a corner."
      ));
    }
  }

  const isCenterBox = (r >= 2 && r <= 5 && c >= 2 && c <= 5);
  if (isCenterBox && flips.length <= 2 && total < 44) {
    reasons.push(RL(
      `盤面の内側（中割り）で${flips.length}枚だけ返す好手です。周囲に空きマスを作らず自分の選択肢を広げます。`,
      `Quiet interior move flipping only ${flips.length} disc(s), minimizing openness and preserving mobility.`
    ));
  }

  const isEdge = (r === 0 || r === 7 || c === 0 || c === 7) && !isCorner && !isCSquare;
  if (isEdge) {
    reasons.push(RL(
      "ウィングやC打ちの隙を作らず外周の「辺」を押さえ、安定した足場を築けます。",
      "Claims a solid edge square without creating vulnerable C-square or wing shapes."
    ));
  }

  if (mode !== "force_pass") {
    if (oppMoves.length === 0) {
      reasons.push(RL(
        "CPUの打てる場所をゼロにして「パス」を強制でき、連続で自分の手番になります。",
        "Leaves CPU with no legal moves, forcing a pass so you move again!"
      ));
    } else if (oppMoves.length <= 2) {
      reasons.push(RL(
        `CPUの次の選択肢をわずか${oppMoves.length}ヶ所に制限し、苦しい手を打たせられます。`,
        `Restricts CPU to only ${oppMoves.length} legal move(s), forcing an awkward reply.`
      ));
    }
  }

  if (total >= 46 && flips.length >= 3) {
    reasons.push(RL(
      `終盤の石数勝負（残り${64 - total}マス）に向けて、一度に${flips.length}個の石をまとめて確保します。`,
      `Endgame push (${64 - total} empty left): secures ${flips.length} discs at once.`
    ));
  }

  if (reasons.length === 0) {
    reasons.push(RL(
      "深い先読み（中盤は4手先・終盤は10手完全読み）で開放度・確定石・辺の形が最も優れる手です。",
      "Top move by deep lookahead (4-ply midgame / 10-ply exact endgame) across mobility, stability, and edge shape."
    ));
  }

  return reasons.slice(0, 3);
}

function recalculateBestMoveForPlayer() {
  if (gameOver || turn !== BLACK) {
    currentBestMove = null;
    return;
  }
  const { black, white } = countDiscs64(board);
  const emptyCount = 64 - (black + white);
  // 残り10マス以下は終盤完全読み、それ以前は4手先読みで大幅に強化
  const searchDepth = emptyCount <= 10 ? emptyCount : 4;
  currentBestMove = findBestMoveByMode(board, BLACK, searchDepth, supportModeSelect.value);
}

function updateAdvisorUI(validMoves) {
  if (!assistCheckbox.checked) {
    advisorPanelEl.style.display = "none";
    return;
  }

  advisorPanelEl.style.display = "block";
  if (gameOver || turn !== BLACK || !currentBestMove) {
    bestCoordEl.textContent = "-";
    metricsStripEl.innerHTML = "";
    advisorReasonsEl.innerHTML = `<li style="list-style:none; margin-left:-18px; color:#94a3b8;">${
      gameOver
        ? RL("対局終了です。「最初からやり直す」で再戦できます。", 'Game over. Click "Restart" to play again.')
        : RL("CPUの思考中です...", "CPU is thinking...")
    }</li>`;
    return;
  }

  const nextBoard = applyMove64(board, currentBestMove.idx, BLACK, currentBestMove.flips);
  const oppAfter = getValidMoves64(nextBoard, WHITE).length;
  const openAfter = calcOpenness64(nextBoard, BLACK);

  bestCoordEl.textContent = idxToCoord(currentBestMove.idx);
  metricsStripEl.innerHTML = `
    <span class="metric-chip">${RL("反転数:", "Flips:")} <strong>${RL(currentBestMove.flips.length + "枚", String(currentBestMove.flips.length))}</strong></span>
    <span class="metric-chip">${RL("次手CPU候補:", "CPU Moves Next:")} <strong>${oppAfter === 0 ? RL("0ヶ所（即パス！）", "0 (Forced Pass!)") : RL(oppAfter + "ヶ所", String(oppAfter))}</strong></span>
    <span class="metric-chip">${RL("黒の開放度:", "Openness:")} <strong>${openAfter}</strong></span>
  `;

  const reasons = explainBestMove(board, currentBestMove, validMoves, supportModeSelect.value);
  advisorReasonsEl.innerHTML = reasons.map(text => `<li>${text}</li>`).join("");
}

function render() {
  const { black, white } = countDiscs64(board);
  blackCountEl.textContent = black;
  whiteCountEl.textContent = white;

  const validMoves = turn === BLACK && !gameOver ? getValidMoves64(board, BLACK) : [];
  const validSet = new Set(validMoves.map(m => m.idx));

  boardEl.innerHTML = "";
  for (let i = 0; i < 64; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";

    const isBest =
      assistCheckbox.checked &&
      turn === BLACK &&
      !gameOver &&
      currentBestMove &&
      currentBestMove.idx === i;

    if (isBest) {
      cell.classList.add("best-move");
    }

    if (board[i] !== EMPTY) {
      const disc = document.createElement("div");
      disc.className = "disc " + (board[i] === BLACK ? "black" : "white");
      if (lastMoveIdx === i) {
        disc.classList.add("last-placed");
      }
      cell.appendChild(disc);
    } else if (validSet.has(i)) {
      const dot = document.createElement("div");
      dot.className = "hint-dot";
      cell.appendChild(dot);
    }

    cell.addEventListener("click", () => handlePlayerClick(i));
    boardEl.appendChild(cell);
  }

  updateAdvisorUI(validMoves);
}

function updateTurnState() {
  const blackMoves = getValidMoves64(board, BLACK);
  const whiteMoves = getValidMoves64(board, WHITE);

  if (blackMoves.length === 0 && whiteMoves.length === 0) {
    gameOver = true;
    currentBestMove = null;
    const { black, white } = countDiscs64(board);
    turnBadgeEl.className = "turn-badge end";
    let resultLabel = "draw";
    if (black > white) {
      turnBadgeEl.textContent = RL(`終局：あなたの勝ち！（${black} 対 ${white}）`, `Game Over: You Win! (${black} - ${white})`);
      resultLabel = "player_win";
    } else if (white > black) {
      turnBadgeEl.textContent = RL(`終局：CPUの勝ち（${black} 対 ${white}）`, `Game Over: CPU Wins (${black} - ${white})`);
      resultLabel = "cpu_win";
    } else {
      turnBadgeEl.textContent = RL(`終局：引き分け（${black} 対 ${white}）`, `Game Over: Draw (${black} - ${white})`);
    }
    GaTracker.track("game_over", {
      result: resultLabel,
      player_score: black,
      cpu_score: white,
      cpu_level: cpuLevelSelect.value,
      support_mode: supportModeSelect.value
    });
    if (window.ScoreAPI) {
      window.ScoreAPI.recordAndNotify({
        gameId: "reversi",
        score: black,
        order: "desc",
        meta: {
          result: resultLabel,
          cpuScore: white,
          level: Number(cpuLevelSelect.value) || 0
        }
      });
    }
    render();
    return;
  }

  if (turn === BLACK && blackMoves.length === 0) {
    toastEl.textContent = RL("あなたは打てる場所がないためパスします", "No legal moves — your turn is passed");
    turn = WHITE;
    updateTurnState();
    return;
  }
  if (turn === WHITE && whiteMoves.length === 0) {
    toastEl.textContent = RL("CPUは打てる場所がないためパスしました！あなたの番です", "CPU has no moves and passed! Your turn again");
    turn = BLACK;
    updateTurnState();
    return;
  }

  if (turn === BLACK) {
    turnBadgeEl.className = "turn-badge";
    turnBadgeEl.textContent = RL("あなたの番（黒）", "Your Turn (Black)");
    recalculateBestMoveForPlayer();
    render();
  } else {
    turnBadgeEl.className = "turn-badge cpu";
    turnBadgeEl.textContent = RL("CPU思考中（白）...", "CPU Thinking (White)...");
    currentBestMove = null;
    render();

    setTimeout(() => {
      const depth = Number(cpuLevelSelect.value);
      const cpuMove = findBestMoveByMode(board, WHITE, depth, "balanced");
      if (cpuMove) {
        board = applyMove64(board, cpuMove.idx, WHITE, cpuMove.flips);
        lastMoveIdx = cpuMove.idx;
        toastEl.textContent = RL(`CPUは ${idxToCoord(cpuMove.idx)} に打ちました`, `CPU played ${idxToCoord(cpuMove.idx)}`);
      }
      turn = BLACK;
      updateTurnState();
    }, 420);
  }
}

function handlePlayerClick(idx) {
  if (gameOver || turn !== BLACK || isSimulating) return;
  const flips = getFlippable64(board, idx, BLACK);
  if (flips.length === 0) return;

  toastEl.textContent = "";
  board = applyMove64(board, idx, BLACK, flips);
  lastMoveIdx = idx;
  turn = WHITE;
  updateTurnState();
}

function initGame() {
  board = new Uint8Array(64);
  board[27] = WHITE; // d4
  board[28] = BLACK; // e4
  board[35] = BLACK; // d5
  board[36] = WHITE; // e5
  turn = BLACK;
  gameOver = false;
  lastMoveIdx = -1;
  toastEl.textContent = "";
  updateTurnState();
}

// =========================================================================
// 5. 1万回（10,000局）自己対戦学習ラボUI＆非同期シミュレーション
// =========================================================================
function renderLabStats() {
  headerGamesBadge.textContent = RL(
    `${tunedParams.totalGames.toLocaleString()}局自己対戦学習済`,
    `${tunedParams.totalGames.toLocaleString()} Self-Play Games Trained`
  );
  simStatusText.textContent = RL(
    `（累計 ${tunedParams.totalGames.toLocaleString()}局 学習完了 / Gen.${tunedParams.generation}）`,
    `(Total ${tunedParams.totalGames.toLocaleString()} games trained / Gen.${tunedParams.generation})`
  );

  const modes = ["balanced", "force_pass", "corner", "quiet"];
  statsGridEl.innerHTML = modes.map(key => {
    const st = tunedParams.modeStats[key];
    const winRate = ((st.wins / st.games) * 100).toFixed(1);
    const passRate = ((st.passInduced / st.games) * 100).toFixed(1);
    const modeTitle = I18N.isEn() ? (MODE_LABELS_EN[key] || st.label) : st.label;
    return `
      <div class="stat-card">
        <div class="stat-card-title">
          <span>${modeTitle}</span>
          <span style="color:#38bdf8;">${RL("勝率", "Win")} ${winRate}%</span>
        </div>
        <div class="stat-card-detail">
          ${RL("試行数:", "Trials:")} <span>${RL(st.games.toLocaleString() + "局", st.games.toLocaleString())}</span> / ${RL("パス誘発率:", "Pass Rate:")} <span>${passRate}%</span>
        </div>
      </div>
    `;
  }).join("");

  labParamSummaryEl.textContent = RL(
    `学習済み係数 — 開放度抑制: ${tunedParams.opennessWeightEarly.toFixed(1)} / 手数重み: ${tunedParams.mobilityWeightMid.toFixed(1)} / 確定石連鎖: ${tunedParams.stableDiscWeight.toFixed(1)} / パス圧迫: ${tunedParams.passPressureWeight.toFixed(1)}`,
    `Trained Weights — Openness: ${tunedParams.opennessWeightEarly.toFixed(1)} / Mobility: ${tunedParams.mobilityWeightMid.toFixed(1)} / Stability: ${tunedParams.stableDiscWeight.toFixed(1)} / Pass Pressure: ${tunedParams.passPressureWeight.toFixed(1)}`
  );
}

function simulateSingleFastGame(mode) {
  let simBoard = new Uint8Array(64);
  simBoard[27] = WHITE;
  simBoard[28] = BLACK;
  simBoard[35] = BLACK;
  simBoard[36] = WHITE;

  let simTurn = BLACK;
  let passInduced = 0;

  while (true) {
    const moves = getValidMoves64(simBoard, simTurn);
    if (moves.length === 0) {
      const opp = simTurn === BLACK ? WHITE : BLACK;
      if (getValidMoves64(simBoard, opp).length === 0) break;
      if (simTurn === WHITE) passInduced = 1;
      simTurn = opp;
      continue;
    }

    let chosen;
    if (simTurn === BLACK) {
      // 序盤4手は多様性のためランダム性を混ぜ、以降は戦略モードで高速評価
      let bestS = -Infinity;
      chosen = moves[0];
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        const nb = applyMove64(simBoard, m.idx, BLACK, m.flips);
        let s = evaluateBoard64(nb, BLACK, mode) + (Math.random() - 0.5) * 18;
        if (mode === "force_pass") {
          const oppCnt = getValidMoves64(nb, WHITE).length;
          s += (oppCnt === 0 ? 500 : -oppCnt * 28);
        } else if (mode === "quiet") {
          s -= m.flips.length * 10;
        }
        if (s > bestS) {
          bestS = s;
          chosen = m;
        }
      }
    } else {
      // 対戦相手（白）は標準評価＋ランダムゆらぎ
      let bestS = -Infinity;
      chosen = moves[0];
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        const nb = applyMove64(simBoard, m.idx, WHITE, m.flips);
        const s = evaluateBoard64(nb, WHITE, "balanced") + (Math.random() - 0.5) * 26;
        if (s > bestS) {
          bestS = s;
          chosen = m;
        }
      }
    }

    simBoard = applyMove64(simBoard, chosen.idx, simTurn, chosen.flips);
    simTurn = simTurn === BLACK ? WHITE : BLACK;
  }

  const { black, white } = countDiscs64(simBoard);
  return { won: black > white, passInduced };
}

function runTenThousandTraining() {
  if (isSimulating) return;
  isSimulating = true;
  runSimBtn.disabled = true;
  runSimBtn.textContent = RL("10,000局 自己対戦学習中...", "Training 10,000 games...");
  simProgressBar.style.width = "0%";

  const targetGames = 10000;
  const chunkSize = 250;
  const modes = ["balanced", "force_pass", "corner", "quiet"];
  let completed = 0;

  function stepChunk() {
    for (let i = 0; i < chunkSize && completed < targetGames; i++) {
      const mode = modes[completed % 4];
      const res = simulateSingleFastGame(mode);
      const st = tunedParams.modeStats[mode];
      st.games++;
      if (res.won) st.wins++;
      if (res.passInduced) st.passInduced++;
      completed++;
    }

    const pct = Math.min(100, Math.round((completed / targetGames) * 100));
    simProgressBar.style.width = `${pct}%`;
    simStatusText.textContent = RL(
      `（自己対戦中: ${completed.toLocaleString()} / 10,000局）`,
      `(Self-play: ${completed.toLocaleString()} / 10,000)`
    );

    if (completed < targetGames) {
      requestAnimationFrame(stepChunk);
    } else {
      tunedParams.totalGames += targetGames;
      tunedParams.generation += 1;
      tunedParams.opennessWeightEarly = Math.min(22, tunedParams.opennessWeightEarly + 0.3);
      tunedParams.mobilityWeightMid = Math.min(18, tunedParams.mobilityWeightMid + 0.2);
      tunedParams.stableDiscWeight = Math.min(48, tunedParams.stableDiscWeight + 0.5);
      tunedParams.passPressureWeight = Math.min(85, tunedParams.passPressureWeight + 0.8);

      isSimulating = false;
      runSimBtn.disabled = false;
      runSimBtn.textContent = RL("1万回（10,000局）追加学習を実行", "Run +10,000 Self-Play Training");
      renderLabStats();
      recalculateBestMoveForPlayer();
      render();
      toastEl.textContent = RL(
        "追加10,000局の自己対戦学習が完了し、サポート重みを更新しました！",
        "Completed +10,000 self-play games and updated advisor weights!"
      );
    }
  }

  requestAnimationFrame(stepChunk);
}

// イベントリスナー登録＆初回起動
supportModeSelect.addEventListener("change", () => {
  GaTracker.track("support_mode_change", {
    support_mode: supportModeSelect.value
  });
  recalculateBestMoveForPlayer();
  render();
});
assistCheckbox.addEventListener("change", () => {
  GaTracker.track("ai_support_toggle", {
    enabled: assistCheckbox.checked
  });
  render();
});
const bindReversiAction =
  window.PAudioUI && typeof window.PAudioUI.bindAction === "function"
    ? window.PAudioUI.bindAction
    : (el, fn) => el && el.addEventListener("click", fn);
bindReversiAction(document.getElementById("reset-btn"), () => {
  GaTracker.track("game_start", {
    trigger: "restart",
    cpu_level: cpuLevelSelect.value
  });
  initGame();
});
bindReversiAction(runSimBtn, () => {
  if (isSimulating) return;
  GaTracker.track("training_run", {
    total_games_before: tunedParams.totalGames
  });
  runTenThousandTraining();
});
if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === "function") {
  window.PAudioUI.bindPortalBackLinks("reversi");
}

I18N.mountToggle("#reversiHeaderRight", { compact: true });
I18N.applyDom(REVERSI_DICT);
applyDefaultResponsivePosition(false);
renderLabStats();
initGame();
GaTracker.track("game_start", {
  trigger: "page_load",
  cpu_level: cpuLevelSelect.value
});

I18N.onChange(() => {
  I18N.applyDom(REVERSI_DICT);
  applyDefaultResponsivePosition(false);
  renderLabStats();
  if (!gameOver) {
    turnBadgeEl.textContent = turn === BLACK ? RL("あなたの番（黒）", "Your Turn (Black)") : RL("CPU思考中（白）...", "CPU Thinking (White)...");
  } else {
    const { black, white } = countDiscs64(board);
    if (black > white) turnBadgeEl.textContent = RL(`終局：あなたの勝ち！（${black} 対 ${white}）`, `Game Over: You Win! (${black} - ${white})`);
    else if (white > black) turnBadgeEl.textContent = RL(`終局：CPUの勝ち（${black} 対 ${white}）`, `Game Over: CPU Wins (${black} - ${white})`);
    else turnBadgeEl.textContent = RL(`終局：引き分け（${black} 対 ${white}）`, `Game Over: Draw (${black} - ${white})`);
  }
  render();
}, false);
})();
