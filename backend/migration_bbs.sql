-- ひとこと掲示板（bbs_posts / bbs_likes）差分マイグレーション
-- ローカル適用: npx wrangler d1 execute p_games_scores --local --file=./migration_bbs.sql
-- 本番適用:     npx wrangler d1 execute p_games_scores --remote --file=./migration_bbs.sql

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

CREATE TABLE IF NOT EXISTS bbs_likes (
  post_id INTEGER NOT NULL,
  client_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (post_id, client_hash),
  FOREIGN KEY (post_id) REFERENCES bbs_posts(id) ON DELETE CASCADE
);
