import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { SavingsOption } from './savings-option.entity';
import type { PreferenceItem } from './recommend/preference-parser';

@Entity('savings_products')
export class SavingsProduct {
  @PrimaryGeneratedColumn('identity', { type: 'int', generatedIdentity: 'BY DEFAULT' })
  id: number;

  // 금융회사 코드: 저축은행끼리 상품 코드가 겹쳐서 (fin_co_no, fin_product_code)로 상품을 구분
  @Column({ name: 'fin_co_no', type: 'varchar', length: 20 })
  finCoNo: string;

  @Column({ name: 'fin_product_code', type: 'varchar', length: 50 })
  finProductCode: string;

  @Column({ name: 'bank_name', type: 'varchar', length: 50 })
  bankName: string;

  @Column({ name: 'fin_product_name', type: 'varchar', length: 255 })
  finProductName: string;

  @Column({ name: 'signup_way', type: 'varchar', length: 255, nullable: true })
  signupWay: string | null;

  @Column({ name: 'signup_eligibility', type: 'int' })
  signupEligibility: number;

  @Column({ name: 'signup_member', type: 'text', nullable: true })
  signupMember: string | null;

  @Column({ name: 'preferential_condition', type: 'text', nullable: true })
  preferentialCondition: string | null;

  @Column({ name: 'max_limit', type: 'bigint', nullable: true })
  maxLimit: string | null;

  @Column({ name: 'start_day', type: 'date' })
  startDay: string;

  @Column({ name: 'end_day', type: 'date', nullable: true })
  endDay: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  // 020000 은행(1금융권), 030300 저축은행(2금융권)
  @Column({ name: 'fin_group', type: 'varchar', length: 6, default: '020000' })
  finGroup: string;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  targets: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  preferences: PreferenceItem[];

  // 'fss' 금감원 공시 동기화 / 'manual' 직접 등록 (동기화가 건드리지 않음)
  @Column({ type: 'varchar', length: 10, default: 'fss' })
  source: 'fss' | 'manual';

  // 이 날짜까지 가입하면 비과세 (NULL이면 일반 과세)
  @Column({ name: 'tax_free_until', type: 'date', nullable: true })
  taxFreeUntil: string | null;

  @Column({ name: 'gov_matching', type: 'boolean', default: false })
  govMatching: boolean;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @OneToMany(() => SavingsOption, (option) => option.product)
  options: SavingsOption[];
}
