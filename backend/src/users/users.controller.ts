import { Controller, Get, Query } from '@nestjs/common';
import { NicknameQuery } from './dto/nickname.query';
import { UsersService } from './users.service';
import { NicknameAvailableDto } from './dto/nickname-available.dto';

@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get('nickname-available')
  nicknameAvailable(
    @Query() { nickname }: NicknameQuery,
  ): Promise<NicknameAvailableDto> {
    return this.users.isNicknameAvailable(nickname);
  }
}
