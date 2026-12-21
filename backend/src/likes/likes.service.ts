import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LikeStatusDto } from './dto/like-status.dto';
import { LikeMismatchDto } from './dto/like-mismatch.dto';

export type LikeTarget = 'user' | 'info';

const TARGETS = {
  user: { col: 'user_post_id', table: 'user_posts' },
  info: { col: 'info_post_id', table: 'info_posts' },
} as const;

@Injectable()
export class LikesService {
  constructor(private ds: DataSource) {}

  async like(
    userId: string,
    target: LikeTarget,
    postId: string,
  ): Promise<LikeStatusDto> {
    const { col, table } = TARGETS[target];
    await this.ds.query(
      `WITH ins AS (
         INSERT INTO post_likes (user_id, ${col}) VALUES ($1, $2)
         ON CONFLICT (user_id, ${col}) DO NOTHING
         RETURNING ${col} AS post_id
       )
       UPDATE ${table} SET like_count = like_count + 1
       WHERE id IN (SELECT post_id FROM ins)`,
      [userId, postId],
    );
    return this.status(userId, target, postId);
  }

  async unlike(
    userId: string,
    target: LikeTarget,
    postId: string,
  ): Promise<LikeStatusDto> {
    const { col, table } = TARGETS[target];
    await this.ds.query(
      `WITH del AS (
         DELETE FROM post_likes WHERE user_id = $1 AND ${col} = $2
         RETURNING ${col} AS post_id
       )
       UPDATE ${table} SET like_count = like_count - 1
       WHERE id IN (SELECT post_id FROM del)`,
      [userId, postId],
    );
    return this.status(userId, target, postId);
  }

  async status(
    userId: string | null,
    target: LikeTarget,
    postId: string,
  ): Promise<LikeStatusDto> {
    const { col, table } = TARGETS[target];
    const [row] = await this.ds.query(
      `SELECT p.like_count AS "likeCount",
              EXISTS (SELECT 1 FROM post_likes WHERE user_id = $1 AND ${col} = p.id) AS liked
       FROM ${table} p WHERE p.id = $2`,
      [userId, postId],
    );
    if (!row) throw new NotFoundException('없는 글이에요');
    return LikeStatusDto.from(row);
  }

  async mismatches(): Promise<LikeMismatchDto[]> {
    return this.ds.query(
      `SELECT 'user' AS target, p.id::text AS "postId", p.like_count AS "likeCount", COUNT(l.id)::int AS actual
       FROM user_posts p LEFT JOIN post_likes l ON l.user_post_id = p.id
       GROUP BY p.id HAVING p.like_count <> COUNT(l.id)
       UNION ALL
       SELECT 'info', p.id::text, p.like_count, COUNT(l.id)::int
       FROM info_posts p LEFT JOIN post_likes l ON l.info_post_id = p.id
       GROUP BY p.id HAVING p.like_count <> COUNT(l.id)`,
    );
  }

  async likedIds(
    userId: string,
    target: LikeTarget,
    postIds: string[],
  ): Promise<Set<string>> {
    if (postIds.length === 0) return new Set<string>();
    const { col } = TARGETS[target];
    const rows: { id: string }[] = await this.ds.query(
      `SELECT ${col} AS id FROM post_likes WHERE user_id = $1 AND ${col} = ANY($2)`,
      [userId, postIds],
    );
    return new Set(rows.map((r) => String(r.id)));
  }
}
