import { toRate } from './rate';
import { isTaxFree } from '../tax-free';

export type SavingsListRow = {
  id: number;
  bankName: string;
  name: string;
  topRate: string | null;
  baseRate: string | null;
  bookmarked: boolean;
  taxFreeUntil: string | null;
  govMatching: boolean;
};

export class SavingsListItemDto {
  id: number;
  bankName: string;
  name: string;
  topRate: number | null;
  baseRate: number | null;
  bookmarked: boolean;
  taxFree: boolean;
  govMatching: boolean;

  static from(row: SavingsListRow): SavingsListItemDto {
    return {
      id: row.id,
      bankName: row.bankName,
      name: row.name,
      topRate: toRate(row.topRate),
      baseRate: toRate(row.baseRate),
      bookmarked: row.bookmarked,
      taxFree: isTaxFree(row.taxFreeUntil),
      govMatching: row.govMatching,
    };
  }
}

export class BankListDto {
  banks: string[];
}
