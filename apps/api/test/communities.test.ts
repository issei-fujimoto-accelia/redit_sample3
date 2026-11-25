import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { call, HANAKO, insertPost, resetDb, TARO } from "./api";

type Community = {
  id: string;
  name: string;
  description: string;
  joined: boolean;
  memberCount: number;
  todayPostCount: number;
  unreadCount: number;
  createdAt: string;
};

const create = async (name: string, user = TARO, description = "") => {
  const res = await call("POST", "/api/communities", user, { name, description });
  return { res, body: (await res.json()) as Community & { error?: { code: string } } };
};

beforeEach(resetDb);

describe("コミュニティの作成", () => {
  it("FR-C-1: 利用者はコミュニティを作成できる", async () => {
    const { res, body } = await create("ねこ部", TARO, "猫の話");
    expect(res.status).toBe(201);
    expect(body).toMatchObject({ name: "ねこ部", description: "猫の話" });
    expect(new Date(body.createdAt).toISOString()).toBe(body.createdAt);
    const got = await call("GET", `/api/communities/${body.id}`, HANAKO);
    expect(got.status).toBe(200);
  });

  it("FR-C-2: 作成者はそのコミュニティに参加している", async () => {
    const { body } = await create("ねこ部");
    expect(body).toMatchObject({ joined: true, memberCount: 1 });
    const mine = (await (await call("GET", "/api/me/communities")).json()) as { items: Community[] };
    expect(mine.items.map((c) => c.name)).toEqual(["ねこ部"]);
  });

  it("FR-C-7: 既にある名前（大文字と小文字の違いを含む）は 409 name_taken になる", async () => {
    await create("Cats");
    const { res, body } = await create("cats", HANAKO);
    expect(res.status).toBe(409);
    expect(body.error?.code).toBe("name_taken");
  });
});

describe("コミュニティの一覧と取得", () => {
  it("FR-C-3, FR-C-10: 一覧を参加者の多い順（同数は名前の順）に返す", async () => {
    const a = (await create("あ", TARO)).body;
    await create("う", TARO);
    await create("い", TARO);
    await call("PUT", `/api/communities/${a.id}/membership`, HANAKO);
    const res = await call("GET", "/api/communities");
    const body = (await res.json()) as { items: Community[]; hasNext: boolean };
    expect(body.items.map((c) => c.name)).toEqual(["あ", "い", "う"]);
    expect(body.hasNext).toBe(false);
  });

  it("FR-C-3: 一覧は20件ずつ、page で次を取れる", async () => {
    for (let i = 0; i < 21; i++) await create(`c${String(i).padStart(2, "0")}`);
    const p1 = (await (await call("GET", "/api/communities")).json()) as { items: Community[]; hasNext: boolean };
    const p2 = (await (await call("GET", "/api/communities?page=2")).json()) as { items: Community[]; hasNext: boolean };
    expect(p1.items).toHaveLength(20);
    expect(p1.hasNext).toBe(true);
    expect(p2.items.map((c) => c.name)).toEqual(["c20"]);
    expect(p2.hasNext).toBe(false);
  });

  it("FR-C-8: 参加者数を返す", async () => {
    const c = (await create("ねこ部", TARO)).body;
    await call("PUT", `/api/communities/${c.id}/membership`, HANAKO);
    const got = (await (await call("GET", `/api/communities/${c.id}`)).json()) as Community;
    expect(got.memberCount).toBe(2);
  });

  it("FR-C-9: 今日（日本時間の0時以降）の表示する投稿の数を返す", async () => {
    const c = (await create("ねこ部")).body;
    const now = Date.now();
    const jstMidnight = now - ((now + 9 * 3600_000) % 86400_000);
    await insertPost({ id: "p1", communityId: c.id, createdAt: now });
    await insertPost({ id: "p2", communityId: c.id, createdAt: jstMidnight });
    await insertPost({ id: "p3", communityId: c.id, createdAt: jstMidnight - 1 });
    await insertPost({ id: "p4", communityId: c.id, status: "hidden" });
    await insertPost({ id: "p5", communityId: c.id, deletedAt: now });
    await insertPost({ id: "p6", communityId: c.id, status: "pending" });
    const got = (await (await call("GET", `/api/communities/${c.id}`)).json()) as Community;
    expect(got.todayPostCount).toBe(3);
  });

  it("FR-C-3: ないコミュニティは 404 not_found になる", async () => {
    const res = await call("GET", "/api/communities/none");
    expect(res.status).toBe(404);
  });
});

describe("参加と退会", () => {
  it("FR-C-4: 利用者はコミュニティに参加できる。参加中でも 200 を返す", async () => {
    const c = (await create("ねこ部", TARO)).body;
    for (let i = 0; i < 2; i++) {
      const res = await call("PUT", `/api/communities/${c.id}/membership`, HANAKO);
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ joined: true, memberCount: 2 });
    }
  });

  it("FR-C-5: 利用者は参加中のコミュニティから退会できる。退会済みでも 200 を返す", async () => {
    const c = (await create("ねこ部", TARO)).body;
    for (let i = 0; i < 2; i++) {
      const res = await call("DELETE", `/api/communities/${c.id}/membership`, TARO);
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ joined: false, memberCount: 0 });
    }
  });

  it("FR-C-4, FR-C-5: ないコミュニティへの参加と退会は 404 になる", async () => {
    expect((await call("PUT", "/api/communities/none/membership")).status).toBe(404);
    expect((await call("DELETE", "/api/communities/none/membership")).status).toBe(404);
  });
});

describe("参加中のコミュニティと未読数", () => {
  it("FR-R-5: 参加中のコミュニティを名前の順に返し、それぞれ未読の投稿の数を付ける", async () => {
    const b = (await create("い", TARO)).body;
    const a = (await create("あ", TARO)).body;
    await create("う", HANAKO);
    await insertPost({ id: "p1", communityId: a.id });
    await insertPost({ id: "p2", communityId: a.id });
    await insertPost({ id: "p3", communityId: a.id, status: "hidden" });
    await insertPost({ id: "p4", communityId: b.id });
    await env.DB.prepare("INSERT INTO post_reads (user_id, post_id, last_read_at) VALUES (?, 'p2', ?)")
      .bind(TARO, Date.now())
      .run();
    const body = (await (await call("GET", "/api/me/communities")).json()) as { items: Community[] };
    expect(body.items.map((c) => [c.name, c.unreadCount])).toEqual([
      ["あ", 1],
      ["い", 1],
    ]);
  });

  it("FR-R-5: 参加していないコミュニティの未読数は 0 になる", async () => {
    const c = (await create("ねこ部", TARO)).body;
    await insertPost({ id: "p1", communityId: c.id });
    const got = (await (await call("GET", `/api/communities/${c.id}`, HANAKO)).json()) as Community;
    expect(got).toMatchObject({ joined: false, unreadCount: 0 });
  });
});
