export class PostLinkDto {
  id: string;
  title: string;
  likeCount: number;
}

export class PostNavDto {
  prev: PostLinkDto | null;
  next: PostLinkDto | null;
  author: string;
  authorOthers: PostLinkDto[];
}
