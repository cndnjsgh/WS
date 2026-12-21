import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RecommendService } from '../savings/recommend/recommend.service';
import { RecommendSavingsQuery } from '../savings/dto/recommend-savings.query';
import { POPULAR_POSTS_SQL } from '../posts/posts.service';
import { PostLinkDto } from '../posts/dto/post-link.dto';
import {
  BestRateDto,
  HomeBookmarkDto,
  HomeNewsDto,
  HomeResponseDto,
  NewProductDto,
} from './dto/home-response.dto';

const BEST_RATES_SQL = `
  SELECT DISTINCT ON (o.save_term)
         o.save_term AS term, COALESCE(o.max_rate, o.base_rate)::float AS rate,
         p.id AS "productId", p.bank_name AS "bankName", p.fin_product_name AS name
  FROM savings_options o
  JOIN savings_products p ON p.id = o.product_id
  WHERE p.is_active AND o.save_term IN (6, 12, 24, 36)
    AND COALESCE(o.max_rate, o.base_rate) IS NOT NULL
  ORDER BY o.save_term, COALESCE(o.max_rate, o.base_rate) DESC`;

@Injectable()
export class HomeService {
  constructor(
    private ds: DataSource,
    private recommender: RecommendService,
  ) {}

  async home(userId: string | null): Promise<HomeResponseDto> {
    const top5Query = Object.assign(new RecommendSavingsQuery(), {
      monthly: 300000,
      term: 12,
      sort: 'total' as const,
    });

    const [
      [{ count }],
      bestRates,
      recommend,
      news,
      newProducts,
      popularPosts,
      bookmarks,
    ] = await Promise.all([
      this.ds.query(
        `SELECT COUNT(*)::int AS count FROM savings_products WHERE is_active`,
      ) as Promise<{ count: number }[]>,
      this.ds.query(BEST_RATES_SQL) as Promise<BestRateDto[]>,
      this.recommender.recommend(top5Query),
      this.ds.query(
        `SELECT id::text AS id, title, publisher, published_at AS "publishedAt"
         FROM info_posts ORDER BY published_at DESC, id DESC LIMIT 3`,
      ) as Promise<HomeNewsDto[]>,
      this.ds.query(
        `SELECT id AS "productId", bank_name AS "bankName", fin_product_name AS name,
                to_char(start_day, 'YYYY-MM-DD') AS "startDay",
                start_day >= CURRENT_DATE - 30 AS "isNew"
         FROM savings_products WHERE is_active
         ORDER BY start_day DESC, id DESC LIMIT 3`,
      ) as Promise<NewProductDto[]>,
      this.ds.query(POPULAR_POSTS_SQL) as Promise<PostLinkDto[]>,
      userId ? this.myBookmarks(userId) : Promise.resolve(null),
    ]);

    return {
      productCount: count,
      bestRates,
      top5: recommend.items.slice(0, 5),
      news,
      newProducts,
      popularPosts,
      bookmarks,
    };
  }

  private async myBookmarks(
    userId: string,
  ): Promise<{ count: number; items: HomeBookmarkDto[] }> {
    const [[{ count }], items]: [{ count: number }[], HomeBookmarkDto[]] =
      await Promise.all([
        this.ds.query(
          `SELECT COUNT(*)::int AS count FROM bookmarks WHERE user_id = $1`,
          [userId],
        ),
        this.ds.query(
          `SELECT p.id AS "productId", p.bank_name AS "bankName", p.fin_product_name AS name,
                p.is_active AS "isActive",
                (SELECT MAX(COALESCE(o.max_rate, o.base_rate))::float FROM savings_options o
                 WHERE o.product_id = p.id AND o.save_term = 12) AS "topRate"
         FROM bookmarks b
         JOIN savings_products p ON p.id = b.product_id
         WHERE b.user_id = $1
         ORDER BY b.created_at DESC LIMIT 3`,
          [userId],
        ),
      ]);
    return { count, items };
  }
}
