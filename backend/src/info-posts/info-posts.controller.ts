import { Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalAuthGuard } from '../auth/optional-auth.guard';
import { AdminGuard } from '../auth/admin.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { IdParamDto } from '../common/dto/id-param.dto';
import { PageResponseDto } from '../common/dto/page-response.dto';
import { ListPostsQuery } from '../posts/dto/list-posts.query';
import { InfoPostDto } from './dto/info-post.dto';
import { CollectResultDto } from './dto/collect-result.dto';
import { InfoPostsService } from './info-posts.service';
import { InfoCollectService } from './info-collect.service';

@Controller()
export class InfoPostsController {
  constructor(
    private infoPosts: InfoPostsService,
    private collector: InfoCollectService,
  ) {}

  @UseGuards(OptionalAuthGuard)
  @Get('info-posts')
  list(
    @CurrentUser() me: User | null,
    @Query() q: ListPostsQuery,
  ): Promise<PageResponseDto<InfoPostDto>> {
    return this.infoPosts.list(q, me?.id ?? null);
  }

  @UseGuards(OptionalAuthGuard)
  @Get('info-posts/:id')
  get(
    @CurrentUser() me: User | null,
    @Param() { id }: IdParamDto,
  ): Promise<InfoPostDto> {
    return this.infoPosts.get(id, me?.id ?? null);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('admin/info-posts/collect')
  collect(): Promise<CollectResultDto> {
    return this.collector.collect();
  }
}
