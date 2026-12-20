import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PageResponseDto } from '../common/dto/page-response.dto';
import { SavingsProduct } from './savings-product.entity';
import { SavingsOption } from './savings-option.entity';
import { Bookmark } from './bookmark.entity';
import { ListSavingsQuery } from './dto/list-savings.query';
import { BankListDto, SavingsListItemDto, SavingsListRow } from './dto/savings-list-item.dto';
import { PostLinkDto } from '../posts/dto/post-link.dto';
import { SavingsDetailDto } from './dto/savings-detail.dto';
import { BookmarkItemDto, BookmarkRow } from './dto/bookmark-item.dto';

// 목록과 개수 쿼리가 같이 쓰는 조건 (고정 문자열이라 안전, 값은 $1, $2로만)
const FILTER = `p.is_active
  AND ($1::int IS NULL OR o.save_term = $1)
  AND ($2::text[] IS NULL OR p.bank_name = ANY($2::text[]))`;

@Injectable()
export class SavingsService {
  constructor(
    private ds: DataSource,
    @InjectRepository(SavingsProduct) private productRepo: Repository<SavingsProduct>,
    @InjectRepository(SavingsOption) private optionRepo: Repository<SavingsOption>,
    @InjectRepository(Bookmark) private bookmarkRepo: Repository<Bookmark>,
  ) {}

  async list(q: ListSavingsQuery, userId: string | null): Promise<PageResponseDto<SavingsListItemDto>> {
    const params = [q.term ?? null, q.banks?.length ? q.banks : null];
    const rows: SavingsListRow[] = await this.ds.query(
      `SELECT p.id, p.bank_name AS "bankName", p.fin_product_name AS "name",
              MAX(o.max_rate) AS "topRate", MAX(o.base_rate) AS "baseRate",
              to_char(p.tax_free_until, 'YYYY-MM-DD') AS "taxFreeUntil", p.gov_matching AS "govMatching",
              EXISTS (SELECT 1 FROM bookmarks b WHERE b.product_id = p.id AND b.user_id = $4) AS bookmarked
       FROM savings_products p
       JOIN savings_options o ON o.product_id = p.id
       WHERE ${FILTER}
       GROUP BY p.id
       ORDER BY "topRate" DESC NULLS LAST, p.id
       LIMIT 20 OFFSET $3`,
      [...params, (q.page - 1) * 20, userId],
    );
    const [{ count }]: { count: string }[] = await this.ds.query(
      `SELECT COUNT(DISTINCT p.id) AS count
       FROM savings_products p
       JOIN savings_options o ON o.product_id = p.id
       WHERE ${FILTER}`,
      params,
    );
    return PageResponseDto.of(
      rows.map((r) => SavingsListItemDto.from(r)),
      Number(count),
      q.page,
    );
  }

  // 왼쪽 필터에 보여줄 은행 이름 전체
  async banks(): Promise<BankListDto> {
    const rows: { bankName: string }[] = await this.ds.query(
      `SELECT DISTINCT bank_name AS "bankName" FROM savings_products WHERE is_active ORDER BY bank_name`,
    );
    return { banks: rows.map((r) => r.bankName) };
  }

  // 같은 기간에서 최고 금리가 높은 다른 적금 3개
  async similar(id: string, term: number): Promise<SavingsListItemDto[]> {
    const rows: SavingsListRow[] = await this.ds.query(
      `SELECT p.id, p.bank_name AS "bankName", p.fin_product_name AS "name",
              MAX(o.max_rate) AS "topRate", MAX(o.base_rate) AS "baseRate",
              to_char(p.tax_free_until, 'YYYY-MM-DD') AS "taxFreeUntil", p.gov_matching AS "govMatching", false AS bookmarked
       FROM savings_products p
       JOIN savings_options o ON o.product_id = p.id
       WHERE p.is_active AND o.save_term = $2 AND p.id <> $1
       GROUP BY p.id
       ORDER BY "topRate" DESC NULLS LAST, p.id
       LIMIT 3`,
      [id, term],
    );
    return rows.map((r) => SavingsListItemDto.from(r));
  }

  // 상품 이름이 들어간 게시글 (게시글과 상품을 따로 연결하지 않고 이름으로 찾기)
  async relatedPosts(id: string): Promise<PostLinkDto[]> {
    const product = await this.productRepo.findOneBy({ id: Number(id) });
    if (!product) throw new NotFoundException('없는 상품이에요');
    // %, _는 LIKE에서 특수 문자라 글자 그대로 찾도록 앞에 \를 붙임
    const kw = `%${product.finProductName.replace(/[\\%_]/g, '\\$&')}%`;
    return this.ds.query(
      `SELECT id::text AS id, title, like_count AS "likeCount"
       FROM user_posts
       WHERE title ILIKE $1 OR content ILIKE $1
       ORDER BY like_count DESC, id DESC
       LIMIT 3`,
      [kw],
    );
  }

  async get(id: string, userId: string | null): Promise<SavingsDetailDto> {
    const product = await this.productRepo.findOneBy({ id: Number(id) });
    if (!product) throw new NotFoundException('없는 상품이에요');
    const options = await this.optionRepo.find({
      where: { productId: product.id },
      order: { saveTerm: 'ASC', rsrvType: 'ASC', intrRateType: 'ASC' },
    });
    const bookmarked = userId ? await this.bookmarkRepo.existsBy({ userId, productId: product.id }) : false;
    return SavingsDetailDto.from(product, options, bookmarked);
  }

  async bookmark(userId: string, id: string): Promise<void> {
    await this.ds.query(
      `INSERT INTO bookmarks (user_id, product_id) VALUES ($1, $2)
       ON CONFLICT (user_id, product_id) DO NOTHING`,
      [userId, id],
    );
  }

  async unbookmark(userId: string, id: string): Promise<void> {
    await this.bookmarkRepo.delete({ userId, productId: Number(id) });
  }

  async myBookmarks(userId: string): Promise<BookmarkItemDto[]> {
    const rows: BookmarkRow[] = await this.ds.query(
      `SELECT p.id AS "productId", p.bank_name AS "bankName", p.fin_product_name AS "name",
              p.is_active AS "isActive", b.created_at AS "bookmarkedAt",
              (SELECT MAX(COALESCE(o.max_rate, o.base_rate))::float FROM savings_options o
               WHERE o.product_id = p.id AND o.save_term = 12) AS "topRate"
       FROM bookmarks b
       JOIN savings_products p ON p.id = b.product_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId],
    );
    return rows.map((r) => BookmarkItemDto.from(r));
  }
}
