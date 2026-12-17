import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.schema';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { RedisModule } from './infrastructure/redis/redis.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { CareerModule } from './modules/career/career.module';
import { CodeExecutionModule } from './modules/code-execution/code-execution.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { HealthModule } from './modules/health/health.module';
import { InterviewController } from './modules/interview/interview.controller';
import { JobsModule } from './modules/jobs/jobs.module';
import { LeaderboardModule } from './modules/leaderboard/leaderboard.module';
import { PracticeModule } from './modules/practice/practice.module';
import { QuestionsModule } from './modules/questions/questions.module';
import { SearchModule } from './modules/search/search.module';
import { WalletModule } from './modules/wallet/wallet.module';

@Module({
  controllers: [InterviewController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      validate: validateEnv,
    }),
    PrismaModule,
    RedisModule,
    AuthModule,
    AdminModule,
    HealthModule,
    JobsModule,
    CompaniesModule,
    CareerModule,
    QuestionsModule,
    DashboardModule,
    PracticeModule,
    SearchModule,
    LeaderboardModule,
    CodeExecutionModule,
    WalletModule,
  ],
})
export class AppModule {}
