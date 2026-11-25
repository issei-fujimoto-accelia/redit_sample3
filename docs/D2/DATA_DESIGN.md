# Data Design

D1 に保存するデータの構造、制約、ライフサイクルを定める。保存先は D1 だけである（ARCHITECTURE.md 5節）。

## 1. エンティティと関係

```mermaid
erDiagram
  communities ||--o{ memberships : "参加"
  communities ||--o{ posts : "投稿"
  posts ||--o{ comments : "コメント"
  comments ||--o{ comments : "返信"
  posts ||--o{ votes : "投票"
  posts ||--o{ post_reads : "既読"
  comments ||--o{ votes : "投票"
```

| テーブル | 用語 | 内容 | 関係する要件 |
|---|---|---|---|
| `communities` | コミュニティ | 名前と説明 | FR-C-1, FR-C-7 |
| `memberships` | 参加 | 利用者とコミュニティの組 | FR-C-2, FR-C-4, FR-C-5, FR-H-1 |
| `posts` | 投稿 | タイトル、本文、スコア、モデレーションの状態 | FR-P-1, FR-M-1 |
| `comments` | コメント、返信、AI コメント | 本文、返信先、AI コメントのモデルとログ ID | FR-K-1, FR-K-2, FR-A-5 |
| `votes` | 投票 | 投稿かコメントへの、利用者ごとの1票 | FR-V-1, FR-V-2 |
| `post_reads` | 既読 | 利用者が投稿を最後に開いた日時 | FR-R-1, FR-R-3, FR-R-7 |

- 利用者のテーブルは持たない。利用者の ID は Access のメールアドレスとする（ADR-3）。
- 要約とタイトル提案の結果は保存しない（ARCHITECTURE.md 4.2節、4.3節）。

## 2. スキーマ

日時は UNIX 時刻（ミリ秒）の整数で持つ。ID は `crypto.randomUUID()` の文字列とする。

### `communities`

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY | ― |
| `name` | TEXT | NOT NULL、UNIQUE COLLATE NOCASE | 名前。大文字と小文字を区別せず重複を禁じる（FR-C-7） |
| `description` | TEXT | NOT NULL DEFAULT '' | 説明 |
| `author_id` | TEXT | NOT NULL | 作成者 |
| `created_at` | INTEGER | NOT NULL | ― |

### `memberships`

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| `community_id` | TEXT | NOT NULL、`communities.id` を参照 | ― |
| `user_id` | TEXT | NOT NULL | 利用者 |
| `created_at` | INTEGER | NOT NULL | ― |

主キーは (`community_id`, `user_id`) とする。退会では行を削除する。

### `posts`

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY | ― |
| `community_id` | TEXT | NOT NULL、`communities.id` を参照 | ― |
| `author_id` | TEXT | NOT NULL | 作成者 |
| `title` | TEXT | NOT NULL | タイトル |
| `body` | TEXT | NOT NULL DEFAULT '' | 本文 |
| `score` | INTEGER | NOT NULL DEFAULT 0 | スコア。投票のたびに更新する |
| `comment_count` | INTEGER | NOT NULL DEFAULT 0 | 表示するコメントの数。要約の条件とキャッシュのキーに使う |
| `moderation_status` | TEXT | NOT NULL、`pending` / `passed` / `hidden` | 4節 |
| `moderation_log_id` | TEXT | NULL | 判定のログ ID |
| `deleted_at` | INTEGER | NULL | 削除した日時 |
| `created_at` | INTEGER | NOT NULL | ― |

### `comments`

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY | ― |
| `post_id` | TEXT | NOT NULL、`posts.id` を参照 | ― |
| `parent_id` | TEXT | NULL、`comments.id` を参照 | 返信先。NULL は投稿へのコメント |
| `depth` | INTEGER | NOT NULL、1以上 | 深さ。投稿へのコメントは1、返信は返信先の深さ＋1。上限はない（FR-K-6） |
| `author_id` | TEXT | NULL | 作成者。AI コメントは NULL |
| `body` | TEXT | NOT NULL | 本文 |
| `is_ai` | INTEGER | NOT NULL DEFAULT 0 | AI コメントなら 1 |
| `ai_model` | TEXT | NULL | AI コメントを生成したモデル（FR-A-5） |
| `ai_log_id` | TEXT | NULL | AI コメントの生成のログ ID（ADR-9） |
| `score` | INTEGER | NOT NULL DEFAULT 0 | スコア |
| `moderation_status` | TEXT | NOT NULL、`pending` / `passed` / `hidden` | 4節。AI コメントは `passed` |
| `moderation_log_id` | TEXT | NULL | 判定のログ ID |
| `deleted_at` | INTEGER | NULL | 削除した日時 |
| `created_at` | INTEGER | NOT NULL | ― |

- 返信先は同じ投稿のコメントに限る。api の Worker が確かめる。深さの上限は設けない（FR-K-6）。

### `votes`

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| `target_type` | TEXT | NOT NULL、`post` / `comment` | 投票の対象の種類 |
| `target_id` | TEXT | NOT NULL | 投稿かコメントの ID |
| `user_id` | TEXT | NOT NULL | 利用者 |
| `value` | INTEGER | NOT NULL、`1` / `-1` | 上向きは 1、下向きは -1 |
| `updated_at` | INTEGER | NOT NULL | ― |

主キーは (`target_type`, `target_id`, `user_id`) とし、1人1票を保証する（FR-V-2）。

