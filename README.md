# p_games

ブラウザゲームコレクション（フロントエンド静的サイト + Cloudflare Workers / D1 バックエンド）。

## ディレクトリ構成

- `front/` — ポータルおよび各ブラウザゲーム本体・共通モジュール
- `backend/` — 共有ハイスコア・ランキング・ユーザー認証 API（Cloudflare Workers + D1）
- `docs/` — 開発ドキュメント・ガイドライン
- `templates/game/` — 新規ゲーム開発用スターターひな形

## 新規ゲーム開発テンプレート

新しいゲームを作成する際は、以下のドキュメントとひな形を利用してください。

- 共通実装ガイド ＆ チェックリスト: [docs/NEW_GAME_TEMPLATE.md](./docs/NEW_GAME_TEMPLATE.md)
- スターターひな形（3ファイル構成）: [templates/game/](./templates/game/)
