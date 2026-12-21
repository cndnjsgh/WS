import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  RecommendSavingsQuery,
  RecommendSort,
} from '../dto/recommend-savings.query';
import {
  RecommendItemDto,
  RecommendResponseDto,
  RecommendRow,
} from '../dto/recommend-item.dto';

type Sorter = (a: RecommendItemDto, b: RecommendItemDto) => number;

const SORTERS: Record<RecommendSort, Sorter> = {
  total: (a, b) => b.afterTaxInterest - a.afterTaxInterest,
  base: (a, b) =>
    b.baseRate - a.baseRate || b.afterTaxInterest - a.afterTaxInterest,
  recent: (a, b) =>
    b.startDay.localeCompare(a.startDay) ||
    b.afterTaxInterest - a.afterTaxInterest,
};

@Injectable()
export class RecommendService {
  constructor(private ds: DataSource) {}

  async recommend(q: RecommendSavingsQuery): Promise<RecommendResponseDto> {
    const rows: RecommendRow[] = await this.ds.query(
      `SELECT p.id AS "productId", p.bank_name AS "bankName", p.fin_product_name AS "name",
              p.fin_group AS "finGroup", p.signup_way AS "signupWay", p.signup_member AS "signupMember",
              p.preferential_condition AS "preferentialCondition", p.max_limit AS "maxLimit",
              to_char(p.start_day, 'YYYY-MM-DD') AS "startDay",
              to_char(p.end_day, 'YYYY-MM-DD') AS "endDay",
              p.preferences,
              to_char(p.tax_free_until, 'YYYY-MM-DD') AS "taxFreeUntil", p.gov_matching AS "govMatching", p.note,
              o.rsrv_type AS "rsrvType", o.intr_rate_type AS "intrRateType",
              o.base_rate AS "baseRate", o.max_rate AS "maxRate"
       FROM savings_products p
       JOIN savings_options o ON o.product_id = p.id
       WHERE p.is_active
         AND o.save_term = $1
         AND o.base_rate IS NOT NULL
         AND ($2::text[] IS NULL OR o.rsrv_type::text = ANY($2::text[]))
         AND ($3::text[] IS NULL OR p.targets && $3::text[])
         AND ($4::text[] IS NULL OR p.fin_group = ANY($4::text[]))`,
      [
        q.term,
        q.rsrvTypes?.length ? q.rsrvTypes : null,
        q.targets?.length ? q.targets : null,
        q.finGroups?.length ? q.finGroups : null,
      ],
    );

    const best = new Map<number, RecommendItemDto>();
    const overLimit = new Set<number>();
    for (const row of rows) {
      if (row.maxLimit !== null && q.monthly > Number(row.maxLimit)) {
        overLimit.add(row.productId);
        continue;
      }
      const item = RecommendItemDto.from(row, q.monthly, q.term);
      const prev = best.get(item.productId);
      if (!prev || item.afterTaxInterest > prev.afterTaxInterest)
        best.set(item.productId, item);
    }

    const items = [...best.values()].sort(SORTERS[q.sort]);
    items.forEach((item, i) => (item.rank = i + 1));
    return { items, excludedByLimit: overLimit.size };
  }
}
