import { Controller, Get, Req, Res, Query, UnauthorizedException, UseGuards, Post, Body, HttpCode } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { OAuthCallbackQuery } from './dto/oauth-callback.query';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import { User } from '../users/user.entity';
import { MeResponseDto } from './dto/me-response.dto';
import { SignupDto } from './dto/signup.dto';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService, private config: ConfigService) { }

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

    if (q.error || !q.code) return res.redirect('/login?error=cancelled');

    const profile = await this.auth.getGoogleProfile(q.code);
    await this.auth.loginOrSignup(res, 'GOOGLE', profile.id, profile.email);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() me: User): MeResponseDto {
    return MeResponseDto.from(me);
  }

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
}