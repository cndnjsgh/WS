import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { PageResponseDto } from '../common/dto/page-response.dto';
import {
  MyCommentDto,
  MyCommentsQuery,
  MyPostDto,
  MyPostsQuery,
  MySummaryDto,
} from './dto/mypage.dto';
import { MypageService } from './mypage.service';

@Controller('me')
@UseGuards(JwtAuthGuard)
export class MypageController {
  constructor(private mypage: MypageService) {}

  @Get('summary')
  summary(@CurrentUser() me: User): Promise<MySummaryDto> {
    return this.mypage.summary(me.id);
  }

  @Get('posts')
  posts(
    @CurrentUser() me: User,
    @Query() q: MyPostsQuery,
  ): Promise<PageResponseDto<MyPostDto>> {
    return this.mypage.posts(me.id, q);
  }

  @Get('comments')
  comments(
    @CurrentUser() me: User,
    @Query() q: MyCommentsQuery,
  ): Promise<PageResponseDto<MyCommentDto>> {
    return this.mypage.comments(me.id, q);
  }
}
