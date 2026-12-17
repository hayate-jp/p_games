# 新規ゲーム開発テンプレート ＆ 共通実装ガイド

`p_games` リポジトリに新しいブラウザゲームを追加する際の、共通仕様・必須実装・統合手順のテンプレートです。  
ひな形ファイル一式は [templates/game/](../templates/game/) に配置しています。

---

## 1. ディレクトリ構成とファイル分離

新規ゲームは `front/<game_id>/` 配下に作成し、HTML / CSS / JS を必ず3ファイルへ分離します。

```text
front/<game_id>/
├── index.html   # マークアップと共通スクリプト読込（CSS/JS直書き禁止）
├── style.css    # レスポンシブ対応スタイル（PC・スマホ縦画面両対応）
└── game.js      # ゲームロジック（'use strict' + IIFE でスコープ隔離）
```

### 命名規則
- `<game_id>` は小文字英数字・ハイフン・アンダースコア（例: `uno`, `mnkr`, `planet-merge`）。
- ディレクトリ名と [front/score-api.js](../front/score-api.js) の `GAME_META` キー（または `GAME_ALIAS`）を一致させると、ゲームページ上に共有ランキングボタンが自動で配置されます。

---

## 2. 共通スクリプトの読み込み順

`front/<game_id>/index.html` では、`game.js` より前に以下の5つの共通モジュールを読み込みます。

```html
<script src="../common/storage.js" defer></script>
<script src="../common/audio-ui.js" defer></script>
<script src="../ga-tracker.js" defer></script>
<script src="../score-api.js" defer></script>
<script src="../i18n.js" defer></script>
<script src="./game.js" defer></script>
```

| モジュール | グローバル名 | 役割 |
| --- | --- | --- |
| `../common/storage.js` | `PStorage` | `v1:<gameId>:<key>` 名前空間ストレージ、例外ガード・メモリフォールバック |
| `../common/audio-ui.js` | `PAudioUI` | Web Audio API 効果音、初回操作アンロック、ミュート永続化、連打・二重発火防止、ポータル戻り計測 |
| `../ga-tracker.js` | `GaTracker` | GA4 非同期ロード・イベント計測・`file://` / 広告ブロッカー時の Dry-Run フォールバック |
| `../score-api.js` | `ScoreAPI` | Cloudflare Workers + D1 共有ランキング送信・認証連携・ローカルランキング自動フォールバック |
| `../i18n.js` | `I18N` | 日英自動判定（URL → 手動 → タイムゾーン/言語 → GeoIP）＆トグルUI・DOM一括適用 |

---

## 3. ポータル・バックエンド統合（5か所必須更新）

ゲーム本体の実装とあわせて、以下の5ファイルを必ず更新します。

1. **[front/games-catalog.js](../front/games-catalog.js)**
   - `ITEMS` に新規タイトルを追加（`id`, `trackGame`, `href`, `status: 'live'`, `kind: 'game'`, `categoryId`, `subcategoryId`, `icon`, `accent`, `ctaClass`, `aiAssist`, `tempo`, `isNew`, `ja`, `en`）。
2. **[front/style.css](../front/style.css)**
   - ポータル上のクイック起動CTAボタン用スタイル `.cta-btn.<ctaClass>` を追加。
3. **[front/index.html](../front/index.html)**
   - `<noscript>` 内のフォールバックリンク一覧に `<li><a href="./<game_id>/index.html">...</a></li>` を追加。
4. **[front/score-api.js](../front/score-api.js)**
   - `GAME_META` に `order`（`'desc'` or `'asc'`）・`unitJa` / `unitEn`・`labelJa` / `labelEn`（タイム形式なら `format: 'time'`）を登録。
   - ディレクトリ名と正規化IDが異なる場合は `GAME_ALIAS` にも追加。
5. **[backend/src/index.js](../backend/src/index.js)**
   - `GAME_RULES` に `{ defaultOrder, min, max }` を登録（未登録だと Workers API 側でバリデーションエラーになりスコア保存できない）。
   - ※バックエンドを変更した場合は Workers のデプロイも実施する。

---

## 4. 各共通モジュールの実装ルール

### 4-1. ストレージ（`PStorage`）
- `localStorage` を直接叩かず、`PStorage.namespace(GAME_ID)` を使う。
- 難易度・モード・AIガイドON/OFF・ベストスコア等を保存する。

```js
const store = window.PStorage ? window.PStorage.namespace(GAME_ID) : null;
const savedDiff = store ? store.getEnum('difficulty', ['easy', 'normal', 'hard'], 'normal') : 'normal';
if (store) {
  store.updateBestHigh('best_score', finalScore); // タイム系は updateBestLow
}
```

### 4-2. サウンド ＆ 操作ガード（`PAudioUI`）
- 外部音声ファイルに依存せず、Web Audio API で効果音を生成する。
- `PAudioUI.createSoundManager({ gameId: GAME_ID })` を使い、ミュートトグルを `bindToggleButton` で接続する。
- 主要ボタンは `PAudioUI.bindAction(el, handler, { cooldownMs: 260 })` でタッチ/クリック二重発火と連打を防止する。
- 初期化時に `PAudioUI.bindPortalBackLinks(TRACK_GAME_NAME)` を呼び、`<a href="../index.html">` に戻り計測を付与する。

