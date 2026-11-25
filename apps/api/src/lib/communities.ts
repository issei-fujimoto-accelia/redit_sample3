// コミュニティの取得と、数値の集計（DATA_DESIGN「コミュニティの数値」「未読と新着コメントの求め方」）
import { iso, jstTodayStart } from "./time";

/** 表示する投稿（削除済みと非表示を除く。DATA_DESIGN 4.1節、4.2節） */
export const VISIBLE_POST = "p.deleted_at IS NULL AND p.moderation_status != 'hidden'";

type Row = {
  id: string;
  name: string;
  description: string;
  created_at: number;
  joined: number;
  member_count: number;
  today_post_count: number;
  unread_count: number;
};

export type Community = {
  id: string;
  name: string;
  description: string;
  joined: boolean;
  memberCount: number;
  todayPostCount: number;
  unreadCount: number;
  createdAt: string;
};

/** ?1 = 利用者、?2 = 日本時間の当日0時 */
export const COMMUNITY_SELECT = `
  SELECT c.id, c.name, c.description, c.created_at,
    EXISTS (SELECT 1 FROM memberships m WHERE m.community_id = c.id AND m.user_id = ?1) AS joined,
    (SELECT COUNT(*) FROM memberships m WHERE m.community_id = c.id) AS member_count,
    (SELECT COUNT(*) FROM posts p WHERE p.community_id = c.id AND ${VISIBLE_POST} AND p.created_at >= ?2)
      AS today_post_count,
    CASE WHEN EXISTS (SELECT 1 FROM memberships m WHERE m.community_id = c.id AND m.user_id = ?1)
      THEN (SELECT COUNT(*) FROM posts p WHERE p.community_id = c.id AND ${VISIBLE_POST}
        AND NOT EXISTS (SELECT 1 FROM post_reads r WHERE r.post_id = p.id AND r.user_id = ?1))
      ELSE 0 END AS unread_count
  FROM communities c`;

export const toCommunity = (r: Row): Community => ({
  id: r.id,
  name: r.name,
  description: r.description,
  joined: Boolean(r.joined),
  memberCount: r.member_count,
  todayPostCount: r.today_post_count,
  unreadCount: r.unread_count,
  createdAt: iso(r.created_at),
});

export const queryCommunities = async (db: D1Database, user: string, rest: string, ...binds: unknown[]) => {
  const { results } = await db
    .prepare(`${COMMUNITY_SELECT} ${rest}`)
    .bind(user, jstTodayStart(Date.now()), ...binds)
    .all<Row>();
  return results.map(toCommunity);
};

export const findCommunity = async (db: D1Database, user: string, id: string) =>
  (await queryCommunities(db, user, "WHERE c.id = ?3", id))[0] ?? null;
