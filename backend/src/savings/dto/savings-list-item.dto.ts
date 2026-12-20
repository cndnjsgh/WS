import { toRate } from './rate';

export type SavingsListRow = {
  id: number;
  bankName: string;
  name: string;
  topRate: string | null;
  baseRate: string | null;
  bookmarked: boolean;
};

export class SavingsListItemDto {
  id: number;
  bankName: string;
  name: string;
  topRate: number | null;
  baseRate: number | null;
  bookmarked: boolean;

  static from(row: SavingsListRow): SavingsListItemDto {
    return {
      id: row.id,
      bankName: row.bankName,
      name: row.name,
      topRate: toRate(row.topRate),
      baseRate: toRate(row.baseRate),
      bookmarked: row.bookmarked,
    };
  }
}

export class BankListDto {
  banks: string[];
}