```js
const sound = window.PAudioUI
  ? window.PAudioUI.createSoundManager({ gameId: GAME_ID })
  : null;

if (sound) {
  sound.bindToggleButton('#sound-toggle-btn');
}
if (window.PAudioUI) {
  window.PAudioUI.bindPortalBackLinks(TRACK_GAME_NAME);
}
```

### 4-3. GA4 イベント計測（`GaTracker`）
- 起動時に `GaTracker.init({ gameName: TRACK_GAME_NAME })` を呼ぶ。
- 最低限、以下のイベントを送信する：
  - `game_start`（`difficulty`, `mode`, `trigger` 等）
  - `game_over`（`score`, `result`, `difficulty`, `turns` 等）
  - 任意：`rules_opened`, `ai_hint_toggle`, `difficulty_change` 等

```js
if (window.GaTracker && typeof window.GaTracker.init === 'function') {
  window.GaTracker.init({ gameName: TRACK_GAME_NAME });
}
function track(eventName, params) {
  if (window.GaTracker && typeof window.GaTracker.track === 'function') {
    window.GaTracker.track(eventName, params);
  }
}
```

### 4-4. 共有ランキング・スコア送信（`ScoreAPI`）
- ゲーム終了／クリア時に `ScoreAPI.recordAndNotify(...)` を呼ぶ（ログイン中のユーザー紐づけ・ローカルフォールバック・トースト通知まで一括処理される）。
- スコア送信に失敗しても例外でゲーム画面を壊さないよう防御的に呼ぶ。

```js
if (window.ScoreAPI && typeof window.ScoreAPI.recordAndNotify === 'function') {
  window.ScoreAPI.recordAndNotify({
    gameId: GAME_ID,
    score: finalScore,
    order: 'desc', // 最短タイム・最少手数系は 'asc'
    meta: {
      difficulty: state.difficulty,
      result: didWin ? 'win' : 'lose'
    }
  });
}
```

### 4-5. 多言語対応（`I18N`）
- ヘッダーのトグル配置コンテナへ `I18N.mountToggle('#lang-toggle-slot', { compact: true })` で言語切替UIを設置する。
- 静的文言は `data-i18n` / `data-i18n-aria` / `data-i18n-title` と `I18N.applyDom(DICT)` で一括反映する。
- 動的文言（ステータス、結果モーダル、AI解説など）は `I18N.onChange(renderAll, true)` で切替時に即時再描画する。

---

## 5. UI/UX・品質要件

- **ポータル戻り導線**：ヘッダー左上に `<a href="../index.html">` を必ず配置する。
- **レスポンシブ設計**：PCワイド画面・スマホ縦画面（360px幅前後）の両方で盤面や操作ボタンが見切れないようにする。
- **入力のマルチデバイス対応**：マウス・タッチ（タップ/スワイプ/ドラッグ）・必要に応じてキーボード操作に対応する。
- **入力ロック**：CPU思考中やアニメーション再生中の誤操作をロックする。
- **基本ゲームサイクルUI**：
  - 新規ゲーム / リトライボタン
  - 難易度・モード選択
  - 簡易ルール説明パネル（開閉トグル）
  - 戦績を表示する結果モーダル
- **アクセシビリティ**：`aria-label`、`aria-pressed`、`aria-expanded`、`aria-live`、`role="dialog"` を適切に付与する。
- **セキュリティ**：ユーザー入力や外部データの描画には `innerHTML` を使わず `textContent` を使用する。
- **スタンドアロン動作**：`file://` 直開き・オフライン・API未設定・広告ブロッカー環境でもエラーを出さずに最後までプレイできること。
- **（該当ジャンル向け）AIサポート ＆ 手触り演出**：
  - ボード／カード／論理パズル系では「おすすめの一手ハイライト＋理由解説」の ON/OFF 切替を検討する。
  - 操作フィードバックとなる効果音・アニメーション・状態インジケータを備える。

---

## 6. 実装完了前チェックリスト

- [ ] `front/<game_id>/index.html` / `style.css` / `game.js` の3ファイルに分離されている
- [ ] 5つの共通スクリプト（`storage.js`, `audio-ui.js`, `ga-tracker.js`, `score-api.js`, `i18n.js`）を読み込んでいる
- [ ] ポータル戻りリンク（`../index.html`）と `PAudioUI.bindPortalBackLinks` がある
- [ ] 日英切替でタイトル・静的UI・動的テキスト・結果モーダルすべてが切り替わる
- [ ] 効果音の ON/OFF 切替が動作し、リロード後も設定が保持される
- [ ] `game_start` / `game_over` の GA4 イベントが送信される（Dry-Run含む）
- [ ] ゲーム終了時に `ScoreAPI.recordAndNotify` が呼ばれ、ランキングボタンが表示される
- [ ] 5か所の統合更新（`games-catalog.js`, `front/style.css`, `front/index.html`, `front/score-api.js`, `backend/src/index.js`）が完了している
- [ ] PC画面・スマホ縦画面の両方でレイアウト崩れ・見切れがない
- [ ] コンソールエラーが出ず、オフライン / `file://` でも最後まで遊べる
