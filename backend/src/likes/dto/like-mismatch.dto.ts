// 저장된 like_count와 실제 좋아요 행 수가 다른 글 (정상이면 빈 배열)
export class LikeMismatchDto {
  target: 'user' | 'info';
  postId: string;
  likeCount: number;
  actual: number;
}
