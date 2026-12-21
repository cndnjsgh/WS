import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const user = ctx.switchToHttp().getRequest().user;
    if (user?.role !== 'ADMIN')
      throw new ForbiddenException('관리자만 쓸 수 있어요');
    return true;
  }
}
