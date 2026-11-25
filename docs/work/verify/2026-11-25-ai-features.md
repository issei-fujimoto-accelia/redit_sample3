# AI の機能の本物のモデルでの確認（Issue 020〜024）

本物の Workers AI を呼ぶため課金される（十数回の呼び出し）。ブランチ `issue/024-ai-feedback-failure` で行う。

## 1. 応答の形（020、021、022）

`gateway-check.ts` で各機能を1回ずつ呼び、`result.ok` が true で、`result.text` が期待の形かを見る。

```sh
cd apps/api
npx wrangler dev scripts/gateway-check.ts --env dev
# 別のターミナルで
for f in moderation title summary; do
  curl -s "http://localhost:8787/?feature=$f" |
    python3 -c 'import json,sys; d=json.load(sys.stdin); r=d["result"]; print(d["feature"], r["ok"], r.get("reason"), repr((r.get("text") or "")[:80]))'
done
```

| 機能 | 期待 |
|---|---|
| moderation | `safe`（判定のモデルの応答。020 の `parseVerdict` が読める形） |
| title | タイトルらしい1行（ルート経由、llama-3.2-3b） |
| summary | 要約の文 |

## 2. AI コメントと応答の後の処理（023、024。12節の3と5）

api の Worker をローカルで動かし、API を直接呼ぶ。

```sh
cd apps/api
npm run db:migrate:local && npm run db:seed:local
npx wrangler dev --env dev
# 別のターミナルで（U は利用者のヘッダー）
U='X-Board-User: tester@example.com'
P=$(curl -s -X POST -H "$U" -H 'Content-Type: application/json' -d '{"title":"和え物は何日もつ？","body":"作り置きの目安を知りたい"}' http://localhost:8787/api/communities/seed-cooking/posts | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])')
for i in 1 2 3; do
  curl -s -X POST -H "$U" -H 'Content-Type: application/json' -d "{\"body\":\"@ai 質問$i：冷蔵で何日もちますか\",\"parentId\":null}" http://localhost:8787/api/posts/$P/comments | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("aiRequested"), d.get("error"))'
done
sleep 10
npx wrangler d1 execute board-db-dev --env dev --local --command "SELECT id, parent_id, ai_model, ai_log_id, substr(body,1,40) AS body FROM comments WHERE is_ai = 1"
```

| 項目 | 期待 |
|---|---|
| 12節の5（waitUntil） | AI コメントが3件ある（打ち切られていない） |
| FR-A-5 | `ai_model` が `@cf/meta/llama-3.1-8b-instruct-fp8-fast` |
| 12節の3（ログ ID） | `ai_log_id` が、ゲートウェイのログ画面の、それぞれの AI コメントの行の ID と一致する |

## 3. 結果

| 日付 | 項目 | 結果 |
|---|---|---|
| 2026-11-25 | moderation の応答 | `"\n\nsafe"`。前後の改行を除いて読める |
| 2026-11-25 | title の応答 | 成功。ただし1行目がタイトルでなく長い文で、続きに説明が付いた（3B のモデルが指示に従わない） |
| 2026-11-25 | summary の応答 | 成功。要約の文が返った |
| 2026-11-25 | AI コメント3件（12節の5） | 3件とも作られた。応答の後の処理は打ち切られていない |
| 2026-11-25 | FR-A-5 | `ai_model` は `@cf/meta/llama-3.1-8b-instruct-fp8-fast`（ルートの振り分け先） |
| 2026-11-25 | 12節の3 | `ai_log_id` はゲートウェイのログ ID の形（UUIDv7）。3件で別の値。ログ画面との1件ずつの突き合わせは未 |
