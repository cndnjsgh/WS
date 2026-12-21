import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, LessThan, Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';
import type { Response, Request } from 'express';
import { User } from '../users/user.entity';
import { UserAuth } from '../users/user-auth.entity';
import { RefreshToken } from '../users/refresh-token.entity';
import { Bookmark } from '../savings/bookmark.entity';
import { MeResponseDto } from './dto/me-response.dto';
import {
  SIGNUP_TOKEN_TYPE,
  accessTokenPayload,
  readAccessUserId,
} from './access-token';
import { LinkedAuthDto } from './dto/linked-auth.dto';
import { OAuthProfile, OAuthProvider } from './providers/oauth-provider';
import { KakaoProvider } from './providers/kakao.provider';

type ProviderName = 'GOOGLE' | 'KAKAO';

@Injectable()
export class AuthService {
  constructor(
    private jwt: JwtService,
    private dataSource: DataSource,
    private kakao: KakaoProvider,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(UserAuth) private authRepo: Repository<UserAuth>,
    @InjectRepository(RefreshToken)
    private refreshRepo: Repository<RefreshToken>,
  ) {}

  async issueTokens(res: Response, userId: string) {
    const accessToken = await this.jwt.signAsync(accessTokenPayload(userId), {
      expiresIn: '15m',
    });
    const refreshToken = randomBytes(32).toString('hex');
    await this.refreshRepo.delete({ userId, expiresAt: LessThan(new Date()) });
    await this.refreshRepo.insert({
      userId,
      tokenHash: this.hash(refreshToken),
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    const secure = process.env.NODE_ENV === 'production';
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      path: '/api/auth',
      maxAge: 14 * 24 * 60 * 60 * 1000,
    });
  }

