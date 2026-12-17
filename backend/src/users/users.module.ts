import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserAuth } from './user-auth.entity';
import { RefreshToken } from './refresh-token.entity';
import { UsersController } from './users.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserAuth, RefreshToken])],
  controllers: [UsersController],
})
export class UsersModule {}
