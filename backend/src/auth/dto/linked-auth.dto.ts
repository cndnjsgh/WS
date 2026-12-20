import { UserAuth } from '../../users/user-auth.entity';

// 소셜 회원 ID는 프론트에 필요 없으므로 내보내지 않음
export class LinkedAuthDto {
  provider: 'GOOGLE' | 'KAKAO' | 'NAVER';
  linkedAt: Date;
  lastLoginAt: Date | null;

  static from(a: UserAuth): LinkedAuthDto {
    return { provider: a.provider as LinkedAuthDto['provider'], linkedAt: a.createdAt, lastLoginAt: a.lastLoginAt };
  }
}
