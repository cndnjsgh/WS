import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';

export class MySummaryDto {
  bookmarkCount: number;
  postCount: number;
  commentCount: number;
  receivedLikes: number; // 내 글이 받은 좋아요 합계
}

export class MyPostDto {
  id: string;
  title: string;
  likeCount: number;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date | null;
}

export class MyCommentDto {
  id: string;
  content: string;
  edited: boolean;
  createdAt: Date;
  target: 'post' | 'info'; // 게시판 글에 단 댓글인지, 뉴스에 단 댓글인지
  postId: string;
  postTitle: string;
}

export class MyPostsQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;
}

export class MyCommentsQuery extends MyPostsQuery {
  @IsOptional()
  @IsIn(['post', 'info'])
  type?: 'post' | 'info';
}
