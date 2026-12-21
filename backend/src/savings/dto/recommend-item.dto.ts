import type { PreferenceItem } from '../recommend/preference-parser';
import { calcMaturity } from '../recommend/interest';
import { INTR_RATE_TYPE, RSRV_TYPE } from '../labels';
import { isTaxFree } from '../tax-free';

export type RecommendRow = {
  productId: number;
  bankName: string;
  name: string;
  finGroup: string;
  signupWay: string | null;
  signupMember: string | null;
  preferentialCondition: string | null;
  maxLimit: string | null;
  startDay: string;
  endDay: string | null;
  preferences: PreferenceItem[];
  rsrvType: 'S' | 'F';
  intrRateType: 'S' | 'M';
  baseRate: string;
  maxRate: string | null;
  taxFreeUntil: string | null;
  govMatching: boolean;
  note: string | null;
};

export class RecommendItemDto {
  rank: number;
  productId: number;
  bankName: string;
  finGroup: '1금융권' | '2금융권';
  name: string;
  signupWay: string | null;
  signupMember: string | null;
  preferentialCondition: string | null;
  maxLimit: number | null;
  startDay: string;
  endDay: string | null;
  rsrvType: 'S' | 'F';
  rsrvTypeName: string;
  intrRateType: 'S' | 'M';
  intrRateTypeName: string;
  baseRate: number;
  maxRate: number;
  preferences: PreferenceItem[];
  taxFree: boolean;
  govMatching: boolean;
  note: string | null;
  principal: number;
  interest: number;
  afterTaxInterest: number;

  static from(
    r: RecommendRow,
    monthly: number,
    term: number,
  ): RecommendItemDto {
    const baseRate = Number(r.baseRate);
    const maxRate =
      r.maxRate === null ? baseRate : Math.max(Number(r.maxRate), baseRate);
    const taxFree = isTaxFree(r.taxFreeUntil);
    return {
      rank: 0,
      productId: r.productId,
      bankName: r.bankName,
      finGroup: r.finGroup === '030300' ? '2금융권' : '1금융권',
      name: r.name,
      signupWay: r.signupWay,
      signupMember: r.signupMember,
      preferentialCondition: r.preferentialCondition,
      maxLimit: r.maxLimit === null ? null : Number(r.maxLimit),
      startDay: r.startDay,
      endDay: r.endDay,
      rsrvType: r.rsrvType,
      rsrvTypeName: RSRV_TYPE[r.rsrvType] ?? r.rsrvType,
      intrRateType: r.intrRateType,
      intrRateTypeName: INTR_RATE_TYPE[r.intrRateType] ?? r.intrRateType,
      baseRate,
      maxRate,
      preferences: r.preferences,
      taxFree,
      govMatching: r.govMatching,
      note: r.note,
      ...calcMaturity(monthly, term, baseRate, r.intrRateType, taxFree),
    };
  }
}

export class RecommendResponseDto {
  items: RecommendItemDto[];
  excludedByLimit: number;
}
