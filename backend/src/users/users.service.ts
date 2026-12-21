import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { User } from './user.entity';
import { NicknameAvailableDto } from './dto/nickname-available.dto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  async isNicknameAvailable(nickname: string): Promise<NicknameAvailableDto> {
    const exists = await this.userRepo.existsBy({
      nickname,
      deletedAt: IsNull(),
    });
    return { available: !exists };
  }
}
