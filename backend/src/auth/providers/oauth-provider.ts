export type OAuthProfile = {
  id: string;
  email: string | null;
  accessToken: string;
};

export interface OAuthProvider {
  name: 'GOOGLE' | 'KAKAO';
  authUrl(state: string, reauth?: boolean): string;
  getProfile(code: string): Promise<OAuthProfile>;
  unlink(accessToken: string): Promise<void>;
}
