import { Module } from '@nestjs/common';
import { AdminAccessGuard } from '../../common/guards/admin-access.guard';
import { AdminRoleGuard } from '../../common/guards/admin-role.guard';
import { AuthController } from './auth.controller';
import { JwtAuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { CodeExecutionAuthGuard } from './code-execution-auth.guard';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtAuthGuard,
    AdminRoleGuard,
    AdminAccessGuard,
    CodeExecutionAuthGuard,
  ],
  exports: [
    AuthService,
    JwtAuthGuard,
    AdminRoleGuard,
    AdminAccessGuard,
    CodeExecutionAuthGuard,
  ],
})
export class AuthModule {}
