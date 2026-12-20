import { Controller, Delete, Get, HttpCode, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalAuthGuard } from '../auth/optional-auth.guard';
import { AdminGuard } from '../auth/admin.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { IdParamDto } from '../common/dto/id-param.dto';
import { PageResponseDto } from '../common/dto/page-response.dto';
import { ListSavingsQuery } from './dto/list-savings.query';
import { SavingsListItemDto } from './dto/savings-list-item.dto';
import { SavingsDetailDto } from './dto/savings-detail.dto';
import { BookmarkItemDto } from './dto/bookmark-item.dto';
import { SyncResultDto } from './dto/sync-result.dto';
import { SavingsService } from './savings.service';
import { SavingsSyncService } from './savings-sync.service';
import { RecommendSavingsQuery } from './dto/recommend-savings.query';
import { RecommendResponseDto } from './dto/recommend-item.dto';
import { RecommendService } from './recommend/recommend.service';

@Controller()
export class SavingsController {
  constructor(
    private savings: SavingsService,
    private syncer: SavingsSyncService,
    private recommender: RecommendService,
  ) {}

  @Get('savings')
  list(@Query() q: ListSavingsQuery): Promise<PageResponseDto<SavingsListItemDto>> {
    return this.savings.list(q);
  }

  // savings/:id보다 위에 있어야 'recommend'가 id로 잡히지 않음
  @Get('savings/recommend')
  recommend(@Query() q: RecommendSavingsQuery): Promise<RecommendResponseDto> {
    return this.recommender.recommend(q);
  }

  @UseGuards(OptionalAuthGuard)
  @Get('savings/:id')
  get(@CurrentUser() me: User | null, @Param() { id }: IdParamDto): Promise<SavingsDetailDto> {
    return this.savings.get(id, me?.id ?? null);
  }

  @UseGuards(JwtAuthGuard)
  @Post('savings/:id/bookmark')
  @HttpCode(204)
  bookmark(@CurrentUser() me: User, @Param() { id }: IdParamDto): Promise<void> {
    return this.savings.bookmark(me.id, id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('savings/:id/bookmark')
  @HttpCode(204)
  unbookmark(@CurrentUser() me: User, @Param() { id }: IdParamDto): Promise<void> {
    return this.savings.unbookmark(me.id, id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/bookmarks')
  myBookmarks(@CurrentUser() me: User): Promise<BookmarkItemDto[]> {
    return this.savings.myBookmarks(me.id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('admin/savings/sync')
  runSync(): Promise<SyncResultDto> {
    return this.syncer.sync();
  }
}
