import { JwtService } from '@nestjs/jwt';

export const ACCESS_TOKEN_TYPE = 'access';
export const SIGNUP_TOKEN_TYPE = 'signup';

export function accessTokenPayload(userId: string) {
  return { sub: userId, typ: ACCESS_TOKEN_TYPE };
}

export async function readAccessUserId(
  jwt: JwtService,
  token: unknown,
): Promise<string | null> {
  if (typeof token !== 'string' || !token) return null;
  try {
    const payload = await jwt.verifyAsync<{ sub?: unknown; typ?: unknown }>(
      token,
    );
    if (payload.typ !== ACCESS_TOKEN_TYPE) return null;
    if (typeof payload.sub !== 'string' || !/^\d+$/.test(payload.sub))
      return null;
    return payload.sub;
  } catch {
    return null;
  }
}
