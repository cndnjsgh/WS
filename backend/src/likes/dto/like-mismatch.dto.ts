export class LikeMismatchDto {
  target: 'user' | 'info';
  postId: string;
  likeCount: number;
  actual: number;
}
