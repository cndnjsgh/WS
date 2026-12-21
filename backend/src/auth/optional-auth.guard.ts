import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { readAccessUserId } from './access-token';

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(
    private jwt: JwtService,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    req.user = null;
    const userId = await readAccessUserId(
      this.jwt,
      req.cookies?.['access_token'],
    );
    if (!userId) return true;
    const user = await this.users.findOneBy({ id: userId });
    if (user && !user.deletedAt) req.user = user;
    return true;
  }
}
