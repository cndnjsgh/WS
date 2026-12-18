import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "../users/user.entity";
import { Repository } from "typeorm";

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private jwt: JwtService,
        @InjectRepository(User) private users: Repository<User>,
    ) { }

    async canActivate(ctx: ExecutionContext) {
        const req = ctx.switchToHttp().getRequest();
        const token = req.cookies?.['access_token'];
        if (!token) throw new UnauthorizedException();
        try {
            const { sub } = await this.jwt.verifyAsync(token);
            const user = await this.users.findOneBy({ id: sub });
            if (!user || user.deletedAt) throw new Error('no user');
            req.user = user;
            return true;
        } catch {
            throw new UnauthorizedException();
        }
    }
}