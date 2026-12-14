(() => {
  'use strict';
  GaTracker.init({
    gameName: 'chess',
    config: {
      page_title: 'AIマスターチェス',
      page_path: '/front/chess/index.html'
    },
    defaultParams: {
      game_name: 'chess',
      language: I18N.getLang()
    }
  });
})();

(() => {
'use strict';
const CL = (ja, en) => I18N.tr(ja, en);
const PIECE_NAMES_JP = {
  p: 'ポーン',
  n: 'ナイト',
  b: 'ビショップ',
  r: 'ルーク',
  q: 'クイーン',
  k: 'キング'
};
const PIECE_NAMES_EN = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
function getPieceLabel(p) {
  return I18N.isEn() ? (PIECE_NAMES_EN[p] || '') : (PIECE_NAMES_JP[p] || '');
}
const CHESS_DICT = {
  ja: {
    _pageTitle: 'AIサポート付きブラウザチェス',
    back_title: 'ゲーム一覧ポータルへ戻る',
    back_label: '一覧',
    header_title: 'AIマスターチェス',
    header_sub: 'ミニマックス探索エンジン搭載・リアルタイム最善手サポート',
    promo_title: '昇格する駒を選択してください',
    play_again: 'もう一度対局する',
    ai_card_title: 'AI最善手サポート',
    auto_hint: '自動ヒント',
    rec_move_lbl: '推奨される最善手',
    eval_lbl: '局面評価値',
    hint_btn: 'AI最善手を解析・表示する',
    mode_lbl: '対戦モード',
    mode_hw: '人間(白) vs AI(黒)',
    mode_hb: 'AI(白) vs 人間(黒)',
    mode_pvp: '2人対戦 (練習モード)',
    mode_aa: 'AI vs AI (観戦モード)',
    depth_lbl: 'AI思考レベル',
    depth_1: 'Lv.1 初級 (高速)',
    depth_2: 'Lv.2 中級 (標準)',
    depth_3: 'Lv.3 上級 (本格探索)',
    btn_undo: '待った',
    btn_flip: '盤面反転',
    btn_reset: 'リセット',
    history_title: '棋譜 (Move History)',
    footer_portal: '← ゲームポータル (Top)',
    footer_reversi: 'AIオセロへ'
  },
  en: {
    _pageTitle: 'AI Master Chess | Browser Game Collection',
    back_title: 'Back to Game Portal',
    back_label: 'Top',
    header_title: 'AI Master Chess',
    header_sub: 'Minimax search engine with real-time best-move advisor',
    promo_title: 'Choose Promotion Piece',
    play_again: 'Play Again',
    ai_card_title: 'AI Best-Move Support',
    auto_hint: 'Auto Hints',
    rec_move_lbl: 'Recommended Move',
    eval_lbl: 'Evaluation',
    hint_btn: 'Analyze & Show Best Move',
    mode_lbl: 'Game Mode',
    mode_hw: 'Human (White) vs AI (Black)',
    mode_hb: 'AI (White) vs Human (Black)',
    mode_pvp: '2 Players (Local)',
    mode_aa: 'AI vs AI (Spectate)',
    depth_lbl: 'AI Strength',
    depth_1: 'Lv.1 Easy (Fast)',
    depth_2: 'Lv.2 Normal (Standard)',
    depth_3: 'Lv.3 Hard (Deep Search)',
    btn_undo: 'Undo',
    btn_flip: 'Flip',
    btn_reset: 'Reset',
    history_title: 'Move History',
    footer_portal: '← Game Portal (Top)',
    footer_reversi: 'Play AI Othello'
  }
};

/**
 * =========================================================================
 * 0. ゲーム設定パラメータ取得ヘルパー（GA4 計測用）
 * =========================================================================
 */
function getNormalizedGameMode() {
  const rawMode = document.getElementById('game-mode')?.value || 'human-white';
  const modeMap = {
    'human-white': 'ai_white',
    'human-black': 'ai_black',
    'pvp': 'pvp',
    'ai-vs-ai': 'ai_vs_ai'
  };
  return modeMap[rawMode] || rawMode;
}

function getCurrentAiDepth() {
  return parseInt(document.getElementById('ai-depth')?.value || '2', 10);
}

/**
 * =========================================================================
 * 1. 高精細チェス駒 SVG アセット定義 (Wikimedia標準準拠ベクターデザイン)
 * =========================================================================
 */
const PIECE_SVGS = {
  wP: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  wR: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="#fff" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g></svg>`,
  wN: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="none" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18" fill="#fff"/><path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10" fill="#fff"/><path d="M 9.5 25.5 A 0.5 0.5 0 1 1 8.5,25.5 A 0.5 0.5 0 1 1 9.5 25.5 z" fill="#1e293b"/><path d="M 15 15.5 A 0.5 1.5 0 1 1 14,15.5 A 0.5 1.5 0 1 1 15 15.5 z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="#1e293b"/></g></svg>`,
  wB: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="none" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g></svg>`,
  wQ: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="#fff" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
  wK: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="none" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g></svg>`,
  bP: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#1e293b" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  bR: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="#1e293b" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-linejoin="miter"/></g></svg>`,
  bN: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="none" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18" fill="#1e293b"/><path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10" fill="#1e293b"/><path d="M 9.5 25.5 A 0.5 0.5 0 1 1 8.5,25.5 A 0.5 0.5 0 1 1 9.5 25.5 z" fill="#f8fafc" stroke="#f8fafc"/><path d="M 15 15.5 A 0.5 1.5 0 1 1 14,15.5 A 0.5 1.5 0 1 1 15 15.5 z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="#f8fafc" stroke="#f8fafc"/><path d="M 24.55,10.4 L 24.1,11.85 L 24.6,12 C 27.75,13 30.25,14.49 32.5,18.75 C 34.75,23.01 35.75,29.06 35.25,39 L 35.2,39.5 L 37.45,39.5 L 37.5,39 C 38,28.94 36.62,22.15 34.25,17.66 C 31.88,13.17 28.46,11.02 25.06,10.5 L 24.55,10.4 z" fill="#94a3b8" stroke="none"/></g></svg>`,
  bB: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="none" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g fill="#1e293b" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#94a3b8" stroke-linejoin="miter"/></g></svg>`,
  bQ: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="#1e293b" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g stroke="none"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/></g><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#94a3b8" stroke-width="1.2"/></g></svg>`,
  bK: `<svg viewBox="0 0 45 45" class="w-full h-full piece-svg"><g fill="none" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#1e293b" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#1e293b"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#94a3b8" stroke-width="1.2"/></g></svg>`
};

/**
 * =========================================================================
 * 2. AI評価エンジン (ミニマックス法 + アルファ・ベータ枝刈り + Piece-Square Tables)
 * =========================================================================
 */
const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000
};

// 位置評価テーブル (白番視点、黒番は上下反転して参照)
const PST = {
  p: [
    [ 0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [ 5,  5, 10, 25, 25, 10,  5,  5],
    [ 0,  0,  0, 20, 20,  0,  0,  0],
    [ 5, -5,-10,  0,  0,-10, -5,  5],
    [ 5, 10, 10,-20,-20, 10, 10,  5],
    [ 0,  0,  0,  0,  0,  0,  0,  0]
  ],
  n: [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50]
  ],
  b: [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5, 10, 10,  5,  0,-10],
    [-10,  5,  5, 10, 10,  5,  5,-10],
    [-10,  0, 10, 10, 10, 10,  0,-10],
    [-10, 10, 10, 10, 10, 10, 10,-10],
    [-10,  5,  0,  0,  0,  0,  5,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20]
  ],
  r: [
    [ 0,  0,  0,  0,  0,  0,  0,  0],
    [ 5, 10, 10, 10, 10, 10, 10,  5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [ 0,  0,  0,  5,  5,  0,  0,  0]
  ],
  q: [
    [-20,-10,-10, -5, -5,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5,  5,  5,  5,  0,-10],
    [ -5,  0,  5,  5,  5,  5,  0, -5],
    [  0,  0,  5,  5,  5,  5,  0, -5],
    [-10,  5,  5,  5,  5,  5,  0,-10],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-20,-10,-10, -5, -5,-10,-10,-20]
  ],
  k: [
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-20,-30,-30,-40,-40,-30,-30,-20],
    [-10,-20,-20,-20,-20,-20,-20,-10],
    [ 20, 20,  0,  0,  0,  0, 20, 20],
    [ 20, 30, 10,  0,  0, 10, 30, 20]
  ]
};

