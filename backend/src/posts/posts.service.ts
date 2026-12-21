import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { IdResponseDto } from '../common/dto/id-response.dto';
import { PageResponseDto } from '../common/dto/page-response.dto';
import { UserPost } from './user-post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { ListPostsQuery } from './dto/list-posts.query';
import { PostDetailDto } from './dto/post-detail.dto';
import { PostListItemDto } from './dto/post-list-item.dto';
import { PostLinkDto, PostNavDto } from './dto/post-link.dto';
import { LikesService } from '../likes/likes.service';

export const POPULAR_POSTS_SQL = `
  SELECT id::text AS id, title, like_count AS "likeCount"
  FROM user_posts
  ORDER BY (created_at >= now() - interval '7 days') DESC, like_count DESC, id DESC
  LIMIT 3`;

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(UserPost) private repo: Repository<UserPost>,
    private likes: LikesService,
  ) {}

  async list(
    { sort, page, q }: ListPostsQuery,
    userId: string | null,
  ): Promise<PageResponseDto<PostListItemDto>> {
    const qb = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.author', 'u')
      .skip((page - 1) * 20)
      .take(20);

    if (q) {
      const kw = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
      qb.where('(p.title ILIKE :kw OR p.content ILIKE :kw)', { kw });
    }

    if (sort === 'popular')
      qb.orderBy('p.likeCount', 'DESC').addOrderBy('p.id', 'DESC');
    else qb.orderBy('p.createdAt', 'DESC').addOrderBy('p.id', 'DESC');

    const [rows, total] = await qb.getManyAndCount();
    const ids = rows.map((p) => p.id);
    const [liked, comments] = await Promise.all([
      userId
        ? this.likes.likedIds(userId, 'user', ids)
        : Promise.resolve(new Set<string>()),
      this.commentCounts(ids),
    ]);
    return PageResponseDto.of(
      rows.map((p) =>
        PostListItemDto.from(p, liked.has(p.id), comments.get(p.id) ?? 0),
      ),
      total,
      page,
    );
  }

  async get(id: string, userId: string | null): Promise<PostDetailDto> {
    await this.repo.query(
      `UPDATE user_posts SET view_count = view_count + 1 WHERE id = $1`,
      [id],
    );
    const post = await this.repo.findOne({
      where: { id },
      relations: { author: true },
    });
    if (!post) throw new NotFoundException('없는 글이에요');
    const liked = userId
      ? (await this.likes.status(userId, 'user', id)).liked
      : false;
    return PostDetailDto.from(post, liked);
  }

  async popular(): Promise<PostLinkDto[]> {
    return this.repo.query(POPULAR_POSTS_SQL);
  }

  async nav(id: string): Promise<PostNavDto> {
    const post = await this.repo.findOne({
      where: { id },
      relations: { author: true },
    });
    if (!post) throw new NotFoundException('없는 글이에요');

    const cols = `id::text AS id, title, like_count AS "likeCount"`;
    const [prevRows, nextRows, authorOthers]: [
      PostLinkDto[],
      PostLinkDto[],
      PostLinkDto[],
    ] = await Promise.all([
      this.repo.query(
        `SELECT ${cols} FROM user_posts WHERE id < $1 ORDER BY id DESC LIMIT 1`,
        [id],
      ),
      this.repo.query(
        `SELECT ${cols} FROM user_posts WHERE id > $1 ORDER BY id ASC LIMIT 1`,
        [id],
      ),
      post.author?.deletedAt
        ? Promise.resolve([])
        : this.repo.query(
            `SELECT ${cols} FROM user_posts WHERE user_id = $1 AND id <> $2 ORDER BY created_at DESC LIMIT 3`,
            [post.userId, id],
          ),
    ]);
    return {
      prev: prevRows[0] ?? null,
      next: nextRows[0] ?? null,
      author: post.author?.nickname ?? '(탈퇴한 회원)',
      authorOthers,
    };
  }

  async create(userId: string, dto: CreatePostDto): Promise<IdResponseDto> {
    const saved = await this.repo.save({
      userId,
      title: dto.title,
      content: dto.content,
    });
    return IdResponseDto.of(saved.id);
  }

  async update(me: User, id: string, dto: UpdatePostDto): Promise<void> {
    await this.findOwned(me, id, false);
    await this.repo.update(id, {
      title: dto.title,
      content: dto.content,
      updatedAt: new Date(),
    });
  }

  async remove(me: User, id: string): Promise<void> {
    await this.findOwned(me, id, true);
    await this.repo.delete(id);
  }

  private async commentCounts(ids: string[]): Promise<Map<string, number>> {
    if (ids.length === 0) return new Map();
    const rows: { id: string; count: number }[] = await this.repo.query(
      `SELECT user_post_id::text AS id, COUNT(*)::int AS count
       FROM comments WHERE user_post_id = ANY($1::bigint[])
       GROUP BY user_post_id`,
      [ids],
    );
    return new Map(rows.map((r) => [r.id, r.count]));
  }

  private async findOwned(
    me: User,
    id: string,
    allowAdmin: boolean,
  ): Promise<UserPost> {
    const post = await this.repo.findOneBy({ id });
    if (!post) throw new NotFoundException('없는 글이에요');
    const isOwner = post.userId === me.id;
    if (!isOwner && !(allowAdmin && me.role === 'ADMIN'))
      throw new ForbiddenException('권한이 없어요');
    return post;
  }
}
