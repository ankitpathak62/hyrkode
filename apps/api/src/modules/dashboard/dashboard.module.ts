import { Module } from '@nestjs/common';
import { CareerModule } from '../career/career.module';
import { PracticeModule } from '../practice/practice.module';
import { QuestionsModule } from '../questions/questions.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [CareerModule, QuestionsModule, PracticeModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