/**
 * 静的局面評価関数（白優勢ならプラス、黒優勢ならマイナスを返す）
 */
function evaluateBoard(chessInstance) {
  if (chessInstance.in_checkmate()) {
    return chessInstance.turn() === 'w' ? -99999 : 99999;
  }
  if (chessInstance.in_draw() || chessInstance.in_stalemate() || chessInstance.in_threefold_repetition()) {
    return 0;
  }

  const board = chessInstance.board();
  let totalEvaluation = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece) {
        const baseVal = PIECE_VALUES[piece.type];
        const pstRow = piece.color === 'w' ? r : 7 - r;
        const posVal = PST[piece.type][pstRow][c];
        const val = baseVal + posVal;
        totalEvaluation += piece.color === 'w' ? val : -val;
      }
    }
  }
  return totalEvaluation;
}

/**
 * =========================================================================
 * 2.5 千日手（ループ）防止・オープニング定跡・進行促進エンジン
 * =========================================================================
 */
// 盤面配置・手番・キャスリング権利・アンパッサンのみ抽出した正規化FENキー
function getNormalizedFen(fenStr) {
  return fenStr.split(' ').slice(0, 4).join(' ');
}

// 対局開始からの局面出現回数マップ
let positionHistoryCounts = new Map();

// 履歴マップを現在の棋譜から再構築（リセット・待った時に使用）
function rebuildPositionHistory() {
  positionHistoryCounts.clear();
  const tempChess = new Chess();
  const startKey = getNormalizedFen(tempChess.fen());
  positionHistoryCounts.set(startKey, 1);

  const moves = game.history({ verbose: true });
  for (const m of moves) {
    tempChess.move(m);
    const key = getNormalizedFen(tempChess.fen());
    positionHistoryCounts.set(key, (positionHistoryCounts.get(key) || 0) + 1);
  }
}

// 代表的なオープニング定跡ライブラリ（正規化FENキー -> 候補SAN配列）
const OPENING_BOOK = {
  // 初期局面 (1. e4, 1. d4, 1. c4, 1. Nf3)
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': ['e4', 'd4', 'c4', 'Nf3'],
  // 1. e4 に対する応手 (オープンゲーム, シシリアン, フレンチ, カロ・カン)
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3': ['e5', 'c5', 'e6', 'c6'],
  // 1. e4 e5 -> 2. Nf3
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6': ['Nf3', 'Bc4'],
  // 1. e4 e5 2. Nf3 -> 2... Nc6
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['Nc6', 'Nf6'],
  // 1. e4 e5 2. Nf3 Nc6 -> 3. Bb5 (ルイ・ロペス) / 3. Bc4 (イタリアン)
  'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['Bb5', 'Bc4', 'd4'],
  // 1. e4 c5 (シシリアン) -> 2. Nf3
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6': ['Nf3', 'c3'],
  // 1. d4 に対する応手
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3': ['d5', 'Nf6'],
  // 1. d4 d5 -> 2. c4 (クイーンズ・ギャンビット)
  'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6': ['c4', 'Nf3'],
  // 1. d4 Nf6 -> 2. c4
  'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -': ['c4', 'Nf3']
};

/**
 * ハーフムーブクロック（駒取り・ポーン移動なしの連続手数）を取得
 */
function getHalfMoveClock(fenStr) {
  const parts = fenStr.split(' ');
  return parseInt(parts[4] || '0', 10);
}

/**
 * 手のオーダリング（アルファ・ベータ枝刈りの効率を高めるため駒取り・昇格手を優先）
 */
function orderMoves(moves) {
  return moves.sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;
    if (a.captured) scoreA += 10 * PIECE_VALUES[a.captured] - PIECE_VALUES[a.piece];
    if (b.captured) scoreB += 10 * PIECE_VALUES[b.captured] - PIECE_VALUES[b.piece];
    if (a.promotion) scoreA += PIECE_VALUES[a.promotion];
    if (b.promotion) scoreB += PIECE_VALUES[b.promotion];
    return scoreB - scoreA;
  });
}

/**
 * ミニマックス法 ＋ アルファ・ベータ枝刈り（探索ツリー内の反復局面ペナルティ付き）
 */
