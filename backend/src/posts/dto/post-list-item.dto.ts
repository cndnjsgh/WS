import { UserPost } from '../user-post.entity';

export class PostListItemDto {
  id: string;
  title: string;
  author: string;
  authorIsAdmin: boolean;
  likeCount: number;
  liked: boolean;
  createdAt: Date;

  static from(p: UserPost, liked = false): PostListItemDto {
    return {
      id: p.id,
      title: p.title,
      author: p.author?.nickname ?? '(탈퇴한 회원)',
      authorIsAdmin: p.author?.role === 'ADMIN',
      likeCount: p.likeCount,
      liked,
      createdAt: p.createdAt,
    };
  }
}
