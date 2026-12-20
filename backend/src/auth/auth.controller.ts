import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { randomBytes } from 'crypto';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { OAuthCallbackQuery } from './dto/oauth-callback.query';
import { OAuthStartQuery } from './dto/oauth-start.query';
import { ProviderParamDto } from './dto/provider-param.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import { User } from '../users/user.entity';
import { MeResponseDto } from './dto/me-response.dto';
import { SignupDto } from './dto/signup.dto';
import { OAuthProvider } from './providers/oauth-provider';
import { GoogleProvider } from './providers/google.provider';
import { KakaoProvider } from './providers/kakao.provider';

@Controller('auth')
export class AuthController {
  private providers: Record<'google' | 'kakao', OAuthProvider>;

  constructor(
    private auth: AuthService,
    google: GoogleProvider,
    kakao: KakaoProvider,
  ) {
    this.providers = { google, kakao };
  }

  // 주의: GET 'me'는 GET ':provider'보다 위에 있어야 함 ('me'가 provider로 잡히지 않게)
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() me: User): MeResponseDto {
    return MeResponseDto.from(me);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('signup')
  signup(
    @Body() dto: SignupDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<MeResponseDto> {
    return this.auth.signup(req, res, dto.nickname);
  }

  @Post('refresh')
  @HttpCode(204)
  refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    return this.auth.refresh(req, res);
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    return this.auth.logout(req, res);
  }

  // 소셜 로그인 시작 (구글·카카오 공통). purpose: login(기본) / link(계정 연결) / withdraw(탈퇴 재인증)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Get(':provider')
  async start(
    @Param() { provider }: ProviderParamDto,
    @Query() { purpose }: OAuthStartQuery,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    // 연결·탈퇴는 로그인한 상태에서만
    if (purpose !== 'login' && !(await this.auth.currentUser(req))) return res.redirect('/login');

    const state = randomBytes(16).toString('hex');
    res.cookie('oauth_state', `${state}.${purpose}`, { httpOnly: true, sameSite: 'lax', maxAge: 5 * 60 * 1000 });
    res.redirect(this.providers[provider].authUrl(state));
  }

  @Get(':provider/callback')
  async callback(
    @Param() { provider }: ProviderParamDto,
    @Query() q: OAuthCallbackQuery,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const [savedState, purpose] = String(req.cookies['oauth_state'] ?? '').split('.');
    res.clearCookie('oauth_state');
    if (!savedState || savedState !== q.state) throw new UnauthorizedException('잘못된 로그인 요청이에요');

    // 소셜 화면에서 취소: 로그인이면 로그인 화면으로, 연결·탈퇴면 마이페이지로
    if (q.error || !q.code) {
      const back = { link: '/me/accounts', withdraw: '/me/withdraw' }[purpose as 'link' | 'withdraw'] ?? '/login';
      return res.redirect(`${back}?error=cancelled`);
    }

    const p = this.providers[provider];
    const profile = await p.getProfile(q.code);
    if (purpose === 'link') return this.auth.link(req, res, p.name, profile);
    if (purpose === 'withdraw') return this.auth.withdraw(req, res, p, profile);
    return this.auth.loginOrSignup(res, p.name, profile.id, profile.email);
  }
}
