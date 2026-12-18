import { UserPost } from '../user-post.entity';

export class PostDetailDto {
  id: string;
  title: string;
  content: string;
  authorId: string;
  author: string;
  likeCount: number;
  liked: boolean;
  createdAt: Date;
  updatedAt: Date | null;

  static from(p: UserPost, liked = false): PostDetailDto {
    return {
      id: p.id,
      title: p.title,
      content: p.content,
      authorId: p.userId,
      author: p.author?.nickname ?? '(탈퇴한 회원)',
      likeCount: p.likeCount,
      liked,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }
}
