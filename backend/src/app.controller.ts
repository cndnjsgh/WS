import { Controller, Get } from '@nestjs/common';
import { HealthResponseDto } from './common/dto/health-response.dto';

@Controller()
export class AppController {
  @Get('health')
  health(): HealthResponseDto {
    return { status: 'ok' };
  }
}
