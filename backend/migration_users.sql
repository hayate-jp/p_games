-- 既存の p_games_scores D1 データベースへユーザー認証・マイスコア用テーブル＆カラムを追加するマイグレーション
-- ローカル適用: npx wrangler d1 execute p_games_scores --local --file=./migration_users.sql
-- 本番適用:     npx wrangler d1 execute p_games_scores --remote --file=./migration_users.sql

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login_id TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_iterations INTEGER NOT NULL DEFAULT 100000,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id
  ON sessions (user_id);

CREATE INDEX IF NOT EXISTS idx_sessions_expires_at
  ON sessions (expires_at);

ALTER TABLE scores ADD COLUMN user_id INTEGER;

CREATE INDEX IF NOT EXISTS idx_scores_user_created
  ON scores (user_id, created_at DESC);
