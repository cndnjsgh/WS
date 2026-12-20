import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostLike } from './post-like.entity';
import { AuthModule } from '../auth/auth.module';
import { LikesController } from './likes.controller';
import { LikesService } from './likes.service';
import { LikesAdminController } from './likes-admin.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PostLike]), AuthModule],
  controllers: [LikesController, LikesAdminController],
  providers: [LikesService],
  exports: [LikesService],
})
export class LikesModule {}
