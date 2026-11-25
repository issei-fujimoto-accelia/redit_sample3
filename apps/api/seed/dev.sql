-- 開発の環境だけに入れる初期データ（DATA_DESIGN.md 6節）。本番には入れない。
-- 適用：wrangler d1 execute board-db-dev --env dev --file seed/dev.sql（ローカルは --local、開発環境は --remote）
INSERT OR IGNORE INTO communities (id, name, description, author_id, created_at) VALUES
  ('seed-cats', 'ねこ部', '猫との暮らしの小さな発見を持ち寄る場所', 'seed@example.com', 1795536000000),
  ('seed-cooking', '自炊のコツ', '毎日のごはんを少し楽に、少しおいしく', 'seed@example.com', 1795536000000),
  ('seed-movies', '映画の感想', 'ネタバレは「ネタバレあり」と書いてから', 'seed@example.com', 1795536000000);
