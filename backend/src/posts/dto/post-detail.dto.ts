import { UserPost } from '../user-post.entity';

export class PostDetailDto {
  id: string;
  title: string;
  content: string;
  authorId: string;
  author: string;
  authorIsAdmin: boolean;
  likeCount: number;
  liked: boolean;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date | null;

  static from(p: UserPost, liked = false): PostDetailDto {
    return {
      id: p.id,
      title: p.title,
      content: p.content,
      authorId: p.userId,
      author: p.author?.nickname ?? '(탈퇴한 회원)',
      authorIsAdmin: p.author?.role === 'ADMIN',
      likeCount: p.likeCount,
      liked,
      viewCount: p.viewCount,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }
}
