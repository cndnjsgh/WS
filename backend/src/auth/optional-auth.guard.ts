import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(
    private jwt: JwtService,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    req.user = null;
    const token = req.cookies?.['access_token'];
    if (!token) return true;
    try {
      const { sub } = await this.jwt.verifyAsync(token);
      const user = await this.users.findOneBy({ id: sub });
      if (user && !user.deletedAt) req.user = user;
    } catch {
      req.user = null;
    }
    return true;
  }
}
