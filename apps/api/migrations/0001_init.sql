-- DATA_DESIGN.md 2節のスキーマ。日時は UNIX 時刻（ミリ秒）、ID は crypto.randomUUID() の文字列。
-- 文字数の上限（NFR-14）は api の Worker が保存の前に検証する（DATA_DESIGN.md 3節）。

CREATE TABLE communities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  description TEXT NOT NULL DEFAULT '',
  author_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE memberships (
  community_id TEXT NOT NULL REFERENCES communities (id),
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (community_id, user_id)
);

CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  community_id TEXT NOT NULL REFERENCES communities (id),
  author_id TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  score INTEGER NOT NULL DEFAULT 0,
  comment_count INTEGER NOT NULL DEFAULT 0,
  moderation_status TEXT NOT NULL CHECK (moderation_status IN ('pending', 'passed', 'hidden')),
  moderation_log_id TEXT,
  deleted_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES posts (id),
  parent_id TEXT REFERENCES comments (id),
  depth INTEGER NOT NULL CHECK (depth >= 1),
  author_id TEXT,
  body TEXT NOT NULL,
  is_ai INTEGER NOT NULL DEFAULT 0,
  ai_model TEXT,
  ai_log_id TEXT,
  score INTEGER NOT NULL DEFAULT 0,
  moderation_status TEXT NOT NULL CHECK (moderation_status IN ('pending', 'passed', 'hidden')),
  moderation_log_id TEXT,
  deleted_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE votes (
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment')),
  target_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  value INTEGER NOT NULL CHECK (value IN (1, -1)),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (target_type, target_id, user_id)
);

CREATE TABLE post_reads (
  user_id TEXT NOT NULL,
  post_id TEXT NOT NULL REFERENCES posts (id),
  last_read_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, post_id)
);

CREATE INDEX posts_community_new ON posts (community_id, created_at DESC);
CREATE INDEX posts_community_top ON posts (community_id, score DESC, created_at DESC);
CREATE INDEX memberships_user ON memberships (user_id);
CREATE INDEX memberships_community ON memberships (community_id);
CREATE INDEX comments_post ON comments (post_id, created_at);
CREATE INDEX post_reads_user ON post_reads (user_id);
