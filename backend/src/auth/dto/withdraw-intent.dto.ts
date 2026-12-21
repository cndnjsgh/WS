import { Equals } from 'class-validator';

export class WithdrawIntentDto {
  @Equals('탈퇴합니다', { message: '탈퇴합니다를 정확히 입력해주세요' })
  confirm: string;
}
