import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  UseGuards,
} from '@nestjs/common';
import { User } from '../users/user.entity';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LinkedAuthDto } from './dto/linked-auth.dto';
import { ProviderParamDto } from './dto/provider-param.dto';

@Controller('me')
@UseGuards(JwtAuthGuard)
export class MeController {
  constructor(private auth: AuthService) {}

  @Get('auths')
  auths(@CurrentUser() me: User): Promise<LinkedAuthDto[]> {
    return this.auth.myAuths(me.id);
  }

  @Delete('auths/:provider')
  @HttpCode(204)
  unlink(
    @CurrentUser() me: User,
    @Param() { provider }: ProviderParamDto,
  ): Promise<void> {
    return this.auth.unlink(me.id, provider);
  }
}
