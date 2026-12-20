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

  async list({ sort, page }: ListPostsQuery, userId: string | null): Promise<PageResponseDto<InfoPostDto>> {
    const qb = this.repo
      .createQueryBuilder('p')
      .skip((page - 1) * 20)
      .take(20);
    if (sort === 'popular') qb.orderBy('p.likeCount', 'DESC').addOrderBy('p.id', 'DESC');
    else qb.orderBy('p.publishedAt', 'DESC').addOrderBy('p.id', 'DESC');

    const [rows, total] = await qb.getManyAndCount();
    const liked = userId
      ? await this.likes.likedIds(
          userId,
          'info',
          rows.map((p) => p.id),
        )
      : new Set<string>();
    return PageResponseDto.of(
      rows.map((p) => InfoPostDto.from(p, liked.has(p.id))),
      total,
      page,
    );
  }

  async get(id: string, userId: string | null): Promise<InfoPostDto> {
    const post = await this.repo.findOneBy({ id });
    if (!post) throw new NotFoundException('없는 글이에요');
    const liked = userId ? (await this.likes.status(userId, 'info', id)).liked : false;
    return InfoPostDto.from(post, liked);
  }
}
