export class LikeStatusDto {
  liked: boolean;
  likeCount: number;

  static from(row: {
    liked: boolean;
    likeCount: number | string;
  }): LikeStatusDto {
    return { liked: row.liked, likeCount: Number(row.likeCount) };
  }
}
