// 인기글, 이전·다음 글처럼 제목만 보여주는 링크용 (메인 페이지도 사용)
export class PostLinkDto {
  id: string;
  title: string;
  likeCount: number;
}

export class PostNavDto {
  prev: PostLinkDto | null; // 바로 전에 올라온 글
  next: PostLinkDto | null; // 바로 다음에 올라온 글
  author: string;
  authorOthers: PostLinkDto[]; // 같은 작성자의 다른 글 최대 3개
}
