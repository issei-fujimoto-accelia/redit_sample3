import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { call, HANAKO, resetDb, TARO } from "./api";

type Post = { id: string; title: string; community: { name: string } };
type Page = { items: Post[]; hasNext: boolean };

const createCommunity = async (name: string, user = TARO) =>
  ((await (await call("POST", "/api/communities", user, { name })).json()) as { id: string }).id;

const createPost = async (communityId: string, title: string, at: number, score = 0) => {
  const res = await call("POST", `/api/communities/${communityId}/posts`, HANAKO, { title });
  const { id } = (await res.json()) as { id: string };
  await env.DB.prepare("UPDATE posts SET created_at = ?, score = ? WHERE id = ?").bind(at, score, id).run();
  return id;
};

const titles = async (path: string, user = TARO) => ((await (await call("GET", path, user)).json()) as Page).items.map((p) => p.title);

let cats = "";
let food = "";
beforeEach(async () => {
  await resetDb();
  cats = await createCommunity("ねこ部");
  food = await createCommunity("自炊", HANAKO);
});

describe("コミュニティの投稿の一覧", () => {
  it("FR-C-6: 新着順（既定）は、作成の新しい順に並べる", async () => {
    await createPost(cats, "古い", 1000);
    await createPost(cats, "新しい", 3000);
    await createPost(cats, "中", 2000);
    await createPost(food, "別のコミュニティ", 4000);
    expect(await titles(`/api/communities/${cats}/posts`)).toEqual(["新しい", "中", "古い"]);
    expect(await titles(`/api/communities/${cats}/posts?sort=new`)).toEqual(["新しい", "中", "古い"]);
  });

  it("FR-C-6: 人気順は、スコアの降順、同点は新しい順に並べる", async () => {
    await createPost(cats, "低い", 3000, 1);
    await createPost(cats, "高い古い", 1000, 5);
    await createPost(cats, "高い新しい", 2000, 5);
    expect(await titles(`/api/communities/${cats}/posts?sort=top`)).toEqual(["高い新しい", "高い古い", "低い"]);
  });

  it("FR-C-6: 非表示の投稿は一覧に出ない", async () => {
    const id = await createPost(cats, "隠す", 1000);
    await createPost(cats, "出す", 2000);
    await env.DB.prepare("UPDATE posts SET moderation_status = 'hidden' WHERE id = ?").bind(id).run();
    expect(await titles(`/api/communities/${cats}/posts`)).toEqual(["出す"]);
  });

  it("FR-C-6: 20件ずつ返し、page で次を取れる", async () => {
    for (let i = 0; i < 21; i++) await createPost(cats, `p${i}`, 1000 + i);
    const p1 = (await (await call("GET", `/api/communities/${cats}/posts`)).json()) as Page;
    const p2 = (await (await call("GET", `/api/communities/${cats}/posts?page=2`)).json()) as Page;
    expect([p1.items.length, p1.hasNext, p2.items.length, p2.hasNext]).toEqual([20, true, 1, false]);
    expect(p2.items[0].title).toBe("p0");
  });

  it("FR-C-6: ないコミュニティは 404、並びの値の誤りは 400 になる", async () => {
    expect((await call("GET", "/api/communities/none/posts")).status).toBe(404);
    expect((await call("GET", `/api/communities/${cats}/posts?sort=hot`)).status).toBe(400);
  });
});

describe("ホームの投稿の一覧", () => {
  it("FR-H-1: 参加中のコミュニティの投稿だけを表示する", async () => {
    await createPost(cats, "参加中", 1000);
    await createPost(food, "参加していない", 2000);
    expect(await titles("/api/home/posts", TARO)).toEqual(["参加中"]);
    expect(await titles("/api/home/posts", HANAKO)).toEqual(["参加していない"]);
  });

  it("FR-H-1: 参加中がなければ空の一覧を返す", async () => {
    await createPost(cats, "a", 1000);
    const res = await call("GET", "/api/home/posts", "nobody@example.com");
    expect(await res.json()).toEqual({ items: [], hasNext: false });
  });

  it("FR-H-2: ホームの投稿を新着順と人気順で並べ替えられる", async () => {
    await call("PUT", `/api/communities/${food}/membership`, TARO);
    await createPost(cats, "猫・古い・高い", 1000, 9);
    await createPost(food, "食・新しい・低い", 2000, 1);
    expect(await titles("/api/home/posts?sort=new")).toEqual(["食・新しい・低い", "猫・古い・高い"]);
    expect(await titles("/api/home/posts?sort=top")).toEqual(["猫・古い・高い", "食・新しい・低い"]);
  });

  it("FR-H-3: 人気順は、スコアの降順に並べ、同点は新しい順にする", async () => {
    await call("PUT", `/api/communities/${food}/membership`, TARO);
    await createPost(cats, "同点・古い", 1000, 3);
    await createPost(food, "同点・新しい", 2000, 3);
    await createPost(cats, "最高", 500, 7);
    expect(await titles("/api/home/posts?sort=top")).toEqual(["最高", "同点・新しい", "同点・古い"]);
  });
});