### `post_reads`

| 列 | 型 | 制約 | 内容 |
|---|---|---|---|
| `user_id` | TEXT | NOT NULL | 利用者 |
| `post_id` | TEXT | NOT NULL、`posts.id` を参照 | ― |
| `last_read_at` | INTEGER | NOT NULL | 最後に開いた日時 |

- 主キーは (`user_id`, `post_id`) とする。行がなければ未読である。
- 投稿を開いたとき、`last_read_at` を現在の日時にする（FR-R-1）。
- 投稿を作成したとき、作成者の `post_reads` に行を入れる（FR-R-7）。
- コメントの作成では `last_read_at` を変えない。自分のコメントは、新着の条件で除く（FR-R-7）。

### 未読と新着コメントの求め方

| 値 | 求め方 | 要件 |
|---|---|---|
| 未読の投稿 | 利用者の `post_reads` の行がない投稿 | FR-R-2 |
| 新着コメント | 既読の投稿の、表示するコメントのうち、`last_read_at` より後で自分以外が作成したもの | FR-R-3, FR-R-4, FR-R-7 |
| コミュニティの未読数 | そのコミュニティの、表示する投稿のうち未読のものの数 | FR-R-5 |

「表示するコメント」は `comment_count` と同じ範囲（削除済みと非表示を除き、AI コメントを含む）とする（4.3節）。

### コミュニティの数値

| 値 | 求め方 | 要件 |
|---|---|---|
| 参加者数 | `memberships` の行の数 | FR-C-8 |
| 今日の投稿数 | 日本時間の当日0時以降に作成した、表示する投稿の数 | FR-C-9 |

どちらも取得のたびに集計する。列として持たない。

### インデックス

| インデックス | 用途 |
|---|---|
| `posts (community_id, created_at DESC)` | コミュニティの新着順（FR-C-6） |
| `posts (community_id, score DESC, created_at DESC)` | コミュニティの人気順（FR-C-6, FR-H-3） |
| `memberships (user_id)` | ホームの対象のコミュニティ（FR-H-1） |
| `memberships (community_id)` | 参加者数（FR-C-8, FR-C-10） |
| `comments (post_id, created_at)` | 投稿のコメントの表示（FR-P-3）、新着コメントの数（FR-R-4） |
| `post_reads (user_id)` | 未読の判定（FR-R-2, FR-R-5） |

## 3. 検証

api の Worker が、保存の前に次を検証する。文字数は前後の空白を除き、Unicode の文字（コードポイント）で数える（NFR-14）。

| 項目 | 下限 | 上限 |
|---|---|---|
| コミュニティの名前 | 1字 | 30字 |
| コミュニティの説明 | 0字 | 200字 |
| タイトル | 1字 | 300字 |
| 投稿の本文 | 0字 | 5,000字 |
| コメントの本文 | 1字 | 2,000字 |

- SPA も同じ上限を表示し、超えたら送信できないようにする。上限の値は `packages/shared` に置き、web と api で共有する。
- 違反したときの応答は `API_SPEC.md` で定める。

## 4. 状態とライフサイクル

### 4.1 モデレーションの状態

| 値 | 用語 | 表示 | 入る条件 |
|---|---|---|---|
| `pending` | 未判定 | 表示し、未判定の印を付ける | 非同期方式で保存した直後（FR-M-6）。判定に失敗したとき（FR-M-8） |
| `passed` | 判定済み | 表示する | 適切と判定したとき |
| `hidden` | 非表示 | 表示しない。コメントに表示する返信があるときは、削除済みと同じく本文を伏せて返信を残す | 非同期方式で不適切と判定したとき（FR-M-7） |

- 同期方式で不適切と判定したものは保存しない（FR-M-4）。
- `pending` のまま残ったものを、後から判定し直す仕組みは持たない（ADR-6）。

### 4.2 削除

| 対象 | 扱い | 要件 |
|---|---|---|
| 投稿 | `deleted_at` を入れる。投稿とそのコメントを表示しない | FR-P-4, FR-P-5 |
| 返信のないコメント | `deleted_at` を入れる。表示しない | FR-K-4 |
| 返信のあるコメント | `deleted_at` を入れる。本文を伏せて返信を残す | FR-K-5 |
| コミュニティ | 削除しない | ― |

- 行は物理的に削除しない。投票は対象が削除されても残す。

### 4.3 数値の更新

- 投票の保存と、対象の `score` の更新は、D1 の `batch` で1回にまとめる。
- コメントの保存と削除と非表示のとき、`posts.comment_count` を同じ `batch` で更新する。
- `comment_count` は、表示するコメント（削除済みと非表示を除き、AI コメントを含む）の数とする。

## 5. 利用者の情報

- `author_id` と `user_id` にはメールアドレスを入れる。
- API の応答にはメールアドレスを含めず、表示名（`@` より前）と「自分か」の真偽だけを返す。
- AI Gateway のメタデータには、メールアドレスを入れない（ARCHITECTURE.md 10節）。

## 6. 移行と初期データ

- スキーマは `apps/api/migrations/` の SQL で管理する。最初のファイルは `0001_init.sql` とする。
- 環境ごとに `wrangler d1 migrations apply <DB 名> --env <env>` で適用する（ARCHITECTURE.md 11.5節）。
- 開発の環境だけ、`apps/api/seed/dev.sql` でコミュニティを3つ入れる。本番には入れない。
- 本番と開発のデータは互いに移さない。
