-- Browser Game Collection 共有ハイスコア＆ランキング＆ユーザー認証 D1 (SQLite) スキーマ
-- ローカル適用: npx wrangler d1 execute p_games_scores --local --file=./schema.sql
-- 本番適用:     npx wrangler d1 execute p_games_scores --remote --file=./schema.sql
-- 既存DBへの差分適用: npx wrangler d1 execute p_games_scores --remote --file=./migration_users.sql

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

CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game_id TEXT NOT NULL,
  user_id INTEGER,
  player_name TEXT NOT NULL,
  score REAL NOT NULL,
  sort_order TEXT NOT NULL DEFAULT 'desc',
  meta_json TEXT NOT NULL DEFAULT '{}',
  client_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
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

-- ユーザー別マイスコア取得用インデックス
CREATE INDEX IF NOT EXISTS idx_scores_user_created
  ON scores (user_id, created_at DESC);

-- 現在地メモマップ（ユーザー個人専用データ）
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

-- ユーザー別現在地メモの新しい順取得用インデックス
CREATE INDEX IF NOT EXISTS idx_geo_memos_user_recorded
  ON geo_memos (user_id, recorded_at DESC, created_at DESC);

-- Markdown Webメモ（ユーザー個人専用データ）
CREATE TABLE IF NOT EXISTS md_memos (
  user_id INTEGER PRIMARY KEY,
  content TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ひとこと掲示板（感想・要望・バグ報告）
CREATE TABLE IF NOT EXISTS bbs_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  author_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'impression',
  game_id TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  likes_count INTEGER NOT NULL DEFAULT 0,
  admin_reply TEXT NOT NULL DEFAULT '',
  admin_reply_by TEXT NOT NULL DEFAULT '',
  admin_replied_at TEXT,
  client_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_bbs_posts_created
  ON bbs_posts (created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_bbs_posts_category_created
  ON bbs_posts (category, created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_bbs_posts_rate_limit
  ON bbs_posts (client_hash, created_at DESC);

-- 掲示板いいね（同一クライアントからの重複防止＆トグル用）
CREATE TABLE IF NOT EXISTS bbs_likes (
  post_id INTEGER NOT NULL,
  client_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (post_id, client_hash),
  FOREIGN KEY (post_id) REFERENCES bbs_posts(id) ON DELETE CASCADE
);
