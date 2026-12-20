import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';
import { LikeMismatchDto } from './dto/like-mismatch.dto';
import { LikesService } from './likes.service';

@Controller('admin/check')
@UseGuards(JwtAuthGuard, AdminGuard)
export class LikesAdminController {
  constructor(private likes: LikesService) {}

  @Get('likes')
  checkLikes(): Promise<LikeMismatchDto[]> {
    return this.likes.mismatches();
  }
}
