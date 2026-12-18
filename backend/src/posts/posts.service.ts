import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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
import { LikesService } from '../likes/likes.service';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(UserPost) private repo: Repository<UserPost>,
    private likes: LikesService,
  ) {}

  async list({ sort, page }: ListPostsQuery, userId: string | null): Promise<PageResponseDto<PostListItemDto>> {
    const qb = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.author', 'u')
      .skip((page - 1) * 20)
      .take(20);

    if (sort === 'popular') qb.orderBy('p.likeCount', 'DESC').addOrderBy('p.id', 'DESC');
    else qb.orderBy('p.createdAt', 'DESC').addOrderBy('p.id', 'DESC');

    const [rows, total] = await qb.getManyAndCount();
    const liked = userId
      ? await this.likes.likedIds(userId, 'user', rows.map((p) => p.id))
      : new Set<string>();
    return PageResponseDto.of(rows.map((p) => PostListItemDto.from(p, liked.has(p.id))), total, page);
  }

  async get(id: string, userId: string | null): Promise<PostDetailDto> {
    const post = await this.repo.findOne({ where: { id }, relations: { author: true } });
    if (!post) throw new NotFoundException('없는 글이에요');
    const liked = userId ? (await this.likes.status(userId, 'user', id)).liked : false;
    return PostDetailDto.from(post, liked);
  }

  async create(userId: string, dto: CreatePostDto): Promise<IdResponseDto> {
    const saved = await this.repo.save({ userId, title: dto.title, content: dto.content });
    return IdResponseDto.of(saved.id);
  }

  async update(me: User, id: string, dto: UpdatePostDto): Promise<void> {
    await this.findOwned(me, id, false);
    await this.repo.update(id, { ...dto, updatedAt: new Date() });
  }

  async remove(me: User, id: string): Promise<void> {
    await this.findOwned(me, id, true);
    await this.repo.delete(id);
  }

  private async findOwned(me: User, id: string, allowAdmin: boolean): Promise<UserPost> {
    const post = await this.repo.findOneBy({ id });
    if (!post) throw new NotFoundException('없는 글이에요');
    const isOwner = post.userId === me.id;
    if (!isOwner && !(allowAdmin && me.role === 'ADMIN')) throw new ForbiddenException('권한이 없어요');
    return post;
  }
}
