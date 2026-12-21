import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SavingsProduct } from './savings-product.entity';

@Entity('savings_options')
export class SavingsOption {
  @PrimaryGeneratedColumn('identity', {
    type: 'int',
    generatedIdentity: 'BY DEFAULT',
  })
  id: number;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @ManyToOne(() => SavingsProduct, (product) => product.options)
  @JoinColumn({ name: 'product_id' })
  product: SavingsProduct;

  @Column({ name: 'save_term', type: 'int' })
  saveTerm: number;

  @Column({ name: 'rsrv_type', type: 'char', length: 1 })
  rsrvType: string;

  @Column({ name: 'intr_rate_type', type: 'char', length: 1 })
  intrRateType: string;

  @Column({
    name: 'base_rate',
    type: 'numeric',
    precision: 6,
    scale: 4,
    nullable: true,
  })
  baseRate: string | null;

  @Column({
    name: 'max_rate',
    type: 'numeric',
    precision: 6,
    scale: 4,
    nullable: true,
  })
  maxRate: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
