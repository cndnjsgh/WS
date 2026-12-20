import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

// JwtAuthGuard 뒤에 써야 함: req.user가 채워진 다음에 role 확인
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const user = ctx.switchToHttp().getRequest().user;
    if (user?.role !== 'ADMIN') throw new ForbiddenException('관리자만 쓸 수 있어요');
    return true;
  }
}
