import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { IdResponseDto } from '../common/dto/id-response.dto';
import { Comment } from './comment.entity';
import { CommentResponseDto } from './dto/comment-response.dto';

export type CommentTarget = 'user' | 'info';

@Injectable()
export class CommentsService {
  constructor(@InjectRepository(Comment) private repo: Repository<Comment>) {}

  private where(
    target: CommentTarget,
    postId: string,
  ): { userPostId?: string; infoPostId?: string } {
    return target === 'user' ? { userPostId: postId } : { infoPostId: postId };
  }

  async list(
    target: CommentTarget,
    postId: string,
  ): Promise<CommentResponseDto[]> {
    const rows = await this.repo.find({
      where: this.where(target, postId),
      relations: { author: true },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    return rows.map((c) => CommentResponseDto.from(c));
  }

  async create(
    userId: string,
    target: CommentTarget,
    postId: string,
    content: string,
  ): Promise<IdResponseDto> {
    const saved = await this.repo.save({
      userId,
      content,
      ...this.where(target, postId),
    });
    return IdResponseDto.of(saved.id);
  }

  async update(me: User, id: string, content: string): Promise<void> {
    const c = await this.repo.findOneBy({ id });
    if (!c) throw new NotFoundException('없는 댓글이에요');
    if (c.userId !== me.id)
      throw new ForbiddenException('본인 댓글만 수정할 수 있어요');
    await this.repo.update(id, { content, updatedAt: new Date() });
  }

  async remove(me: User, id: string): Promise<void> {
    const c = await this.repo.findOneBy({ id });
    if (!c) throw new NotFoundException('없는 댓글이에요');
    if (c.userId !== me.id && me.role !== 'ADMIN')
      throw new ForbiddenException('권한이 없어요');
    await this.repo.delete(id);
  }
}
