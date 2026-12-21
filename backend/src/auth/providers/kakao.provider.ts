import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuthProfile, OAuthProvider } from './oauth-provider';

type KakaoMe = {
  id: number;
  kakao_account?: {
    email?: string;
    is_email_valid?: boolean;
    is_email_verified?: boolean;
  };
};

@Injectable()
export class KakaoProvider implements OAuthProvider {
  name = 'KAKAO' as const;
  private readonly logger = new Logger(KakaoProvider.name);
  constructor(private config: ConfigService) {}

  authUrl(state: string, reauth = false) {
    const url = new URL('https://kauth.kakao.com/oauth/authorize');
    url.searchParams.set('client_id', this.config.get('KAKAO_CLIENT_ID')!);
    url.searchParams.set(
      'redirect_uri',
      this.config.get('KAKAO_REDIRECT_URI')!,
    );
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('state', state);
    if (reauth) url.searchParams.set('prompt', 'login');
    return url.toString();
  }

  async getProfile(code: string): Promise<OAuthProfile> {
    const tokenRes = await fetch('https://kauth.kakao.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.config.get('KAKAO_CLIENT_ID')!,
        client_secret: this.config.get('KAKAO_CLIENT_SECRET')!,
        redirect_uri: this.config.get('KAKAO_REDIRECT_URI')!,
        code,
      }),
    });
    if (!tokenRes.ok)
      throw new UnauthorizedException('카카오 로그인에 실패했어요');
    const { access_token } = (await tokenRes.json()) as {
      access_token: string;
    };

    const meRes = await fetch('https://kapi.kakao.com/v2/user/me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    if (!meRes.ok)
      throw new UnauthorizedException('카카오 로그인에 실패했어요');
    const me = (await meRes.json()) as KakaoMe;
    const account = me.kakao_account ?? {};
    return {
      id: String(me.id),
      email:
        account.is_email_verified && account.is_email_valid !== false
          ? (account.email ?? null)
          : null,
      accessToken: access_token,
    };
  }

  async unlink(accessToken: string) {
    await fetch('https://kapi.kakao.com/v1/user/unlink', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  }

  async unlinkByAdmin(kakaoUserId: string) {
    const res = await fetch('https://kapi.kakao.com/v1/user/unlink', {
      method: 'POST',
      headers: {
        Authorization: `KakaoAK ${this.config.get('KAKAO_ADMIN_KEY')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        target_id_type: 'user_id',
        target_id: kakaoUserId,
      }),
    });
    if (!res.ok)
      this.logger.warn(
        `카카오 연결 끊기 실패 (user ${kakaoUserId}): ${res.status}`,
      );
  }
}
