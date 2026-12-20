import { SavingsProduct } from '../savings-product.entity';
import { SavingsOption } from '../savings-option.entity';
import { JOIN_DENY } from '../labels';
import { SavingsOptionDto } from './savings-option.dto';
import type { PreferenceItem } from '../recommend/preference-parser';
import { isTaxFree } from '../tax-free';

export class SavingsDetailDto {
  id: number;
  bankName: string;
  name: string;
  finGroup: '1금융권' | '2금융권';
  signupWay: string | null;
  signupEligibility: string;
  signupMember: string | null;
  preferentialCondition: string | null;
  preferences: PreferenceItem[];
  maxLimit: number | null;
  startDay: string;
  endDay: string | null;
  isActive: boolean;
  manual: boolean; // WS가 직접 등록한 상품 (공시 아님)
  taxFree: boolean;
  govMatching: boolean;
  note: string | null;
  bookmarked: boolean;
  options: SavingsOptionDto[];

  static from(p: SavingsProduct, options: SavingsOption[], bookmarked: boolean): SavingsDetailDto {
    return {
      id: p.id,
      bankName: p.bankName,
      name: p.finProductName,
      finGroup: p.finGroup === '030300' ? '2금융권' : '1금융권',
      signupWay: p.signupWay,
      signupEligibility: JOIN_DENY[p.signupEligibility] ?? '알 수 없음',
      signupMember: p.signupMember,
      preferentialCondition: p.preferentialCondition,
      preferences: p.preferences,
      maxLimit: p.maxLimit === null ? null : Number(p.maxLimit),
      startDay: p.startDay,
      endDay: p.endDay,
      isActive: p.isActive,
      manual: p.source === 'manual',
      taxFree: isTaxFree(p.taxFreeUntil),
      govMatching: p.govMatching,
      note: p.note,
      bookmarked,
      options: options.map((o) => SavingsOptionDto.from(o)),
    };
  }
}