function minimax(chessInstance, depth, alpha, beta, isMaximizingPlayer, pathHistorySet) {
  const normFen = getNormalizedFen(chessInstance.fen());

  // 探索経路内または実戦履歴で既出の局面に到達した場合の千日手回避判定
  const pastCount = positionHistoryCounts.get(normFen) || 0;
  if (pastCount >= 1 || pathHistorySet.has(normFen)) {
    // すでに1回以上出現した局面に戻る手は千日手ループの原因になるため強いペナルティを与える
    // (白視点ではマイナス、黒視点ではプラスに傾けることで双方とも反復を嫌う)
    const baseStatic = evaluateBoard(chessInstance);
    // 自分が大劣勢(-350以下)の場合のみ引き分け狙い(0)を許容し、それ以外はループを強く回避
    if (isMaximizingPlayer) {
      return baseStatic < -350 ? 0 : baseStatic - 420;
    } else {
      return baseStatic > 350 ? 0 : baseStatic + 420;
    }
  }

  if (depth === 0 || chessInstance.game_over()) {
    return evaluateBoard(chessInstance);
  }

  const moves = orderMoves(chessInstance.moves({ verbose: true }));
  const nextPathSet = new Set(pathHistorySet);
  nextPathSet.add(normFen);

  if (isMaximizingPlayer) {
    let maxEval = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      chessInstance.move(moves[i]);
      const ev = minimax(chessInstance, depth - 1, alpha, beta, false, nextPathSet);
      chessInstance.undo();
      if (ev > maxEval) maxEval = ev;
      if (ev > alpha) alpha = ev;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (let i = 0; i < moves.length; i++) {
      chessInstance.move(moves[i]);
      const ev = minimax(chessInstance, depth - 1, alpha, beta, true, nextPathSet);
      chessInstance.undo();
      if (ev < minEval) minEval = ev;
      if (ev < beta) beta = ev;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

/**
 * 現在の局面から最善手と評価値・推奨理由を計算する（千日手防止・定跡・進行促進統合）
 */
function findBestMove(chessInstance, depth) {
  const moves = orderMoves(chessInstance.moves({ verbose: true }));
  if (moves.length === 0) {
    return { bestMove: null, score: evaluateBoard(chessInstance), reason: CL('合法手がありません', 'No legal moves') };
  }

  const currentNormFen = getNormalizedFen(chessInstance.fen());
  const halfMoveClock = getHalfMoveClock(chessInstance.fen());
  const currentStaticEval = evaluateBoard(chessInstance);
  const isMaximizing = chessInstance.turn() === 'w';

  // 1. 序盤（最初の8手以内）はオープニング定跡から多様な候補を選択
  if (chessInstance.history().length < 8 && OPENING_BOOK[currentNormFen]) {
    const bookSans = OPENING_BOOK[currentNormFen];
    const validBookMoves = moves.filter(m => bookSans.includes(m.san));
    if (validBookMoves.length > 0) {
      const chosen = validBookMoves[Math.floor(Math.random() * validBookMoves.length)];
      return {
        bestMove: chosen,
        score: currentStaticEval,
        reason: CL('定跡に基づく序盤の展開（千日手防止）', 'Standard opening book development')
      };
    }
  }

  let bestMove = moves[0];
  let bestScore = isMaximizing ? -Infinity : Infinity;
  let bestRawEval = currentStaticEval;
  let bestReason = CL('局面を総合的に改善する手', 'Improves overall position');

  const rootPathSet = new Set([currentNormFen]);

  for (let i = 0; i < moves.length; i++) {
    const move = moves[i];
    chessInstance.move(move);

    const nextNormFen = getNormalizedFen(chessInstance.fen());
    const repeatCount = positionHistoryCounts.get(nextNormFen) || 0;

    // 探索評価（ルート直下では幅広い候補に適切なペナルティを適用するためフルウィンドウで評価）
    let rawScore = minimax(chessInstance, depth - 1, -Infinity, Infinity, !isMaximizing, rootPathSet);
    chessInstance.undo();

    let adjustedScore = rawScore;
    let reasonTag = '';

    // 2. 反復局面（過去に出現した盤面）への強いペナルティ
    if (repeatCount >= 1) {
      const isDesperate = isMaximizing ? (currentStaticEval < -350) : (currentStaticEval > 350);
      if (!isDesperate) {
        // 2回目以降の反復は極めて大きなペナルティを課して完全回避
        const penalty = repeatCount >= 2 ? 950 : 480;
        adjustedScore += isMaximizing ? -penalty : penalty;
        reasonTag = CL('反復回避', 'Avoids repetition');
      } else {
        reasonTag = CL('劣勢時の引き分け狙い', 'Seeks perpetual draw');
      }
    }

    // 3. 進行促進ヒューリスティック（50手ルール対策・積極性ボーナス）
    let progressBonus = 0;
    if (move.captured) {
      progressBonus += 18;
      reasonTag = reasonTag || CL('駒得・戦力優位の確保', 'Wins material advantage');
    }
    if (move.promotion) {
      progressBonus += 40;
      reasonTag = reasonTag || CL('ポーンの昇格による戦力強化', 'Promotes pawn for decisive force');
    }
    if (move.piece === 'p') {
      // 停滞（ハーフムーブクロック増加）しているほどポーン前進を高く評価
      progressBonus += 8 + Math.min(25, halfMoveClock * 1.2);
      reasonTag = reasonTag || CL('ポーン推進による陣地拡大', 'Advances pawn for space');
    }
    // 中央4マス (d4, e4, d5, e5) への進出ボーナス
    if (['d4', 'e4', 'd5', 'e5'].includes(move.to)) {
      progressBonus += 10;
      reasonTag = reasonTag || CL('中央マスの制圧', 'Controls the center');
    }
    if (move.san.includes('+')) {
      progressBonus += 12;
      reasonTag = reasonTag || CL('相手キングへの王手', 'Checks opponent king');
    }

    adjustedScore += isMaximizing ? progressBonus : -progressBonus;

    // 4. 微小ランダム性（ジッター ±10点）で同点手の固定化・往復ループを防止
    const jitter = (Math.random() - 0.5) * 20;
    adjustedScore += jitter;

    if (isMaximizing) {
      if (adjustedScore > bestScore) {
        bestScore = adjustedScore;
        bestRawEval = rawScore;
        bestMove = move;
        bestReason = reasonTag || CL('コマの働きを高める最善手', 'Improves piece activity');
      }
    } else {
      if (adjustedScore < bestScore) {
        bestScore = adjustedScore;
        bestRawEval = rawScore;
        bestMove = move;
        bestReason = reasonTag || CL('コマの働きを高める最善手', 'Improves piece activity');
      }
    }
  }

  return { bestMove, score: bestRawEval, reason: bestReason };
}

/**
 * =========================================================================
 * 3. アプリケーション状態管理 & UI制御
 * =========================================================================
 */
if (typeof window.Chess !== 'function') {
  const banner = document.getElementById('status-banner');
  if (banner) {
    banner.textContent = CL(
      'チェスエンジン（chess.js）の読み込みに失敗しました。通信環境を確認して再読み込みしてください。',
      'Failed to load chess engine (chess.js). Please check your connection and reload.'
    );
  }
  return;
}

const game = new window.Chess();
let selectedSquare = null;
let legalMovesForSelected = [];
let isBoardFlipped = false;
let currentHintMove = null; // { from, to, san, piece }
let pendingPromotion = null; // { from, to }
let isAiThinking = false;
let aiLoopTimer = null;

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

/**
 * 初期化処理（1回のみ実行）
 */
let chessInitialized = false;
function initChessApp() {
  if (chessInitialized) return;
  chessInitialized = true;
  I18N.applyDom(CHESS_DICT);
  rebuildPositionHistory();
  renderBoard();
  updateUI();
  updateEvalBarOnly();
  GaTracker.track('game_start', {
    game_mode: getNormalizedGameMode(),
    ai_depth: getCurrentAiDepth()
  });
  triggerPostMoveActions();
}

/**
 * 8x8 チェス盤の描画
 */
function renderBoard() {
  const boardEl = document.getElementById('chessboard');
  boardEl.innerHTML = '';

  const history = game.history({ verbose: true });
  const lastMove = history.length > 0 ? history[history.length - 1] : null;
  const inCheck = game.in_check();
  const turn = game.turn();

  for (let rIdx = 0; rIdx < 8; rIdx++) {
    for (let cIdx = 0; cIdx < 8; cIdx++) {
      const actualRow = isBoardFlipped ? 7 - rIdx : rIdx;
      const actualCol = isBoardFlipped ? 7 - cIdx : cIdx;
      const sqName = FILES[actualCol] + RANKS[actualRow];
      const isLight = (actualRow + actualCol) % 2 === 0;

      const sqBtn = document.createElement('button');
      sqBtn.type = 'button';
      sqBtn.dataset.square = sqName;
      sqBtn.className = `square-btn relative flex items-center justify-center w-full h-full focus:outline-none ${isLight ? 'sq-light' : 'sq-dark'}`;

      // 直前の手のハイライト
      if (lastMove && (lastMove.from === sqName || lastMove.to === sqName)) {
        sqBtn.classList.add('sq-last-move');
      }

      // 選択中マスのハイライト
      if (selectedSquare === sqName) {
        sqBtn.classList.add('sq-selected');
      }

      // AIヒントの枠線ハイライト
      if (currentHintMove) {
        if (currentHintMove.from === sqName) sqBtn.classList.add('sq-hint-from');
        if (currentHintMove.to === sqName) sqBtn.classList.add('sq-hint-to');
      }

      // 駒の取得と描画
      const piece = game.get(sqName);
      if (piece) {
        // チェック状態のキングを赤く強調
        if (inCheck && piece.type === 'k' && piece.color === turn) {
          sqBtn.classList.add('sq-check');
        }

        const pieceKey = piece.color + piece.type.toUpperCase();
        const pieceWrapper = document.createElement('div');
        pieceWrapper.className = 'w-[82%] h-[82%] pointer-events-none z-10';
        pieceWrapper.innerHTML = PIECE_SVGS[pieceKey];
        sqBtn.appendChild(pieceWrapper);
      }

      // 合法手インジケーター（ドットまたはキャプチャリング）
      const legalMove = legalMovesForSelected.find(m => m.to === sqName);
      if (legalMove) {
        const indicator = document.createElement('div');
        indicator.className = `absolute z-20 ${legalMove.captured || legalMove.flags.includes('e') ? 'legal-capture' : 'legal-dot'}`;
        sqBtn.appendChild(indicator);
      }

      // 座標ラベル（左端のランク、下端のファイル）
      if (cIdx === 0) {
        const rankLabel = document.createElement('span');
        rankLabel.className = `absolute top-0.5 left-1 text-[9px] sm:text-[10px] font-bold pointer-events-none ${isLight ? 'text-[#779556]' : 'text-[#ebecd0]'}`;
        rankLabel.textContent = RANKS[actualRow];
        sqBtn.appendChild(rankLabel);
      }
      if (rIdx === 7) {
        const fileLabel = document.createElement('span');
        fileLabel.className = `absolute bottom-0.5 right-1 text-[9px] sm:text-[10px] font-bold pointer-events-none ${isLight ? 'text-[#779556]' : 'text-[#ebecd0]'}`;
        fileLabel.textContent = FILES[actualCol];
        sqBtn.appendChild(fileLabel);
      }

      sqBtn.addEventListener('click', () => handleSquareClick(sqName));
      boardEl.appendChild(sqBtn);
    }
  }

  drawHintArrow();
}

/**
 * マスがクリックされたときの処理
 */
function handleSquareClick(sqName) {
  if (game.game_over() || isAiThinking) return;

  // 人間 vs AI モードまたは AI vs AI 観戦モードでAIの手番なら操作をブロック
  const mode = document.getElementById('game-mode').value;
  if (mode === 'ai-vs-ai' ||
      (mode === 'human-white' && game.turn() === 'b') ||
      (mode === 'human-black' && game.turn() === 'w')) {
    return;
  }

  // すでに選択中のマスがあり、クリック先が合法手の場合 -> 移動実行
  const targetMove = legalMovesForSelected.find(m => m.to === sqName);
  if (targetMove) {
    // ポーンの昇格（プロモーション）判定
    if (targetMove.flags.includes('p')) {
      pendingPromotion = { from: selectedSquare, to: sqName };
      showPromotionModal(game.turn());
      return;
    }
    executeMove({ from: selectedSquare, to: sqName });
    return;
  }

  // 自分の駒をクリックした場合 -> 選択状態を切り替え
  const clickedPiece = game.get(sqName);
  if (clickedPiece && clickedPiece.color === game.turn()) {
    if (selectedSquare === sqName) {
      selectedSquare = null;
      legalMovesForSelected = [];
    } else {
      selectedSquare = sqName;
      legalMovesForSelected = game.moves({ square: sqName, verbose: true });
    }
    renderBoard();
  } else {
    // 空白マスまたは相手の駒（合法手外）をクリック -> 選択解除
    selectedSquare = null;
    legalMovesForSelected = [];
    renderBoard();
  }
}

/**
 * ポーン昇格選択UIの表示
 */
function showPromotionModal(color) {
  const modal = document.getElementById('promotion-modal');
  const choicesEl = document.getElementById('promotion-choices');
  choicesEl.innerHTML = '';

  const promoPieces = ['q', 'r', 'b', 'n'];
  promoPieces.forEach(pType => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-14 h-14 sm:w-16 sm:h-16 p-2 rounded-xl bg-slate-700 hover:bg-emerald-600 transition flex items-center justify-center shadow';
    btn.title = PIECE_NAMES_JP[pType];
    btn.innerHTML = PIECE_SVGS[color + pType.toUpperCase()];
    btn.onclick = () => {
      modal.classList.add('hidden');
      if (pendingPromotion) {
        executeMove({
          from: pendingPromotion.from,
          to: pendingPromotion.to,
          promotion: pType
        });
        pendingPromotion = null;
      }
    };
    choicesEl.appendChild(btn);
  });

  modal.classList.remove('hidden');
}

/**
 * 指し手を実行し、盤面とUIを更新
 */
function executeMove(moveObj) {
  const result = game.move(moveObj);
  if (!result) return;

  // 局面履歴カウントを更新
  const normFen = getNormalizedFen(game.fen());
  positionHistoryCounts.set(normFen, (positionHistoryCounts.get(normFen) || 0) + 1);

  selectedSquare = null;
  legalMovesForSelected = [];
  currentHintMove = null;

  renderBoard();
  updateUI();
  triggerPostMoveActions();
}

/**
 * 移動後のAI思考・自動ヒント処理の分岐
 */
function triggerPostMoveActions() {
  if (aiLoopTimer) {
    clearTimeout(aiLoopTimer);
    aiLoopTimer = null;
  }

  if (game.game_over()) {
    handleGameOver();
    return;
  }

  const mode = document.getElementById('game-mode').value;
  const isAiTurn = (mode === 'ai-vs-ai') ||
                   (mode === 'human-white' && game.turn() === 'b') ||
                   (mode === 'human-black' && game.turn() === 'w');

  if (isAiTurn) {
    isAiThinking = true;
    const turnLabel = game.turn() === 'w' ? CL('AI(白)', 'AI (White)') : CL('AI(黒)', 'AI (Black)');
    updateStatusBanner(CL(`${turnLabel}が思考中...`, `${turnLabel} is thinking...`), 'amber');
    // UI描画をブロックしないよう少し遅延させてAI探索を実行（観戦モードはテンポよく進行）
    const delayMs = mode === 'ai-vs-ai' ? 280 : 120;
    aiLoopTimer = setTimeout(() => {
      const depth = parseInt(document.getElementById('ai-depth').value, 10);
      const { bestMove, score, reason } = findBestMove(game, depth);
      isAiThinking = false;
      if (bestMove) {
        if (mode === 'ai-vs-ai') {
          const pieceName = getPieceLabel(bestMove.piece);
          document.getElementById('best-move-display').textContent = `${bestMove.san} (${bestMove.from} → ${bestMove.to} / ${pieceName})`;
          document.getElementById('best-move-reason').textContent = reason;
          updateEvaluationDisplay(score);
        }
        executeMove(bestMove);
      }
    }, delayMs);
  } else {
    // 人間の手番：自動ヒントがONなら最善手を解析
    const autoHint = document.getElementById('auto-hint-toggle').checked;
    if (autoHint) {
      calculateAndShowHint(false);
    } else {
      document.getElementById('best-move-display').textContent = CL('非表示 (ボタンを押して解析)', 'Hidden (Click button to analyze)');
      document.getElementById('best-move-reason').textContent = CL('自動ヒントがオフになっています', 'Auto Hints is turned off');
      updateEvalBarOnly();
    }
  }
}

/**
 * AI最善手ヒントを計算して矢印とテキストを表示
 */
function calculateAndShowHint(forceShow = true, hintSource = 'manual') {
  if (game.game_over() || isAiThinking) return;

  const bestMoveEl = document.getElementById('best-move-display');
  const reasonEl = document.getElementById('best-move-reason');
  bestMoveEl.textContent = CL('解析中...', 'Analyzing...');
  reasonEl.textContent = CL('反復局面を除外して最善手を探索中...', 'Searching best move without repetitions...');

  setTimeout(() => {
    const depth = parseInt(document.getElementById('ai-depth').value, 10);
    const { bestMove, score, reason } = findBestMove(game, depth);

    if (bestMove) {
      currentHintMove = bestMove;
      const pieceName = getPieceLabel(bestMove.piece);
      bestMoveEl.textContent = `${bestMove.san} (${bestMove.from} → ${bestMove.to} / ${pieceName})`;
      reasonEl.textContent = CL(`理由: ${reason}`, `Reason: ${reason}`);

      if (forceShow) {
        GaTracker.track('ai_hint_used', {
          hint_type: hintSource,
          move_number: game.history().length + 1,
          suggested_move: bestMove.san
        });
      }
    } else {
      currentHintMove = null;
      bestMoveEl.textContent = '-';
      reasonEl.textContent = '';
    }

    updateEvaluationDisplay(score);
    renderBoard();
  }, 30);
}

/**
 * ヒント非表示時でも評価バーだけ更新する
 */
function updateEvalBarOnly() {
  const score = evaluateBoard(game);
  updateEvaluationDisplay(score);
}

/**
 * 形勢評価バーと評価値テキストの更新
 */
function updateEvaluationDisplay(centipawns) {
  const evalTextEl = document.getElementById('eval-text-display');
  const barBlack = document.getElementById('eval-bar-black');
  const scoreTop = document.getElementById('eval-score-top');
  const scoreBottom = document.getElementById('eval-score-bottom');

  // メイト判定スコアの場合
  if (Math.abs(centipawns) > 90000) {
    const isWhiteWin = centipawns > 0;
    evalTextEl.textContent = isWhiteWin ? CL('白チェックメイト圏内', 'White Mate Threat') : CL('黒チェックメイト圏内', 'Black Mate Threat');
    evalTextEl.className = `text-sm sm:text-base font-bold ${isWhiteWin ? 'text-emerald-400' : 'text-rose-400'}`;
    barBlack.style.height = isWhiteWin ? '0%' : '100%';
    scoreTop.textContent = isWhiteWin ? '' : 'M';
    scoreBottom.textContent = isWhiteWin ? 'M' : '';
    return;
  }

  const pawns = (centipawns / 100).toFixed(1);
  const sign = centipawns > 0 ? '+' : '';
  let statusLabel = CL('互角', 'Equal');
  if (centipawns >= 300) statusLabel = CL('白勝勢', 'White Winning');
  else if (centipawns >= 100) statusLabel = CL('白優勢', 'White Better');
  else if (centipawns <= -300) statusLabel = CL('黒勝勢', 'Black Winning');
  else if (centipawns <= -100) statusLabel = CL('黒優勢', 'Black Better');

  evalTextEl.textContent = `${sign}${pawns} (${statusLabel})`;
  evalTextEl.className = `text-sm sm:text-base font-bold ${
    centipawns > 50 ? 'text-emerald-400' : centipawns < -50 ? 'text-rose-400' : 'text-slate-300'
  }`;

  // シグモイド関数で評価値を 5%〜95% のバー比率へ変換
  const clamped = Math.max(-1000, Math.min(1000, centipawns));
  const whitePercent = 50 + (50 * (2 / (1 + Math.exp(-0.004 * clamped)) - 1));
  const blackPercent = 100 - whitePercent;

  barBlack.style.height = `${blackPercent.toFixed(1)}%`;
  scoreTop.textContent = centipawns < 0 ? Math.abs(pawns).toFixed(1) : '';
  scoreBottom.textContent = centipawns >= 0 ? Math.abs(pawns).toFixed(1) : '';
}

/**
 * SVG オーバーレイに最善手の矢印を描画
 */
function drawHintArrow() {
  const svg = document.getElementById('arrow-overlay');
  svg.innerHTML = '';

  if (!currentHintMove) return;

  const getCenterCoords = (sq) => {
    const colIdx = FILES.indexOf(sq[0]);
    const rowIdx = RANKS.indexOf(sq[1]);
    const dispCol = isBoardFlipped ? 7 - colIdx : colIdx;
    const dispRow = isBoardFlipped ? 7 - rowIdx : rowIdx;
    return {
      x: dispCol * 100 + 50,
      y: dispRow * 100 + 50
    };
  };

  const start = getCenterCoords(currentHintMove.from);
  const end = getCenterCoords(currentHintMove.to);

  // 矢印の先端がマス中心で綺麗に見えるよう少し手前で止める
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return;

  const ux = dx / len;
  const uy = dy / len;
  const endX = end.x - ux * 18;
  const endY = end.y - uy * 18;

  svg.innerHTML = `
    <defs>
      <marker id="best-move-arrowhead" markerWidth="4.5" markerHeight="4.5" refX="2.2" refY="2.25" orient="auto">
        <polygon points="0 0, 4.5 2.25, 0 4.5" fill="rgba(14, 165, 233, 0.92)" />
      </marker>
    </defs>
    <line x1="${start.x}" y1="${start.y}" x2="${endX}" y2="${endY}"
          stroke="rgba(14, 165, 233, 0.88)"
          stroke-width="18"
          stroke-linecap="round"
          marker-end="url(#best-move-arrowhead)" />
    <circle cx="${start.x}" cy="${start.y}" r="14" fill="rgba(14, 165, 233, 0.45)" />
  `;
}

/**
 * UI全体（ステータス・棋譜・獲得駒・プレイヤー名・同形反復バッジ）の更新
 */
function updateUI() {
  // ステータス表示更新
  if (!game.game_over()) {
    const turnText = game.turn() === 'w' ? CL('白の番です', "White's Turn") : CL('黒の番です', "Black's Turn");
    const checkText = game.in_check() ? CL('（チェック！）', ' (Check!)') : '';
    updateStatusBanner(turnText + checkText, game.in_check() ? 'rose' : 'emerald');
  }

  // 同形反復回数および50手ルールのステータス表示更新
  const normFen = getNormalizedFen(game.fen());
  const repCount = positionHistoryCounts.get(normFen) || 1;
  const halfMoves = getHalfMoveClock(game.fen());
  const repBadge = document.getElementById('repetition-badge');
  if (repBadge) {
    if (repCount >= 2) {
      repBadge.textContent = CL(`⚠️ 同一局面 ${repCount}/3回目・強制回避中`, `⚠️ Repeat ${repCount}/3 • Avoiding`);
      repBadge.className = 'inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40';
    } else if (halfMoves >= 60) {
      repBadge.textContent = CL(`50手ルール進行: ${Math.floor(halfMoves / 2)}/50手・積極推進中`, `50-move rule: ${Math.floor(halfMoves / 2)}/50`);
      repBadge.className = 'inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/40';
    } else {
      repBadge.textContent = CL(`同形反復: ${repCount}/3・千日手回避ON`, `Repetition: ${repCount}/3 • Anti-Loop ON`);
      repBadge.className = 'inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-emerald-400 border border-slate-700';
    }
  }

  updatePlayerPanels();
  updateMoveHistory();
}

function updateStatusBanner(text, colorTheme) {
  const banner = document.getElementById('status-banner');
  const dot = document.getElementById('status-dot');
  const textEl = document.getElementById('status-text');

  textEl.textContent = text;
  banner.className = 'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-slate-800 border border-slate-700 flex items-center gap-2 shadow ';
  dot.className = 'w-2.5 h-2.5 rounded-full animate-pulse ';

  if (colorTheme === 'amber') {
    banner.classList.add('text-amber-400');
    dot.classList.add('bg-amber-400');
  } else if (colorTheme === 'rose') {
    banner.classList.add('text-rose-400');
    dot.classList.add('bg-rose-400');
  } else {
    banner.classList.add('text-emerald-400');
    dot.classList.add('bg-emerald-400');
  }
}

/**
 * 上下プレイヤーバーのラベルと獲得駒（Captured Pieces）更新
 */
function updatePlayerPanels() {
  const mode = document.getElementById('game-mode').value;
  const topColor = isBoardFlipped ? 'w' : 'b';
  const bottomColor = isBoardFlipped ? 'b' : 'w';

  const getRoleName = (color) => {
    if (mode === 'pvp') return color === 'w' ? CL('プレイヤー1 (ホワイト)', 'Player 1 (White)') : CL('プレイヤー2 (ブラック)', 'Player 2 (Black)');
    if (mode === 'ai-vs-ai') return color === 'w' ? CL('AIエンジン (ホワイト)', 'AI Engine (White)') : CL('AIエンジン (ブラック)', 'AI Engine (Black)');
    if (mode === 'human-white') return color === 'w' ? CL('あなた (ホワイト)', 'You (White)') : CL('AI (ブラック)', 'AI (Black)');
    return color === 'w' ? CL('AI (ホワイト)', 'AI (White)') : CL('あなた (ブラック)', 'You (Black)');
  };

  // 上部パネル
  document.getElementById('top-player-icon').textContent = topColor === 'w' ? CL('白', 'W') : CL('黒', 'B');
  document.getElementById('top-player-icon').className = `w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
    topColor === 'w' ? 'bg-slate-100 text-slate-900' : 'bg-slate-900 border border-slate-600 text-slate-100'
  }`;
  document.getElementById('top-player-name').textContent = getRoleName(topColor);

  // 下部パネル
  document.getElementById('bottom-player-icon').textContent = bottomColor === 'w' ? CL('白', 'W') : CL('黒', 'B');
  document.getElementById('bottom-player-icon').className = `w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
    bottomColor === 'w' ? 'bg-slate-100 text-slate-900' : 'bg-slate-900 border border-slate-600 text-slate-100'
  }`;
  document.getElementById('bottom-player-name').textContent = getRoleName(bottomColor);

  // 獲得駒の集計
  const initialCounts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const currentCounts = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  const board = game.board();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type !== 'k') {
        currentCounts[p.color][p.type]++;
      }
    }
  }

  const renderCapturedList = (capturerColor) => {
    const victimColor = capturerColor === 'w' ? 'b' : 'w';
    let html = '';
    let materialScore = 0;
    ['q', 'r', 'b', 'n', 'p'].forEach(type => {
      const capturedCount = Math.max(0, initialCounts[type] - currentCounts[victimColor][type]);
      materialScore += capturedCount * (PIECE_VALUES[type] / 100);
      for (let i = 0; i < capturedCount; i++) {
        const key = victimColor + type.toUpperCase();
        html += `<span class="inline-block w-4 h-4">${PIECE_SVGS[key]}</span>`;
      }
    });
    return { html, materialScore };
  };

  const topData = renderCapturedList(topColor);
  const bottomData = renderCapturedList(bottomColor);

  document.getElementById('top-captured').innerHTML = topData.html;
  document.getElementById('bottom-captured').innerHTML = bottomData.html;

  const diff = Math.round(topData.materialScore - bottomData.materialScore);
  document.getElementById('top-material-diff').textContent = diff > 0 ? `+${diff}` : '';
  document.getElementById('bottom-material-diff').textContent = diff < 0 ? `+${Math.abs(diff)}` : '';
}