  async loginOrSignup(
    res: Response,
    provider: ProviderName,
    providerUserId: string,
    email: string | null,
  ) {
    const auth = await this.authRepo.findOneBy({ provider, providerUserId });
    if (auth) {
      const user = await this.userRepo.findOneBy({ id: auth.userId });
      if (user && !user.deletedAt) {
        await this.issueTokens(res, user.id);
        await this.authRepo.update(auth.id, { lastLoginAt: new Date() });
        return res.redirect('/');
      }
    }

    const signupToken = await this.jwt.signAsync(
      {
        typ: SIGNUP_TOKEN_TYPE,
        purpose: 'signup',
        provider,
        providerUserId,
        email,
      },
      { expiresIn: '10m' },
    );
    res.cookie('signup_token', signupToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 10 * 60 * 1000,
    });
    return res.redirect('/signup');
  }

  private hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private clearAuthCookies(res: Response) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token', { path: '/api/auth' });
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const token = req.cookies?.['refresh_token'];
    if (!token) throw new UnauthorizedException();

    const saved = await this.refreshRepo.findOneBy({
      tokenHash: this.hash(token),
    });
    if (!saved || saved.expiresAt < new Date()) {
      if (saved) await this.refreshRepo.delete(saved.id);
      this.clearAuthCookies(res);
      throw new UnauthorizedException();
    }

    await this.refreshRepo.delete(saved.id);
    const user = await this.userRepo.findOneBy({ id: saved.userId });
    if (!user || user.deletedAt) {
      this.clearAuthCookies(res);
      throw new UnauthorizedException();
    }
    await this.issueTokens(res, user.id);
  }

  async logout(req: Request, res: Response): Promise<void> {
    const token = req.cookies?.['refresh_token'];
    if (token) await this.refreshRepo.delete({ tokenHash: this.hash(token) });
    this.clearAuthCookies(res);
  }

  async signup(
    req: Request,
    res: Response,
    nickname: string,
  ): Promise<MeResponseDto> {
    const token = req.cookies?.['signup_token'];
    if (!token)
      throw new UnauthorizedException(
        '가입 시간이 지났어요. 다시 로그인해주세요',
      );

    let payload: {
      typ?: string;
      purpose: string;
      provider: ProviderName;
      providerUserId: string;
      email: string | null;
    };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException(
        '가입 시간이 지났어요. 다시 로그인해주세요',
      );
    }
    if (payload.purpose !== 'signup' || payload.typ !== SIGNUP_TOKEN_TYPE)
      throw new UnauthorizedException();

    if (payload.email) {
      const dup = await this.userRepo
        .createQueryBuilder('u')
        .where('lower(u.email) = lower(:email)', { email: payload.email })
        .andWhere('u.deletedAt IS NULL')
        .getExists();
      if (dup)
        throw new ConflictException(
          '이미 이 이메일로 가입된 계정이 있어요. 기존 방식으로 로그인한 뒤 연결하세요',
        );
    }

    const user = await this.dataSource.transaction(async (m) => {
      const saved = await m.save(User, {
        nickname,
        email: payload.email,
        role: 'USER',
      });
      await m.insert(UserAuth, {
        userId: saved.id,
        provider: payload.provider,
        providerUserId: payload.providerUserId,
        lastLoginAt: new Date(),
      });
      return saved;
    });

    res.clearCookie('signup_token');
    await this.issueTokens(res, user.id);
    return MeResponseDto.from(user);
  }

  async currentUser(req: Request): Promise<User | null> {
    const userId = await readAccessUserId(
      this.jwt,
      req.cookies?.['access_token'],
    );
    if (!userId) return null;
    const user = await this.userRepo.findOneBy({ id: userId });
    return user && !user.deletedAt ? user : null;
  }

  async link(
    req: Request,
    res: Response,
    provider: ProviderName,
    profile: { id: string },
  ) {
    const me = await this.currentUser(req);
    if (!me) return res.redirect('/login');

    const linked = `/me/accounts?linked=${provider.toLowerCase()}`;
    const owner = await this.authRepo.findOneBy({
      provider,
      providerUserId: profile.id,
    });
    if (owner && owner.userId !== me.id)
      return res.redirect('/me/accounts?error=already_linked');
    if (owner) return res.redirect(linked);

    const hasProvider = await this.authRepo.existsBy({
      userId: me.id,
      provider,
    });
    if (hasProvider) return res.redirect('/me/accounts?error=provider_exists');

    await this.authRepo.insert({
      userId: me.id,
      provider,
      providerUserId: profile.id,
    });
    return res.redirect(linked);
  }

  async myAuths(userId: string): Promise<LinkedAuthDto[]> {
    const rows = await this.authRepo.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
    return rows.map((a) => LinkedAuthDto.from(a));
  }

  async unlink(userId: string, provider: 'google' | 'kakao'): Promise<void> {
    const name = provider.toUpperCase() as ProviderName;
    const auths = await this.authRepo.findBy({ userId });
    const target = auths.find((a) => a.provider === name);
    if (!target) throw new NotFoundException('연결되지 않은 계정이에요');
    if (auths.length < 2)
      throw new BadRequestException('마지막 로그인 수단은 해제할 수 없어요');

    if (name === 'KAKAO') await this.kakao.unlinkByAdmin(target.providerUserId);
    await this.authRepo.delete(target.id);
  }

  async withdraw(
    req: Request,
    res: Response,
    provider: OAuthProvider,
    profile: OAuthProfile,
  ) {
    const me = await this.currentUser(req);
    if (!me) return res.redirect('/login');

    const auths = await this.authRepo.findBy({ userId: me.id });
    const reauthed = auths.find(
      (a) => a.provider === provider.name && a.providerUserId === profile.id,
    );
    if (!reauthed) return res.redirect('/me/withdraw?error=reauth_mismatch');

    await provider.unlink(profile.accessToken);
    for (const a of auths) {
      if (a.id !== reauthed.id && a.provider === 'KAKAO')
        await this.kakao.unlinkByAdmin(a.providerUserId);
    }

    await this.dataSource.transaction(async (m) => {
      await m.update(User, me.id, {
        nickname: null,
        email: null,
        deletedAt: new Date(),
      });
      await m.delete(UserAuth, { userId: me.id });
      await m.delete(Bookmark, { userId: me.id });
      await m.delete(RefreshToken, { userId: me.id });
    });

    this.clearAuthCookies(res);
    return res.redirect('/?withdrawn=1');
  }
}
