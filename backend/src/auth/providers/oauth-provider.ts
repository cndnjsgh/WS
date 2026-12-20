export type OAuthProfile = { id: string; email: string | null; accessToken: string };

// 구글과 카카오가 같은 모양을 따르도록 하는 약속
export interface OAuthProvider {
  name: 'GOOGLE' | 'KAKAO';
  authUrl(state: string): string;
  getProfile(code: string): Promise<OAuthProfile>;
  unlink(accessToken: string): Promise<void>;
}