/**
 * 棋譜（Move History）の描画
 */
function updateMoveHistory() {
  const history = game.history();
  const container = document.getElementById('move-history');
  const badge = document.getElementById('move-count-badge');

  badge.textContent = CL(`${history.length} 手目`, `Move ${history.length}`);

  if (history.length === 0) {
    container.innerHTML = `<div class="text-slate-500 text-center py-6">${CL('駒を動かすとここに棋譜が記録されます', 'Moves will appear here once you start playing')}</div>`;
    return;
  }

  let html = '';
  for (let i = 0; i < history.length; i += 2) {
    const turnNum = Math.floor(i / 2) + 1;
    const whiteMove = history[i] || '';
    const blackMove = history[i + 1] || '';
    html += `
      <div class="grid grid-cols-12 items-center px-2 py-1 rounded hover:bg-slate-800/80">
        <span class="col-span-2 text-slate-500">${turnNum}.</span>
        <span class="col-span-5 text-slate-100 font-semibold">${whiteMove}</span>
        <span class="col-span-5 text-slate-300 font-semibold">${blackMove}</span>
      </div>
    `;
  }

  container.innerHTML = html;
  container.scrollTop = container.scrollHeight;
}

/**
 * ゲーム終了時のモーダル表示
 */
function handleGameOver() {
  const modal = document.getElementById('gameover-modal');
  const titleEl = document.getElementById('gameover-title');
  const descEl = document.getElementById('gameover-desc');

  let result = 'draw';
  let endReason = 'fifty_move_rule';

  if (game.in_checkmate()) {
    const isWhiteWin = game.turn() === 'b';
    const winner = isWhiteWin ? CL('白', 'White') : CL('黒', 'Black');
    result = isWhiteWin ? 'white_win' : 'black_win';
    endReason = 'checkmate';
    titleEl.textContent = CL('チェックメイト！', 'Checkmate!');
    descEl.textContent = CL(`${winner}の勝利です`, `${winner} wins!`);
    updateStatusBanner(CL(`終局：${winner}の勝利`, `Game Over: ${winner} Wins`), 'emerald');
  } else if (game.in_stalemate()) {
    endReason = 'stalemate';
    titleEl.textContent = CL('ステイルメイト', 'Stalemate');
    descEl.textContent = CL('合法手がないため引き分けです', 'Draw — no legal moves available');
    updateStatusBanner(CL('終局：引き分け', 'Game Over: Draw'), 'amber');
  } else if (game.in_threefold_repetition()) {
    endReason = 'threefold_repetition';
    titleEl.textContent = CL('千日手（同形反復）', 'Threefold Repetition');
    descEl.textContent = CL('同一局面が3回出現したため引き分けです', 'Draw — same position repeated 3 times');
    updateStatusBanner(CL('終局：引き分け', 'Game Over: Draw'), 'amber');
  } else if (game.insufficient_material()) {
    endReason = 'insufficient_material';
    titleEl.textContent = CL('戦力不足', 'Insufficient Material');
    descEl.textContent = CL('チェックメイト不可能な駒組みのため引き分けです', 'Draw — checkmate is impossible');
    updateStatusBanner(CL('終局：引き分け', 'Game Over: Draw'), 'amber');
  } else {
    endReason = 'fifty_move_rule';
    titleEl.textContent = CL('引き分け', 'Draw');
    descEl.textContent = CL('50手ルール等により引き分けとなりました', 'Draw by 50-move rule');
    updateStatusBanner(CL('終局：引き分け', 'Game Over: Draw'), 'amber');
  }

  const totalMoves = game.history().length;
  GaTracker.track('game_over', {
    game_mode: getNormalizedGameMode(),
    ai_depth: getCurrentAiDepth(),
    result: result,
    end_reason: endReason,
    total_moves: totalMoves
  });
  if (window.ScoreAPI && endReason === 'checkmate' && totalMoves >= 2) {
    window.ScoreAPI.recordAndNotify({
      gameId: 'chess',
      score: totalMoves,
      order: 'asc',
      meta: {
        mode: getNormalizedGameMode(),
        result: result,
        level: getCurrentAiDepth()
      }
    });
  }

  modal.classList.remove('hidden');
}

