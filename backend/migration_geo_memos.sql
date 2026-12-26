-- 既存の p_games_scores D1 データベースへ現在地メモマップ用テーブルを追加するマイグレーション
-- ローカル適用: npx wrangler d1 execute p_games_scores --local --file=./migration_geo_memos.sql
-- 本番適用:     npx wrangler d1 execute p_games_scores --remote --file=./migration_geo_memos.sql

CREATE TABLE IF NOT EXISTS geo_memos (
  user_id INTEGER NOT NULL,
  id TEXT NOT NULL,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  accuracy INTEGER NOT NULL DEFAULT 0,
  memo_text TEXT NOT NULL,
  place_name TEXT NOT NULL DEFAULT '',
  images_json TEXT NOT NULL DEFAULT '[]',
  recorded_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_geo_memos_user_recorded
  ON geo_memos (user_id, recorded_at DESC, created_at DESC);
