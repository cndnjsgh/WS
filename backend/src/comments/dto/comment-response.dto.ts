import { Comment } from '../comment.entity';

export class CommentResponseDto {
  id: string;
  content: string;
  authorId: string;
  author: string;
  authorIsAdmin: boolean;
  edited: boolean;
  createdAt: Date;

  static from(c: Comment): CommentResponseDto {
    return {
      id: c.id,
      content: c.content,
      authorId: c.userId,
      author: c.author?.nickname ?? '(탈퇴한 회원)',
      authorIsAdmin: c.author?.role === 'ADMIN',
      edited: c.updatedAt !== null,
      createdAt: c.createdAt,
    };
  }
}
