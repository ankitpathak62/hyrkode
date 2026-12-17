import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { AdminCompaniesController } from './admin-companies.controller';
import { CompaniesController } from './companies.controller';
import { CompaniesService } from './companies.service';
import { CompanyLogoService } from './company-logo.service';
import { CompanyTestsService } from './company-tests.service';

@Module({
  imports: [AuthModule, LeaderboardModule],
  controllers: [CompaniesController, AdminCompaniesController],
  providers: [CompaniesService, CompanyLogoService, CompanyTestsService],
  exports: [CompaniesService, CompanyLogoService, CompanyTestsService],
})
export class CompaniesModule {}
