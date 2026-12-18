import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';
import type { Response, Request } from 'express';
import { User } from '../users/user.entity';
import { UserAuth } from '../users/user-auth.entity';
import { RefreshToken } from '../users/refresh-token.entity';
import { MeResponseDto } from './dto/me-response.dto';

@Injectable()
export class AuthService {
    constructor(
        private config: ConfigService,
        private jwt: JwtService,
        private dataSource: DataSource,
        @InjectRepository(User) private userRepo: Repository<User>,
        @InjectRepository(UserAuth) private authRepo: Repository<UserAuth>,
        @InjectRepository(RefreshToken) private refreshRepo: Repository<RefreshToken>,
    ) { }

    async getGoogleProfile(code: string) {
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
        if (!tokenRes.ok) throw new UnauthorizedException('구글 로그인에 실패했어요');
        const { access_token } = await tokenRes.json();

        const meRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
            headers: { Authorization: `Bearer ${access_token}` },
        });
        const me = await meRes.json();
        return {
            id: me.sub as string,
            email: me.email_verified ? (me.email as string) : null,
            accessToken: access_token as string,
        };
    }

    async issueTokens(res: Response, userId: string) {
        const accessToken = await this.jwt.signAsync({ sub: userId }, { expiresIn: '15m' });
        const refreshToken = randomBytes(32).toString('hex');
        await this.refreshRepo.insert({
            userId,
            tokenHash: createHash('sha256').update(refreshToken).digest('hex'),
            expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        });

        const secure = process.env.NODE_ENV === 'production';
        res.cookie('access_token', accessToken, {
            httpOnly: true, sameSite: 'lax', secure, maxAge: 15 * 60 * 1000,
        });
        res.cookie('refresh_token', refreshToken, {
            httpOnly: true, sameSite: 'lax', secure, path: '/api/auth', maxAge: 14 * 24 * 60 * 60 * 1000,
        });
    }

    async loginOrSignup(
        res: Response,
        provider: 'GOOGLE' | 'KAKAO',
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
            { purpose: 'signup', provider, providerUserId, email },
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

        const saved = await this.refreshRepo.findOneBy({ tokenHash: this.hash(token) });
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

    async signup(req: Request, res: Response, nickname: string): Promise<MeResponseDto> {
        const token = req.cookies?.['signup_token'];
        if (!token) throw new UnauthorizedException('가입 시간이 지났어요. 다시 로그인해주세요');

        let payload: { purpose: string; provider: 'GOOGLE' | 'KAKAO'; providerUserId: string; email: string | null };
        try {
            payload = await this.jwt.verifyAsync(token);
        } catch {
            throw new UnauthorizedException('가입 시간이 지났어요. 다시 로그인해주세요');
        }
        if (payload.purpose !== 'signup') throw new UnauthorizedException();

        if (payload.email) {
            const dup = await this.userRepo
                .createQueryBuilder('u')
                .where('lower(u.email) = lower(:email)', { email: payload.email })
                .andWhere('u.deletedAt IS NULL')
                .getExists();
            if (dup) throw new ConflictException('이미 이 이메일로 가입된 계정이 있어요. 기존 방식으로 로그인한 뒤 연결하세요');
        }

        const user = await this.dataSource.transaction(async (m) => {
            const saved = await m.save(User, { nickname, email: payload.email, role: 'USER' });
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
}