import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { IdParamDto } from '../common/dto/id-param.dto';
import { IdResponseDto } from '../common/dto/id-response.dto';
import { CommentDto } from './dto/comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
import { CommentsService } from './comments.service';

@Controller()
export class CommentsController {
  constructor(private comments: CommentsService) {}

  @Get('posts/:id/comments')
  list(@Param() { id }: IdParamDto): Promise<CommentResponseDto[]> {
    return this.comments.list('user', id);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(JwtAuthGuard)
  @Post('posts/:id/comments')
  create(
    @CurrentUser() me: User,
    @Param() { id }: IdParamDto,
    @Body() dto: CommentDto,
  ): Promise<IdResponseDto> {
    return this.comments.create(me.id, 'user', id, dto.content);
  }

  @Get('info-posts/:id/comments')
  listInfo(@Param() { id }: IdParamDto): Promise<CommentResponseDto[]> {
    return this.comments.list('info', id);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(JwtAuthGuard)
  @Post('info-posts/:id/comments')
  createInfo(
    @CurrentUser() me: User,
    @Param() { id }: IdParamDto,
    @Body() dto: CommentDto,
  ): Promise<IdResponseDto> {
    return this.comments.create(me.id, 'info', id, dto.content);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('comments/:id')
  @HttpCode(204)
  update(
    @CurrentUser() me: User,
    @Param() { id }: IdParamDto,
    @Body() dto: CommentDto,
  ): Promise<void> {
    return this.comments.update(me, id, dto.content);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('comments/:id')
  @HttpCode(204)
  remove(@CurrentUser() me: User, @Param() { id }: IdParamDto): Promise<void> {
    return this.comments.remove(me, id);
  }
}