/**
 * 待った（Undo）
 */
function undoMove() {
  if (isAiThinking || game.history().length === 0) return;

  if (aiLoopTimer) {
    clearTimeout(aiLoopTimer);
    aiLoopTimer = null;
  }

  document.getElementById('gameover-modal').classList.add('hidden');
  const mode = document.getElementById('game-mode').value;

  if (mode === 'pvp' || mode === 'ai-vs-ai') {
    game.undo();
  } else {
    // AI対戦時は自分の手番まで戻す（最大2手戻す）
    game.undo();
    const isAiTurn = (mode === 'human-white' && game.turn() === 'b') ||
                     (mode === 'human-black' && game.turn() === 'w');
    if (isAiTurn && game.history().length > 0) {
      game.undo();
    }
  }

  rebuildPositionHistory();
  selectedSquare = null;
  legalMovesForSelected = [];
  currentHintMove = null;
  renderBoard();
  updateUI();
  triggerPostMoveActions();
}

/**
 * 盤面反転（Flip Board）
 */
function flipBoard() {
  isBoardFlipped = !isBoardFlipped;
  renderBoard();
  updatePlayerPanels();
}

/**
 * 最初からやり直す（Reset）
 */
function resetGame() {
  if (aiLoopTimer) {
    clearTimeout(aiLoopTimer);
    aiLoopTimer = null;
  }
  isAiThinking = false;
  game.reset();
  rebuildPositionHistory();
  selectedSquare = null;
  legalMovesForSelected = [];
  currentHintMove = null;
  pendingPromotion = null;

  document.getElementById('gameover-modal').classList.add('hidden');
  document.getElementById('promotion-modal').classList.add('hidden');

  const mode = document.getElementById('game-mode').value;
  isBoardFlipped = (mode === 'human-black');

  GaTracker.track('game_start', {
    game_mode: getNormalizedGameMode(),
    ai_depth: getCurrentAiDepth()
  });

  renderBoard();
  updateUI();
  triggerPostMoveActions();
}

