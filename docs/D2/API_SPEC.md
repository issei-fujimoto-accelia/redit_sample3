# API Spec

api の Worker が提供する API を定める。SPA は web の Worker を通して呼ぶ（ADR-1）。データの制約は `DATA_DESIGN.md` に従う。

## 1. 共通

| 項目 | 内容 |
|---|---|
| ベースパス | `/api`。web の Worker が `/api/*` をそのまま api の Worker に渡す |
| 形式 | JSON（UTF-8）。日時は ISO 8601 の文字列 |
| 型の共有 | api の Worker の `AppType` を Hono RPC（`hc`）で SPA に渡す（ADR-2） |
| 入力の検証 | Hono のバリデーターと zod で検証する。上限は `packages/shared` の値を使う |
| 版 | パスに版を入れない。変更は後方互換にする（ADR-1） |

### 1.1 認証と認可

| 段階 | 担当 | 内容 |
|---|---|---|
| 認証 | web の Worker | Access の JWT を検証し、失敗したら 403 を返す（ADR-3） |
| 利用者の受け渡し | web の Worker | `X-Board-User` にメールアドレスを入れて api に渡す。SPA から来た同名のヘッダーは捨てる |
| 利用者の確認 | api の Worker | `X-Board-User` がなければ 401 を返す |
| 認可 | api の Worker | 削除は作成者だけに許す。違えば 403 を返す（FR-P-4, FR-K-4） |

### 1.2 エラー

```json
{ "error": { "code": "validation_error", "message": "タイトルは300字以内です", "details": [{ "field": "title" }] } }
```

| HTTP | `code` | 条件 |
|---|---|---|
| 400 | `validation_error` | 入力が `DATA_DESIGN.md` 3節の制約に反する |
| 400 | `invalid_parent` | 返信先が、同じ投稿の表示するコメントでない |
| 401 | `unauthenticated` | `X-Board-User` がない |
| 403 | `forbidden` | 作成者でない人が削除しようとした。web の Worker で Access の JWT を確かめられなかった |
| 404 | `not_found` | 対象がない。削除済みと非表示も含む |
| 409 | `name_taken` | 同じ名前のコミュニティがある（FR-C-7） |
| 422 | `moderation_rejected` | 同期方式で不適切と判定した（FR-M-4, FR-M-5） |
| 500 | `internal_error` | D1 の失敗など |

- AI の失敗はエラーにしない。各 API の応答で、AI の結果がないことを示す（NFR-12）。

### 1.3 一覧の取得

- 一覧は1ページ20件とし、`page`（1から）で指定する。
- 応答は `{ "items": [...], "hasNext": true }` とする。

## 2. 共通の型

### `Author`

| 項目 | 型 | 内容 |
|---|---|---|
| `name` | string | 表示名（DATA_DESIGN.md 5節） |
| `isMe` | boolean | 自分か |

### `Community`

| 項目 | 型 | 内容 |
|---|---|---|
| `id` | string | ― |
| `name` | string | 名前 |
| `description` | string | 説明 |
| `joined` | boolean | 自分が参加中か |
| `memberCount` | number | 参加者数（FR-C-8） |
| `todayPostCount` | number | 今日の投稿数（FR-C-9） |
| `unreadCount` | number | 未読の投稿の数。参加していなければ 0（FR-R-5） |
| `createdAt` | string | ― |

### `Post`

| 項目 | 型 | 内容 |
|---|---|---|
| `id` | string | ― |
| `community` | `{ id, name }` | 投稿先 |
| `title` | string | タイトル |
| `body` | string | 本文 |
| `author` | `Author` | 作成者 |
| `score` | number | スコア |
| `myVote` | `1` / `-1` / `0` | 自分の投票。0 は未投票 |
| `commentCount` | number | 表示するコメントの数 |
| `unread` | boolean | 未読か（FR-R-2） |
| `newCommentCount` | number | 新着コメントの数。未読の投稿では 0。条件は DATA_DESIGN.md 2節（FR-R-4） |
| `moderation` | `"pending"` / `"passed"` | `pending` なら未判定の印を付ける（FR-M-6, FR-M-8） |
| `createdAt` | string | ― |

### `Comment`

