import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { call, HANAKO, resetDb, TARO } from "./api";

type Post = {
  id: string;
  community: { id: string; name: string };
  title: string;
  body: string;
  author: { name: string; isMe: boolean };
  score: number;
  myVote: number;
  commentCount: number;
  moderation: string;
  createdAt: string;
};

let communityId = "";
beforeEach(async () => {
  await resetDb();
  const res = await call("POST", "/api/communities", TARO, { name: "ねこ部" });
  communityId = ((await res.json()) as { id: string }).id;
});

const createPost = async (user = TARO, title = "箱が好き", body = "なぜでしょう") => {
  const res = await call("POST", `/api/communities/${communityId}/posts`, user, { title, body });
  return { res, post: (await res.json()) as Post };
};

describe("投稿の作成", () => {
  it("FR-P-1: 利用者はコミュニティに、タイトルと本文を持つ投稿を作成できる", async () => {
    const { res, post } = await createPost();
    expect(res.status).toBe(201);
    expect(post).toMatchObject({
      community: { id: communityId, name: "ねこ部" },
      title: "箱が好き",
      body: "なぜでしょう",
      author: { name: "taro", isMe: true },
      score: 0,
      myVote: 0,
      commentCount: 0,
    });
  });

  it("FR-P-1: 本文は省略できる", async () => {
    const res = await call("POST", `/api/communities/${communityId}/posts`, TARO, { title: "題だけ" });
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ body: "" });
  });

  it("FR-P-2: 参加していないコミュニティにも投稿を作成できる", async () => {
    const { res, post } = await createPost(HANAKO);
    expect(res.status).toBe(201);
    expect(post.author).toEqual({ name: "hanako", isMe: true });
  });

  it("FR-P-1: ないコミュニティへの投稿は 404 になる", async () => {
    const res = await call("POST", "/api/communities/none/posts", TARO, { title: "t", body: "" });
    expect(res.status).toBe(404);
  });
});

describe("投稿の表示", () => {
  it("FR-P-3: 利用者は投稿を表示できる。応答にメールアドレスを含めない", async () => {
    const { post } = await createPost();
    const res = await call("GET", `/api/posts/${post.id}`, HANAKO);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { post: Post; comments: unknown[] };
    expect(body.post).toMatchObject({ id: post.id, title: "箱が好き", author: { name: "taro", isMe: false } });
    expect(Array.isArray(body.comments)).toBe(true);
    expect(JSON.stringify(body)).not.toContain("@example.com");
  });

  it("FR-P-3: ない投稿は 404 になる", async () => {
    expect((await call("GET", "/api/posts/none")).status).toBe(404);
  });

  it("FR-P-3: 非表示の投稿は 404 になる", async () => {
    const { post } = await createPost();
    await env.DB.prepare("UPDATE posts SET moderation_status = 'hidden' WHERE id = ?").bind(post.id).run();
    expect((await call("GET", `/api/posts/${post.id}`)).status).toBe(404);
  });
});

describe("投稿の削除", () => {
  it("FR-P-4: 投稿の作成者は投稿を削除できる", async () => {
    const { post } = await createPost(TARO);
    const res = await call("DELETE", `/api/posts/${post.id}`, TARO);
    expect(res.status).toBe(204);
  });

  it("FR-P-4: 作成者でない人の削除は 403 forbidden になる", async () => {
    const { post } = await createPost(TARO);
    const res = await call("DELETE", `/api/posts/${post.id}`, HANAKO);
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ error: { code: "forbidden" } });
  });

  it("FR-P-4: ない投稿と削除済みの投稿の削除は 404 になる", async () => {
    const { post } = await createPost(TARO);
    await call("DELETE", `/api/posts/${post.id}`, TARO);
    expect((await call("DELETE", `/api/posts/${post.id}`, TARO)).status).toBe(404);
    expect((await call("DELETE", "/api/posts/none", TARO)).status).toBe(404);
  });

  it("FR-P-4: 非表示の投稿の削除は 404 になる", async () => {
    const { post } = await createPost(TARO);
    await env.DB.prepare("UPDATE posts SET moderation_status = 'hidden' WHERE id = ?").bind(post.id).run();
    expect((await call("DELETE", `/api/posts/${post.id}`, TARO)).status).toBe(404);
  });

  it("FR-P-5: 削除した投稿は、取得と一覧に出ない", async () => {
    const { post } = await createPost(TARO);
    await call("DELETE", `/api/posts/${post.id}`, TARO);
    expect((await call("GET", `/api/posts/${post.id}`)).status).toBe(404);
    const list = (await (await call("GET", `/api/communities/${communityId}/posts`)).json()) as { items: Post[] };
    expect(list.items).toEqual([]);
    const home = (await (await call("GET", "/api/home/posts")).json()) as { items: Post[] };
    expect(home.items).toEqual([]);
  });

  it("FR-P-5: 削除した投稿は、行を残して deleted_at を入れる（DATA_DESIGN 4.2節）", async () => {
    const { post } = await createPost(TARO);
    await call("DELETE", `/api/posts/${post.id}`, TARO);
    const row = await env.DB.prepare("SELECT deleted_at FROM posts WHERE id = ?").bind(post.id).first<{ deleted_at: number }>();
    expect(row?.deleted_at).toBeTypeOf("number");
  });
});
