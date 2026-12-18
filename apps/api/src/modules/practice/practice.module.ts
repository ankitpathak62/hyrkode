import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { WalletModule } from '../wallet/wallet.module';
import { DailyChallengeService } from './daily-challenge.service';
import { PracticeController } from './practice.controller';
import { PracticeService } from './practice.service';

@Module({
  imports: [AuthModule, LeaderboardModule, WalletModule],
  controllers: [PracticeController],
  providers: [PracticeService, DailyChallengeService],
  exports: [PracticeService, DailyChallengeService],
})
export class PracticeModule {}
