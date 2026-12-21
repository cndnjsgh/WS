import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PageResponseDto } from '../common/dto/page-response.dto';
import {
  MyCommentDto,
  MyCommentsQuery,
  MyPostDto,
  MyPostsQuery,
  MySummaryDto,
} from './dto/mypage.dto';

@Injectable()
export class MypageService {
  constructor(private ds: DataSource) {}

  async summary(userId: string): Promise<MySummaryDto> {
    const [row]: MySummaryDto[] = await this.ds.query(
      `SELECT
         (SELECT COUNT(*)::int FROM bookmarks WHERE user_id = $1) AS "bookmarkCount",
         (SELECT COUNT(*)::int FROM user_posts WHERE user_id = $1) AS "postCount",
         (SELECT COUNT(*)::int FROM comments WHERE user_id = $1) AS "commentCount",
         (SELECT COALESCE(SUM(like_count), 0)::int FROM user_posts WHERE user_id = $1) AS "receivedLikes"`,
      [userId],
    );
    return row;
  }

  async posts(
    userId: string,
    { page }: MyPostsQuery,
  ): Promise<PageResponseDto<MyPostDto>> {
    const [items, [{ count }]]: [MyPostDto[], { count: number }[]] =
      await Promise.all([
        this.ds.query(
          `SELECT p.id::text AS id, p.title, p.like_count AS "likeCount",
                (SELECT COUNT(*)::int FROM comments c WHERE c.user_post_id = p.id) AS "commentCount",
                p.created_at AS "createdAt", p.updated_at AS "updatedAt"
         FROM user_posts p
         WHERE p.user_id = $1
         ORDER BY p.created_at DESC, p.id DESC
         LIMIT 20 OFFSET $2`,
          [userId, (page - 1) * 20],
        ),
        this.ds.query(
          `SELECT COUNT(*)::int AS count FROM user_posts WHERE user_id = $1`,
          [userId],
        ),
      ]);
    return PageResponseDto.of(items, count, page);
  }

  async comments(
    userId: string,
    { page, type }: MyCommentsQuery,
  ): Promise<PageResponseDto<MyCommentDto>> {
    const where = `c.user_id = $1
      AND ($2::text IS NULL
        OR ($2::text = 'post' AND c.user_post_id IS NOT NULL)
        OR ($2::text = 'info' AND c.info_post_id IS NOT NULL))`;
    const [items, [{ count }]]: [MyCommentDto[], { count: number }[]] =
      await Promise.all([
        this.ds.query(
          `SELECT c.id::text AS id, c.content, c.updated_at IS NOT NULL AS edited, c.created_at AS "createdAt",
                CASE WHEN c.user_post_id IS NOT NULL THEN 'post' ELSE 'info' END AS target,
                COALESCE(c.user_post_id, c.info_post_id)::text AS "postId",
                COALESCE(up.title, ip.title) AS "postTitle"
         FROM comments c
         LEFT JOIN user_posts up ON up.id = c.user_post_id
         LEFT JOIN info_posts ip ON ip.id = c.info_post_id
         WHERE ${where}
         ORDER BY c.created_at DESC, c.id DESC
         LIMIT 20 OFFSET $3`,
          [userId, type ?? null, (page - 1) * 20],
        ),
        this.ds.query(
          `SELECT COUNT(*)::int AS count FROM comments c WHERE ${where}`,
          [userId, type ?? null],
        ),
      ]);
    return PageResponseDto.of(items, count, page);
  }
}
