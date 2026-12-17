import { Controller, Get, Req, Res, Query, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { OAuthCallbackQuery } from './dto/oauth-callback.query';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService, private config: ConfigService) {}

  @Get('google')
  googleStart(@Res() res: Response) {
    const state = randomBytes(16).toString('hex');
    res.cookie('oauth_state', state, { httpOnly: true, sameSite: 'lax', maxAge: 5 * 60 * 1000 });

    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id', this.config.get('GOOGLE_CLIENT_ID')!);
    url.searchParams.set('redirect_uri', this.config.get('GOOGLE_REDIRECT_URI')!);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    res.redirect(url.toString());
  }

  @Get('google/callback')
  async googleCallback(@Query() q: OAuthCallbackQuery, @Req() req: Request, @Res() res: Response) {
    const saved = req.cookies['oauth_state'];
    res.clearCookie('oauth_state');
    if (!saved || saved !== q.state) throw new UnauthorizedException('잘못된 로그인 요청이에요');

    // 사용자가 구글 화면에서 취소하면 code 없이 error만 옴
    if (q.error || !q.code) return res.redirect('/login?error=cancelled');

    const profile = await this.auth.getGoogleProfile(q.code);
    await this.auth.loginOrSignup(res, 'GOOGLE', profile.id, profile.email);
  }
}