import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuthProfile, OAuthProvider } from './oauth-provider';

@Injectable()
export class GoogleProvider implements OAuthProvider {
  name = 'GOOGLE' as const;
  constructor(private config: ConfigService) {}

  authUrl(state: string, reauth = false) {
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id', this.config.get('GOOGLE_CLIENT_ID')!);
    url.searchParams.set(
      'redirect_uri',
      this.config.get('GOOGLE_REDIRECT_URI')!,
    );
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    if (reauth) {
      url.searchParams.set('prompt', 'select_account consent');
      url.searchParams.set('max_age', '0');
    }
    return url.toString();
  }

  async getProfile(code: string): Promise<OAuthProfile> {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: this.config.get('GOOGLE_CLIENT_ID')!,
        client_secret: this.config.get('GOOGLE_CLIENT_SECRET')!,
        redirect_uri: this.config.get('GOOGLE_REDIRECT_URI')!,
        grant_type: 'authorization_code',
      }),
    });
    if (!tokenRes.ok)
      throw new UnauthorizedException('구글 로그인에 실패했어요');
    const { access_token } = (await tokenRes.json()) as {
      access_token: string;
    };

    const meRes = await fetch(
      'https://openidconnect.googleapis.com/v1/userinfo',
      {
        headers: { Authorization: `Bearer ${access_token}` },
      },
    );
    const me = (await meRes.json()) as {
      sub: string;
      email?: string;
      email_verified?: boolean;
    };
    return {
      id: me.sub,
      email: me.email_verified ? (me.email ?? null) : null,
      accessToken: access_token,
    };
  }

  async unlink(accessToken: string) {
    await fetch('https://oauth2.googleapis.com/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token: accessToken }),
    });
  }
}
