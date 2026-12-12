import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SavingsProduct } from './savings-product.entity';
import { SavingsOption } from './savings-option.entity';
import { Bookmark } from './bookmark.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SavingsProduct, SavingsOption, Bookmark])],
})
export class SavingsModule {}
