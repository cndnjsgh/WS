import { IsIn } from 'class-validator';

export class ProviderParamDto {
  @IsIn(['google', 'kakao'])
  provider: 'google' | 'kakao';
}
