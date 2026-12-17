import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminJobsController, JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';

@Module({
  imports: [AuthModule],
  controllers: [JobsController, AdminJobsController],
  providers: [JobsService],
})
export class JobsModule {}
