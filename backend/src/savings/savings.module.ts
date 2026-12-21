import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { SavingsProduct } from './savings-product.entity';
import { SavingsOption } from './savings-option.entity';
import { Bookmark } from './bookmark.entity';
import { SavingsController } from './savings.controller';
import { SavingsService } from './savings.service';
import { SavingsSyncService } from './savings-sync.service';
import { RecommendService } from './recommend/recommend.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SavingsProduct, SavingsOption, Bookmark]),
    AuthModule,
  ],
  controllers: [SavingsController],
  providers: [SavingsService, SavingsSyncService, RecommendService],
  exports: [RecommendService],
})
export class SavingsModule {}
