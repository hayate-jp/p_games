-- 既存の p_games_scores D1 データベースの geo_memos テーブルへ画像データ保存用カラムを追加するマイグレーション
-- ローカル適用: npx wrangler d1 execute p_games_scores --local --file=./migration_geo_memos_images.sql
-- 本番適用:     npx wrangler d1 execute p_games_scores --remote --file=./migration_geo_memos_images.sql

ALTER TABLE geo_memos ADD COLUMN images_json TEXT NOT NULL DEFAULT '[]';
