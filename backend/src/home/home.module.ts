import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SavingsModule } from '../savings/savings.module';
import { HomeController } from './home.controller';
import { HomeService } from './home.service';

@Module({
  imports: [AuthModule, SavingsModule],
  controllers: [HomeController],
  providers: [HomeService],
})
export class HomeModule {}
