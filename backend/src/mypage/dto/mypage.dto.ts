import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Min, Max } from 'class-validator';

export class MySummaryDto {
  bookmarkCount: number;
  postCount: number;
  commentCount: number;
  receivedLikes: number;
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
  target: 'post' | 'info';
  postId: string;
  postTitle: string;
}

export class MyPostsQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  page = 1;
}

export class MyCommentsQuery extends MyPostsQuery {
  @IsOptional()
  @IsIn(['post', 'info'])
  type?: 'post' | 'info';
}