/**
 * 設定変更時のハンドラ
 */
function onSettingsChange() {
  const mode = document.getElementById('game-mode').value;
  if (mode === 'human-black' && !isBoardFlipped) {
    isBoardFlipped = true;
  } else if (mode === 'human-white' && isBoardFlipped) {
    isBoardFlipped = false;
  }

  GaTracker.track('mode_change', {
    game_mode: getNormalizedGameMode(),
    ai_depth: getCurrentAiDepth()
  });

  renderBoard();
  updateUI();
  triggerPostMoveActions();
}

// 操作ボタン（インライン onclick を廃止し、二重発火ガード付きで一度だけ登録）
const bindChessAction =
  window.PAudioUI && typeof window.PAudioUI.bindAction === 'function'
    ? window.PAudioUI.bindAction
    : (el, fn) => el && el.addEventListener('click', fn);
bindChessAction(document.getElementById('play-again-btn'), () => resetGame());
bindChessAction(document.getElementById('reset-btn'), () => resetGame());
bindChessAction(document.getElementById('undo-btn'), () => undoMove(), { cooldownMs: 200 });
bindChessAction(document.getElementById('flip-btn'), () => flipBoard(), { cooldownMs: 200 });
bindChessAction(document.getElementById('hint-btn'), () => calculateAndShowHint(true));
document.getElementById('game-mode').addEventListener('change', onSettingsChange);
document.getElementById('ai-depth').addEventListener('change', onSettingsChange);
if (window.PAudioUI && typeof window.PAudioUI.bindPortalBackLinks === 'function') {
  window.PAudioUI.bindPortalBackLinks('chess');
}

