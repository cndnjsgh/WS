import { UserAuth } from '../../users/user-auth.entity';

export class LinkedAuthDto {
  provider: 'GOOGLE' | 'KAKAO' | 'NAVER';
  linkedAt: Date;
  lastLoginAt: Date | null;

  static from(a: UserAuth): LinkedAuthDto {
    return {
      provider: a.provider as LinkedAuthDto['provider'],
      linkedAt: a.createdAt,
      lastLoginAt: a.lastLoginAt,
    };
  }
}
