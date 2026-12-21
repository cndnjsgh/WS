import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalAuthGuard } from '../auth/optional-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { IdParamDto } from '../common/dto/id-param.dto';
import { IdResponseDto } from '../common/dto/id-response.dto';
import { PageResponseDto } from '../common/dto/page-response.dto';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { ListPostsQuery } from './dto/list-posts.query';
import { PostDetailDto } from './dto/post-detail.dto';
import { PostListItemDto } from './dto/post-list-item.dto';
import { PostLinkDto, PostNavDto } from './dto/post-link.dto';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private posts: PostsService) {}

  @UseGuards(OptionalAuthGuard)
  @Get()
  list(
    @CurrentUser() me: User | null,
    @Query() q: ListPostsQuery,
  ): Promise<PageResponseDto<PostListItemDto>> {
    return this.posts.list(q, me?.id ?? null);
  }

  @Get('popular')
  popular(): Promise<PostLinkDto[]> {
    return this.posts.popular();
  }

  @Get(':id/nav')
  nav(@Param() { id }: IdParamDto): Promise<PostNavDto> {
    return this.posts.nav(id);
  }

  @UseGuards(OptionalAuthGuard)
  @Get(':id')
  get(
    @CurrentUser() me: User | null,
    @Param() { id }: IdParamDto,
  ): Promise<PostDetailDto> {
    return this.posts.get(id, me?.id ?? null);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @CurrentUser() me: User,
    @Body() dto: CreatePostDto,
  ): Promise<IdResponseDto> {
    return this.posts.create(me.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @HttpCode(204)
  update(
    @CurrentUser() me: User,
    @Param() { id }: IdParamDto,
    @Body() dto: UpdatePostDto,
  ): Promise<void> {
    return this.posts.update(me, id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() me: User, @Param() { id }: IdParamDto): Promise<void> {
    return this.posts.remove(me, id);
  }
}
