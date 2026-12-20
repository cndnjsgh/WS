import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { SavingsProduct } from './savings-product.entity';
import { SavingsOption } from './savings-option.entity';
import { classifyTargets } from './recommend/target-classifier';
import { parsePreferences } from './recommend/preference-parser';

// 금감원 API 응답 한 줄 (필요한 필드만)
export type FssBase = {
  fin_co_no: string;
  fin_prdt_cd: string;
  kor_co_nm: string;
  fin_prdt_nm: string;
  join_way?: string | null;
  join_deny: string | number;
  join_member?: string | null;
  spcl_cnd?: string | null;
  max_limit?: string | number | null;
  dcls_strt_day?: string | null;
  dcls_end_day?: string | null;
};

export type FssOption = {
  fin_co_no: string;
  fin_prdt_cd: string;
  save_trm: string | number;
  rsrv_type: string;
  intr_rate_type: string;
  intr_rate?: string | number | null;
  intr_rate2?: string | number | null;
};

// '20261201' → '2026-12-01'
const toDate = (v: string | null | undefined) => (v ? `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}` : null);

// 빈 값은 0이 아니라 NULL
const toNumeric = (v: string | number | null | undefined) => (v === null || v === undefined || v === '' ? null : String(v));

export function toProduct(b: FssBase, finGroup: string): QueryDeepPartialEntity<SavingsProduct> {
  return {
    finCoNo: b.fin_co_no,
    finProductCode: b.fin_prdt_cd,
    bankName: b.kor_co_nm,
    finProductName: b.fin_prdt_nm,
    signupWay: b.join_way ?? null,
    signupEligibility: Number(b.join_deny),
    signupMember: b.join_member ?? null,
    preferentialCondition: b.spcl_cnd ?? null,
    maxLimit: toNumeric(b.max_limit),
    startDay: toDate(b.dcls_strt_day)!,
    endDay: toDate(b.dcls_end_day),
    isActive: true,
    source: 'fss',
    finGroup,
    targets: classifyTargets(b.join_member, Number(b.join_deny)),
    preferences: parsePreferences(b.spcl_cnd),
  };
}

export function toOption(o: FssOption, productId: number): QueryDeepPartialEntity<SavingsOption> {
  return {
    productId,
    saveTerm: Number(o.save_trm),
    rsrvType: o.rsrv_type,
    intrRateType: o.intr_rate_type,
    baseRate: toNumeric(o.intr_rate),
    maxRate: toNumeric(o.intr_rate2),
  };
}