| 項目 | 型 | 内容 |
|---|---|---|
| `id` | string | ― |
| `parentId` | string / null | 返信先 |
| `depth` | number | 深さ（1以上）。SPA は5段目以降を畳む（SCR-3） |
| `body` | string / null | 本文。削除済みで返信があるときは null（FR-K-5） |
| `deleted` | boolean | 削除済みか |
| `author` | `Author` / null | 作成者。AI コメントと削除済みは null |
| `isAi` | boolean | AI コメントか（FR-A-6） |
| `aiModel` | string / null | AI コメントを生成したモデル（FR-A-5） |
| `score` | number | スコア |
| `myVote` | `1` / `-1` / `0` | 自分の投票 |
| `moderation` | `"pending"` / `"passed"` | ― |
| `isNew` | boolean | 新着コメントか（FR-R-3） |
| `createdAt` | string | ― |
| `replies` | `Comment[]` | 返信。深さの上限なく入れ子にする |

## 3. エンドポイント

| メソッドとパス | 内容 | 要件 |
|---|---|---|
| `GET /api/me` | 自分の表示名 | NFR-3 |
| `GET /api/me/communities` | 参加中のコミュニティと未読数 | FR-R-5 |
| `GET /api/communities` | コミュニティの一覧（参加者の多い順） | FR-C-3, FR-C-8, FR-C-9, FR-C-10 |
| `POST /api/communities` | コミュニティの作成と参加 | FR-C-1, FR-C-2, FR-C-7 |
| `GET /api/communities/:id` | コミュニティ | FR-C-3, FR-C-8, FR-C-9 |
| `PUT /api/communities/:id/membership` | 参加 | FR-C-4 |
| `DELETE /api/communities/:id/membership` | 退会 | FR-C-5 |
| `GET /api/communities/:id/posts` | コミュニティの投稿の一覧 | FR-C-6 |
| `GET /api/home/posts` | ホームの投稿の一覧 | FR-H-1, FR-H-2, FR-H-3 |
| `POST /api/communities/:id/posts` | 投稿の作成 | FR-P-1, FR-P-2, FR-M-1 |
| `GET /api/posts/:id` | 投稿とコメント。投稿を既読にする | FR-P-3, FR-R-1, FR-R-3 |
| `DELETE /api/posts/:id` | 投稿の削除 | FR-P-4, FR-P-5 |
| `GET /api/posts/:id/summary` | 要約 | FR-S-1, FR-S-2 |
| `POST /api/posts/:id/comments` | コメントと返信の作成 | FR-K-1, FR-K-2, FR-K-6, FR-M-1, FR-A-1 |
| `GET /api/comments/:id/replies` | コメントの直下の返信 | FR-A-9 |
| `DELETE /api/comments/:id` | コメントの削除 | FR-K-4, FR-K-5 |
| `POST /api/votes` | 投票、取り消し、切り替え | FR-V-1, FR-V-2, FR-V-3, FR-V-4, FR-A-8 |
| `POST /api/title-suggestions` | タイトル提案 | FR-T-1, FR-T-3 |

## 4. 各エンドポイント

### `GET /api/me`

- 応答 200：`{ "name": "taro" }`

### `GET /api/me/communities`

- 応答 200：`{ "items": Community[] }`。参加中のコミュニティを名前の順にすべて返す
- サイドバーの未読数に使う（FR-R-5）

### `GET /api/communities`

- クエリ：`page`
- 応答 200：`{ "items": Community[], "hasNext": boolean }`
- 参加者の多い順に並べ、同数は名前の順にする（FR-C-10）

### `POST /api/communities`

- 入力：`{ "name": string, "description": string }`
- 応答 201：`Community`。`joined` は true（FR-C-2）
- エラー：400 `validation_error`、409 `name_taken`

### `GET /api/communities/:id`

- 応答 200：`Community`
- エラー：404

### `PUT /api/communities/:id/membership`、`DELETE /api/communities/:id/membership`

- 応答 200：`Community`。既に参加中、または既に退会済みでも 200 を返す
- エラー：404

### `GET /api/communities/:id/posts`、`GET /api/home/posts`

- クエリ：`sort`（`new` / `top`、既定は `new`）、`page`
- 応答 200：`{ "items": Post[], "hasNext": boolean }`
- 非表示と削除済みの投稿は含めない。`top` は FR-H-3 の順に並べる
- ホームは参加中のコミュニティの投稿だけを返す。参加中がなければ空の一覧を返す
- ページは位置（20件ずつ）で分ける。続きを読む間に投稿が増減したり人気順のスコアが変わったりすると、重複や読み飛ばしが起きうる。重複は SPA が除く。読み飛ばしはサンプルの制約として受け入れる

