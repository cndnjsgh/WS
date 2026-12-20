import { InfoPost } from '../info-post.entity';

// 본문을 저장하지 않아서 목록과 상세가 같은 DTO
export class InfoPostDto {
  id: string;
  title: string;
  url: string;
  publisher: string;
  description: string | null;
  likeCount: number;
  liked: boolean;
  publishedAt: Date;

  static from(p: InfoPost, liked = false): InfoPostDto {
    return {
      id: p.id,
      title: p.title,
      url: p.url,
      publisher: p.publisher,
      description: p.description,
      likeCount: p.likeCount,
      liked,
      publishedAt: p.publishedAt,
    };
  }
}
