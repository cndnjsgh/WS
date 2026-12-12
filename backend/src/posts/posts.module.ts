import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserPost } from './user-post.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserPost])],
})
export class PostsModule {}
