import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InfoPost } from './info-post.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InfoPost])],
})
export class InfoPostsModule {}
