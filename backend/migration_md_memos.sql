-- 既存の p_games_scores D1 データベースへ Markdown Webメモ用テーブルを追加するマイグレーション
-- ローカル適用: npx wrangler d1 execute p_games_scores --local --file=./migration_md_memos.sql
-- 本番適用:     npx wrangler d1 execute p_games_scores --remote --file=./migration_md_memos.sql

CREATE TABLE IF NOT EXISTS md_memos (
  user_id INTEGER PRIMARY KEY,
  content TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
