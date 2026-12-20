import { UserPost } from '../user-post.entity';

export class PostListItemDto {
  id: string;
  title: string;
  author: string;
  authorIsAdmin: boolean;
  likeCount: number;
  liked: boolean;
  viewCount: number;
  commentCount: number;
  createdAt: Date;

  static from(p: UserPost, liked = false, commentCount = 0): PostListItemDto {
    return {
      id: p.id,
      title: p.title,
      author: p.author?.nickname ?? '(탈퇴한 회원)',
      authorIsAdmin: p.author?.role === 'ADMIN',
      likeCount: p.likeCount,
      liked,
      viewCount: p.viewCount,
      commentCount,
      createdAt: p.createdAt,
    };
  }
}
