-- Browser Game Collection 共有ハイスコア＆ランキング D1 (SQLite) スキーマ
-- ローカル適用: npx wrangler d1 execute p_games_scores --local --file=./schema.sql
-- 本番適用:     npx wrangler d1 execute p_games_scores --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  score REAL NOT NULL,
  sort_order TEXT NOT NULL DEFAULT 'desc',
  meta_json TEXT NOT NULL DEFAULT '{}',
  client_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 降順ランキング（高スコアほど上位）の高速取得用インデックス
CREATE INDEX IF NOT EXISTS idx_scores_game_desc
  ON scores (game_id, score DESC, created_at ASC);

-- 昇順ランキング（短時間・少手数ほど上位）の高速取得用インデックス
CREATE INDEX IF NOT EXISTS idx_scores_game_asc
  ON scores (game_id, score ASC, created_at ASC);

-- 同一送信元＋ゲーム別の短時間連打チェック用インデックス
CREATE INDEX IF NOT EXISTS idx_scores_rate_limit
  ON scores (client_hash, game_id, created_at DESC);
