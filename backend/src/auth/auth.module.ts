import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from '../users/refresh-token.entity';
import { UserAuth } from '../users/user-auth.entity';
import { User } from '../users/user.entity';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from './jwt-auth.guard';
import { OptionalAuthGuard } from './optional-auth.guard';
import { MeController } from './me.controller';
import { GoogleProvider } from './providers/google.provider';
import { KakaoProvider } from './providers/kakao.provider';
import { Bookmark } from '../savings/bookmark.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, UserAuth, RefreshToken, Bookmark]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret || secret.length < 32) {
          throw new Error('JWT_SECRET은 32자 이상의 무작위 문자열이어야 해요');
        }
        return { secret };
      },
    }),
  ],
  controllers: [AuthController, MeController],
  providers: [
    AuthService,
    JwtAuthGuard,
    OptionalAuthGuard,
    GoogleProvider,
    KakaoProvider,
  ],
  exports: [JwtModule, TypeOrmModule, JwtAuthGuard, OptionalAuthGuard],
})
export class AuthModule {}
