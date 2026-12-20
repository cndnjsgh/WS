import { SavingsOption } from '../savings-option.entity';
import { INTR_RATE_TYPE, RSRV_TYPE } from '../labels';
import { toRate } from './rate';

export class SavingsOptionDto {
  saveTerm: number;
  rsrvType: string;
  rsrvTypeName: string;
  intrRateType: string;
  intrRateTypeName: string;
  baseRate: number | null;
  maxRate: number | null;

  static from(o: SavingsOption): SavingsOptionDto {
    return {
      saveTerm: o.saveTerm,
      rsrvType: o.rsrvType,
      rsrvTypeName: RSRV_TYPE[o.rsrvType] ?? o.rsrvType,
      intrRateType: o.intrRateType,
      intrRateTypeName: INTR_RATE_TYPE[o.intrRateType] ?? o.intrRateType,
      baseRate: toRate(o.baseRate),
      maxRate: toRate(o.maxRate),
    };
  }
}
