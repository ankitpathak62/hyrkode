import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { PracticeModule } from '../practice/practice.module';
import { WalletModule } from '../wallet/wallet.module';
import { CodeExecutionController } from './code-execution.controller';
import { CodeExecutionService } from './code-execution.service';
import { CodeHarnessService } from './code-harness.service';
import { CodeLanguagesService } from './code-languages.service';
import { Judge0ClientService } from './judge0-client.service';

@Module({
  imports: [AuthModule, LeaderboardModule, WalletModule, PracticeModule],
  controllers: [CodeExecutionController],
  providers: [
    Judge0ClientService,
    CodeLanguagesService,
    CodeHarnessService,
    CodeExecutionService,
  ],
  exports: [CodeLanguagesService, CodeExecutionService],
})
export class CodeExecutionModule {}
