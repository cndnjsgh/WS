import { Controller, Delete, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { IdParamDto } from '../common/dto/id-param.dto';
import { LikeStatusDto } from './dto/like-status.dto';
import { LikesService } from './likes.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class LikesController {
  constructor(private likes: LikesService) {}

  @Post('posts/:id/like')
  like(
    @CurrentUser() me: User,
    @Param() { id }: IdParamDto,
  ): Promise<LikeStatusDto> {
    return this.likes.like(me.id, 'user', id);
  }

  @Delete('posts/:id/like')
  unlike(
    @CurrentUser() me: User,
    @Param() { id }: IdParamDto,
  ): Promise<LikeStatusDto> {
    return this.likes.unlike(me.id, 'user', id);
  }

  @Post('info-posts/:id/like')
  likeInfo(
    @CurrentUser() me: User,
    @Param() { id }: IdParamDto,
  ): Promise<LikeStatusDto> {
    return this.likes.like(me.id, 'info', id);
  }

  @Delete('info-posts/:id/like')
  unlikeInfo(
    @CurrentUser() me: User,
    @Param() { id }: IdParamDto,
  ): Promise<LikeStatusDto> {
    return this.likes.unlike(me.id, 'info', id);
  }
}
