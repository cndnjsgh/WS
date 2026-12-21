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
import { WithdrawIntentDto } from './dto/withdraw-intent.dto';
import { OAuthProvider } from './providers/oauth-provider';
import { GoogleProvider } from './providers/google.provider';
import { KakaoProvider } from './providers/kakao.provider';

const WITHDRAW_INTENT = 'withdraw_intent';
const secure = () => process.env.NODE_ENV === 'production';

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
  refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    return this.auth.refresh(req, res);
  }

  @Post('logout')
  @HttpCode(204)
  logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    return this.auth.logout(req, res);
  }

  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('withdraw-intent')
  @HttpCode(204)
  withdrawIntent(
    @Body() _dto: WithdrawIntentDto,
    @Res({ passthrough: true }) res: Response,
  ): void {
    res.cookie(WITHDRAW_INTENT, randomBytes(16).toString('hex'), {
      httpOnly: true,
      sameSite: 'lax',
      secure: secure(),
      path: '/api/auth',
      maxAge: 5 * 60 * 1000,
    });
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Get(':provider')
  async start(
    @Param() { provider }: ProviderParamDto,
    @Query() { purpose }: OAuthStartQuery,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    if (purpose !== 'login' && !(await this.auth.currentUser(req)))
      return res.redirect('/login');
    if (purpose === 'withdraw' && !req.cookies?.[WITHDRAW_INTENT])
      return res.redirect('/me/withdraw?error=confirm_required');

    const state = randomBytes(16).toString('hex');
    res.cookie('oauth_state', `${state}.${purpose}`, {
      httpOnly: true,
      sameSite: 'lax',
      secure: secure(),
      maxAge: 5 * 60 * 1000,
    });
    res.redirect(
      this.providers[provider].authUrl(state, purpose === 'withdraw'),
    );
  }

  @Get(':provider/callback')
  async callback(
    @Param() { provider }: ProviderParamDto,
    @Query() q: OAuthCallbackQuery,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const [savedState, purpose] = String(
      req.cookies['oauth_state'] ?? '',
    ).split('.');
    res.clearCookie('oauth_state');
    if (!savedState || savedState !== q.state)
      throw new UnauthorizedException('잘못된 로그인 요청이에요');

    if (q.error || !q.code) {
      const back =
        { link: '/me/accounts', withdraw: '/me/withdraw' }[
          purpose as 'link' | 'withdraw'
        ] ?? '/login';
      return res.redirect(`${back}?error=cancelled`);
    }

    const p = this.providers[provider];
    const profile = await p.getProfile(q.code);
    if (purpose === 'link') return this.auth.link(req, res, p.name, profile);
    if (purpose === 'withdraw') {
      const intended = Boolean(req.cookies?.[WITHDRAW_INTENT]);
      res.clearCookie(WITHDRAW_INTENT, { path: '/api/auth' });
      if (!intended) return res.redirect('/me/withdraw?error=confirm_required');
      return this.auth.withdraw(req, res, p, profile);
    }
    return this.auth.loginOrSignup(res, p.name, profile.id, profile.email);
  }
}