### `POST /api/communities/:id/posts`

- 入力：`{ "title": string, "body": string }`
- 応答 201：`Post`
- エラー：400 `validation_error`、404、422 `moderation_rejected`
- 422 の `details` に `{ "category": "<判定の分類>" }` を入れる。SPA は分類を文言に置き換えて表示する（FR-M-5）
- 分類は llama-guard の分類（`S1`〜`S14`）の先頭の1つ。分類が返らなかったときは `details` を省く

### `GET /api/posts/:id`

- 応答 200：`{ "post": Post, "comments": Comment[] }`
- `comments` は投稿へのコメントを古い順に並べ、各コメントの `replies` に返信を古い順に入れる。返信は深さの上限なく入れ子にする（FR-K-6）
- 削除済みと非表示のコメントは、表示する返信があるときだけ、本文を伏せて（`deleted: true`）返信を残す。返信がなければ含めない
- `post.unread`、`post.newCommentCount`、`isNew` は、この取得の前の `last_read_at` で求める。取得の後に投稿を既読にする（FR-R-1, FR-R-3）
- エラー：404

### `DELETE /api/posts/:id`

- 応答 204
- エラー：403、404

### `GET /api/posts/:id/summary`

- 応答 200：`{ "summary": string | null, "commentCount": number }`
- `commentCount` が5未満のときは AI を呼ばず、`summary` を null にする
- AI が失敗したときも `summary` を null にする（FR-S-2）
- SPA は `summary` が null なら要約の欄を出さない
- エラー：404

### `POST /api/posts/:id/comments`

- 入力：`{ "body": string, "parentId": string | null }`
- 応答 201：`{ "comment": Comment, "aiRequested": boolean }`
- `aiRequested` は、本文に「@ai」を含み、AI コメントの作成を始めたとき true にする。SPA は `GET /api/comments/:id/replies` で AI の返信が届くまで「AI が返信を作成中」と表示し、届いたら表示する（FR-A-3, FR-A-9）
- エラー：400 `validation_error`、400 `invalid_parent`、404、422 `moderation_rejected`

### `GET /api/comments/:id/replies`

- 応答 200：`{ "items": Comment[] }`。コメントの直下の、表示する返信を古い順に返す。返信の返信は含めない（`replies` は空）
- 既読の時刻を使わず、動かさない（`isNew` は false）。SPA が AI の返信を待つ間に取り直しても、新着の印を崩さないため
- エラー：404（コメントが見つからない、削除済み、非表示、投稿が表示されない）

### `DELETE /api/comments/:id`

- 応答 204
- エラー：403、404

### `POST /api/votes`

- 入力：`{ "targetType": "post" | "comment", "targetId": string, "value": 1 | -1 }`
- 応答 200：`{ "score": number, "myVote": 1 | -1 | 0 }`

| 現在の投票 | `value` | 結果 | 要件 |
|---|---|---|---|
| なし | 1 か -1 | その向きで投票する | FR-V-1 |
| `value` と同じ向き | 同じ | 取り消す（`myVote` は 0） | FR-V-3 |
| `value` と逆の向き | 逆 | 向きを切り替える | FR-V-4 |

- 対象が AI コメントのとき、api は投票の保存後に評価を記録する（ADR-9）。応答は記録を待たない
- エラー：400 `validation_error`、404

### `POST /api/title-suggestions`

- 入力：`{ "body": string }`
- 応答 200：`{ "title": string | null }`。AI が失敗したときは null（NFR-12）
- 本文が空なら 400 `validation_error` を返す（FR-T-3）

## 5. 呼び出しと AI の関係

| エンドポイント | AI の機能名 | 呼ぶ時点 |
|---|---|---|
| `POST /api/communities/:id/posts` | `moderation` | 同期方式なら応答の前、非同期方式なら応答の後 |
| `POST /api/posts/:id/comments` | `moderation`、`ai_comment` | `moderation` は上と同じ。`ai_comment` は応答の後 |
| `GET /api/posts/:id/summary` | `summary` | 応答の前。コメントが5件以上のとき |
| `POST /api/votes` | ― | AI コメントへの投票なら、応答の後に評価を記録する |
| `POST /api/title-suggestions` | `title` | 応答の前 |

- AI の呼び出しは、1つのリクエストの中で並列にしない（ADR-5）。
