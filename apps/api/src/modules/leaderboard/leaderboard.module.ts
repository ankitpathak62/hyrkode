import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminLeaderboardController } from './admin-leaderboard.controller';
import { LeaderboardController } from './leaderboard.controller';
import { LeaderboardService } from './leaderboard.service';
import { XpLedgerService } from './xp-ledger.service';

@Module({
  imports: [AuthModule],
  controllers: [LeaderboardController, AdminLeaderboardController],
  providers: [LeaderboardService, XpLedgerService],
  exports: [LeaderboardService, XpLedgerService],
})
export class LeaderboardModule {}
