import { RecommendItemDto } from '../../savings/dto/recommend-item.dto';
import { PostLinkDto } from '../../posts/dto/post-link.dto';

export class BestRateDto {
  term: number;
  rate: number;
  productId: number;
  bankName: string;
  name: string;
}

export class HomeNewsDto {
  id: string;
  title: string;
  publisher: string;
  publishedAt: Date;
}

export class NewProductDto {
  productId: number;
  bankName: string;
  name: string;
  startDay: string;
  isNew: boolean; // 공시 시작 30일 이내
}

export class HomeBookmarkDto {
  productId: number;
  bankName: string;
  name: string;
  isActive: boolean;
  topRate: number | null; // 12개월 최고 금리
}

export class HomeResponseDto {
  productCount: number;
  bestRates: BestRateDto[];
  top5: RecommendItemDto[];
  news: HomeNewsDto[];
  newProducts: NewProductDto[];
  popularPosts: PostLinkDto[];
  bookmarks: { count: number; items: HomeBookmarkDto[] } | null; // 로그인 안 했으면 null
}
