import { Controller, Get, UseGuards } from '@nestjs/common';
import { OptionalAuthGuard } from '../auth/optional-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { HomeResponseDto } from './dto/home-response.dto';
import { HomeService } from './home.service';

@Controller('home')
export class HomeController {
  constructor(private home: HomeService) {}

  @UseGuards(OptionalAuthGuard)
  @Get()
  get(@CurrentUser() me: User | null): Promise<HomeResponseDto> {
    return this.home.home(me?.id ?? null);
  }
}
