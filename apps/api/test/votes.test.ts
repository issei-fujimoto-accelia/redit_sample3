import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { call, HANAKO, resetDb, TARO, withEnv } from "./api";
import { makeFakeAi } from "./fake-ai";

let postId = "";
let commentId = "";
beforeEach(async () => {
  await resetDb();
  const c = (await (await call("POST", "/api/communities", TARO, { name: "ねこ部" })).json()) as { id: string };
  postId = ((await (await call("POST", `/api/communities/${c.id}/posts`, TARO, { title: "箱" })).json()) as { id: string }).id;
  const res = await call("POST", `/api/posts/${postId}/comments`, TARO, { body: "c", parentId: null });
  commentId = ((await res.json()) as { comment: { id: string } }).comment.id;
});

const vote = async (targetType: string, targetId: string, value: number, user = HANAKO) => {
  const res = await call("POST", "/api/votes", user, { targetType, targetId, value });
  return { res, body: (await res.json()) as { score: number; myVote: number; error?: { code: string } } };
};

describe("投票", () => {
  it("FR-V-1: 利用者は投稿とコメントに、上向きか下向きの投票ができる", async () => {
    expect((await vote("post", postId, 1)).body).toEqual({ score: 1, myVote: 1 });
    expect((await vote("comment", commentId, -1)).body).toEqual({ score: -1, myVote: -1 });
  });

  it("FR-V-2: 利用者は1つの対象に1票だけ投票できる。スコアは利用者ごとの1票の合計", async () => {
    await vote("post", postId, 1, HANAKO);
    await vote("post", postId, 1, TARO);
    const rows = await env.DB.prepare("SELECT COUNT(*) AS n FROM votes WHERE target_id = ? AND user_id = ?")
      .bind(postId, HANAKO)
      .first<{ n: number }>();
    expect(rows?.n).toBe(1);
    const got = (await (await call("GET", `/api/posts/${postId}`, HANAKO)).json()) as { post: { score: number } };
    expect(got.post.score).toBe(2);
  });

  it("FR-V-3, AC-14: 同じ向きを押し直すと投票を取り消し、スコアが元の値に戻る", async () => {
    await vote("post", postId, 1, TARO);
    await vote("post", postId, 1, HANAKO);
    expect((await vote("post", postId, 1, HANAKO)).body).toEqual({ score: 1, myVote: 0 });
    expect((await vote("comment", commentId, -1)).body.score).toBe(-1);
    expect((await vote("comment", commentId, -1)).body).toEqual({ score: 0, myVote: 0 });
  });

  it("FR-V-4: 逆の向きを押すと、投票の向きを切り替える", async () => {
    await vote("post", postId, 1);
    expect((await vote("post", postId, -1)).body).toEqual({ score: -1, myVote: -1 });
    expect((await vote("post", postId, 1)).body).toEqual({ score: 1, myVote: 1 });
  });

  it("FR-V-5: 投稿とコメントのスコアと自分の投票を、一覧と詳細に表示する", async () => {
    await vote("post", postId, -1, HANAKO);
    await vote("comment", commentId, 1, HANAKO);
    const detail = (await (await call("GET", `/api/posts/${postId}`, HANAKO)).json()) as {
      post: { score: number; myVote: number };
      comments: { score: number; myVote: number }[];
    };
    expect(detail.post).toMatchObject({ score: -1, myVote: -1 });
    expect(detail.comments[0]).toMatchObject({ score: 1, myVote: 1 });
    const home = (await (await call("GET", "/api/home/posts", TARO)).json()) as { items: { score: number; myVote: number }[] };
    expect(home.items[0]).toMatchObject({ score: -1, myVote: 0 });
  });

  it("FR-V-1: ない対象、削除済み、非表示への投票は 404 になる", async () => {
    expect((await vote("post", "none", 1)).res.status).toBe(404);
    await call("DELETE", `/api/comments/${commentId}`, TARO);
    expect((await vote("comment", commentId, 1)).res.status).toBe(404);
    await env.DB.prepare("UPDATE posts SET moderation_status = 'hidden' WHERE id = ?").bind(postId).run();
    expect((await vote("post", postId, 1)).res.status).toBe(404);
  });

  it("FR-V-1: 非表示のコメントと、表示されない投稿のコメントへの投票は 404 になる", async () => {
    await env.DB.prepare("UPDATE comments SET moderation_status = 'hidden' WHERE id = ?").bind(commentId).run();
    expect((await vote("comment", commentId, 1)).res.status).toBe(404);
    await env.DB.prepare("UPDATE comments SET moderation_status = 'passed' WHERE id = ?").bind(commentId).run();
    await call("DELETE", `/api/posts/${postId}`, TARO);
    expect((await vote("comment", commentId, 1)).res.status).toBe(404);
  });

  it("FR-V-1: 向きと対象の種類の誤りは 400 validation_error になる", async () => {
    expect((await vote("post", postId, 2)).body.error?.code).toBe("validation_error");
    expect((await vote("user", postId, 1)).body.error?.code).toBe("validation_error");
  });
});

describe("AI コメントへの投票の評価", () => {
  const insertAiComment = (logId: string | null) =>
    env.DB.prepare(
      `INSERT INTO comments (id, post_id, parent_id, depth, author_id, body, is_ai, ai_model, ai_log_id, moderation_status, created_at)
       VALUES ('ai1', ?, ?, 2, NULL, 'AI の返信', 1, 'm', ?, 'passed', ?)`,
    )
      .bind(postId, commentId, logId, Date.now())
      .run();
  const voteWith = (fake: ReturnType<typeof makeFakeAi>, targetId: string, value: number) =>
    call("POST", "/api/votes", HANAKO, { targetType: "comment", targetId, value }, withEnv({ AI: fake.ai }));

  it("FR-A-8: AI コメントに投票したとき、その生成のログに評価を記録する（上向きは 1、下向きは -1）", async () => {
    await insertAiComment("log-ai");
    const fake = makeFakeAi();
    await voteWith(fake, "ai1", 1);
    await voteWith(fake, "ai1", -1);
    expect(fake.patches).toEqual([
      { gatewayId: "board-dev", logId: "log-ai", data: { feedback: 1 } },
      { gatewayId: "board-dev", logId: "log-ai", data: { feedback: -1 } },
    ]);
  });

  it("FR-A-8: 取り消しと、人のコメントへの投票では評価を記録しない", async () => {
    await insertAiComment("log-ai");
    const fake = makeFakeAi();
    await voteWith(fake, "ai1", 1);
    await voteWith(fake, "ai1", 1); // 取り消し
    await voteWith(fake, commentId, 1);
    expect(fake.patches).toHaveLength(1);
  });

  it("FR-A-8: 評価の記録に失敗しても、投票は成り立つ", async () => {
    await insertAiComment("log-ai");
    const fake = makeFakeAi();
    fake.failPatch();
    const res = await voteWith(fake, "ai1", 1);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ score: 1, myVote: 1 });
  });
});
