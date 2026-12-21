import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PageResponseDto } from '../common/dto/page-response.dto';
import { ListPostsQuery } from '../posts/dto/list-posts.query';
import { LikesService } from '../likes/likes.service';
import { InfoPost } from './info-post.entity';
import { InfoPostDto } from './dto/info-post.dto';

@Injectable()
export class InfoPostsService {
  constructor(
    @InjectRepository(InfoPost) private repo: Repository<InfoPost>,
    private likes: LikesService,
  ) {}

  async list(
    { sort, page }: ListPostsQuery,
    userId: string | null,
  ): Promise<PageResponseDto<InfoPostDto>> {
    const qb = this.repo
      .createQueryBuilder('p')
      .skip((page - 1) * 20)
      .take(20);
    if (sort === 'popular')
      qb.orderBy('p.likeCount', 'DESC').addOrderBy('p.id', 'DESC');
    else qb.orderBy('p.publishedAt', 'DESC').addOrderBy('p.id', 'DESC');

    const [rows, total] = await qb.getManyAndCount();
    const ids = rows.map((p) => p.id);
    const [liked, comments] = await Promise.all([
      userId
        ? this.likes.likedIds(userId, 'info', ids)
        : Promise.resolve(new Set<string>()),
      this.commentCounts(ids),
    ]);
    return PageResponseDto.of(
      rows.map((p) =>
        InfoPostDto.from(p, liked.has(p.id), comments.get(p.id) ?? 0),
      ),
      total,
      page,
    );
  }

  async get(id: string, userId: string | null): Promise<InfoPostDto> {
    const post = await this.repo.findOneBy({ id });
    if (!post) throw new NotFoundException('없는 글이에요');
    const [liked, comments] = await Promise.all([
      userId
        ? this.likes.status(userId, 'info', id).then((s) => s.liked)
        : Promise.resolve(false),
      this.commentCounts([id]),
    ]);
    return InfoPostDto.from(post, liked, comments.get(id) ?? 0);
  }

  private async commentCounts(ids: string[]): Promise<Map<string, number>> {
    if (ids.length === 0) return new Map();
    const rows: { id: string; count: number }[] = await this.repo.query(
      `SELECT info_post_id::text AS id, COUNT(*)::int AS count
       FROM comments WHERE info_post_id = ANY($1::bigint[])
       GROUP BY info_post_id`,
      [ids],
    );
    return new Map(rows.map((r) => [r.id, r.count]));
  }
}
