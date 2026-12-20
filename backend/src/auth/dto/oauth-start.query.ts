import { IsIn, IsOptional } from 'class-validator';

export class OAuthStartQuery {
  @IsOptional()
  @IsIn(['login', 'link', 'withdraw'])
  purpose: 'login' | 'link' | 'withdraw' = 'login';
}
