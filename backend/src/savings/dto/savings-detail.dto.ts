import { SavingsProduct } from '../savings-product.entity';
import { SavingsOption } from '../savings-option.entity';
import { JOIN_DENY } from '../labels';
import { SavingsOptionDto } from './savings-option.dto';

export class SavingsDetailDto {
  id: number;
  bankName: string;
  name: string;
  signupWay: string | null;
  signupEligibility: string;
  signupMember: string | null;
  preferentialCondition: string | null;
  maxLimit: number | null;
  startDay: string;
  endDay: string | null;
  isActive: boolean;
  bookmarked: boolean;
  options: SavingsOptionDto[];

  static from(p: SavingsProduct, options: SavingsOption[], bookmarked: boolean): SavingsDetailDto {
    return {
      id: p.id,
      bankName: p.bankName,
      name: p.finProductName,
      signupWay: p.signupWay,
      signupEligibility: JOIN_DENY[p.signupEligibility] ?? '알 수 없음',
      signupMember: p.signupMember,
      preferentialCondition: p.preferentialCondition,
      maxLimit: p.maxLimit === null ? null : Number(p.maxLimit),
      startDay: p.startDay,
      endDay: p.endDay,
      isActive: p.isActive,
      bookmarked,
      options: options.map((o) => SavingsOptionDto.from(o)),
    };
  }
}
