import { toRate } from './rate';

export type SavingsListRow = { id: number; bankName: string; name: string; topRate: string | null };

export class SavingsListItemDto {
  id: number;
  bankName: string;
  name: string;
  topRate: number | null;

  static from(row: SavingsListRow): SavingsListItemDto {
    return { id: row.id, bankName: row.bankName, name: row.name, topRate: toRate(row.topRate) };
  }
}
