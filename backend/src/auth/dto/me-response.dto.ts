import { User } from '../../users/user.entity';

export class MeResponseDto {
  id: string;
  nickname: string;
  email: string | null;
  role: string;

  static from(user: User): MeResponseDto {
    return {
      id: user.id,
      nickname: user.nickname!,
      email: user.email,
      role: user.role,
    };
  }
}