// 自動ヒントトグル変更時のイベント
document.getElementById('auto-hint-toggle').addEventListener('change', (e) => {
  if (e.target.checked) {
    calculateAndShowHint(true, 'auto_on');
  } else {
    currentHintMove = null;
    document.getElementById('best-move-display').textContent = CL('非表示 (ボタンを押して解析)', 'Hidden (Click button to analyze)');
    document.getElementById('best-move-reason').textContent = CL('自動ヒントがオフになっています', 'Auto Hints is turned off');
    renderBoard();
  }
});

// グローバル言語切替トグル配置＆変更時再描画（初回は initChessApp で1回だけ初期化）
I18N.mountToggle('#chessHeaderRight', { compact: true });
I18N.onChange(() => {
  I18N.applyDom(CHESS_DICT);
  if (!chessInitialized) return;
  updateUI();
  updateEvalBarOnly();
  if (!game.game_over() && !isAiThinking) {
    const autoHint = document.getElementById('auto-hint-toggle').checked;
    if (autoHint) calculateAndShowHint(false);
    else {
      document.getElementById('best-move-display').textContent = CL('非表示 (ボタンを押して解析)', 'Hidden (Click button to analyze)');
      document.getElementById('best-move-reason').textContent = CL('自動ヒントがオフになっています', 'Auto Hints is turned off');
    }
  }
}, false);

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initChessApp);
} else {
  initChessApp();
}
})();
