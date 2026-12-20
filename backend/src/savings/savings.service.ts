import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PageResponseDto } from '../common/dto/page-response.dto';
import { SavingsProduct } from './savings-product.entity';
import { SavingsOption } from './savings-option.entity';
import { Bookmark } from './bookmark.entity';
import { ListSavingsQuery } from './dto/list-savings.query';
import { SavingsListItemDto, SavingsListRow } from './dto/savings-list-item.dto';
import { SavingsDetailDto } from './dto/savings-detail.dto';
import { BookmarkItemDto, BookmarkRow } from './dto/bookmark-item.dto';

// 목록과 개수 쿼리가 같이 쓰는 조건 (고정 문자열이라 안전, 값은 $1, $2로만)
const FILTER = `p.is_active
  AND ($1::int IS NULL OR o.save_term = $1)
  AND ($2::text IS NULL OR p.bank_name = $2)`;

@Injectable()
export class SavingsService {
  constructor(
    private ds: DataSource,
    @InjectRepository(SavingsProduct) private productRepo: Repository<SavingsProduct>,
    @InjectRepository(SavingsOption) private optionRepo: Repository<SavingsOption>,
    @InjectRepository(Bookmark) private bookmarkRepo: Repository<Bookmark>,
  ) {}

  async list(q: ListSavingsQuery): Promise<PageResponseDto<SavingsListItemDto>> {
    const params = [q.term ?? null, q.bank || null];
    const rows: SavingsListRow[] = await this.ds.query(
      `SELECT p.id, p.bank_name AS "bankName", p.fin_product_name AS "name",
              MAX(o.max_rate) AS "topRate"
       FROM savings_products p
       JOIN savings_options o ON o.product_id = p.id
       WHERE ${FILTER}
       GROUP BY p.id
       ORDER BY "topRate" DESC NULLS LAST, p.id
       LIMIT 20 OFFSET $3`,
      [...params, (q.page - 1) * 20],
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
              p.is_active AS "isActive", b.created_at AS "bookmarkedAt"
       FROM bookmarks b
       JOIN savings_products p ON p.id = b.product_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId],
    );
    return rows.map((r) => BookmarkItemDto.from(r));
  }
}
