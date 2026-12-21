import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { LikesModule } from '../likes/likes.module';
import { CommentsModule } from '../comments/comments.module';
import { InfoPost } from './info-post.entity';
import { InfoPostsController } from './info-posts.controller';
import { InfoPostsService } from './info-posts.service';
import { InfoCollectService } from './info-collect.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([InfoPost]),
    AuthModule,
    LikesModule,
    CommentsModule,
  ],
  controllers: [InfoPostsController],
  providers: [InfoPostsService, InfoCollectService],
})
export class InfoPostsModule {}
