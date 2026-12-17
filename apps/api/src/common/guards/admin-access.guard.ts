import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserRole } from '@prepforge/shared';
import { AdminRoleGuard } from './admin-role.guard';
import { JwtAuthGuard, type AuthenticatedRequest } from '../../modules/auth/auth.guard';

export type AdminAuthenticatedRequest = AuthenticatedRequest & {
  user?: AuthenticatedRequest['user'] & { isDevBypass?: boolean };
};

@Injectable()
export class AdminAccessGuard implements CanActivate {
  constructor(
    private readonly jwtAuthGuard: JwtAuthGuard,
    private readonly adminRoleGuard: AdminRoleGuard,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const nodeEnv = process.env.NODE_ENV ?? 'development';
    const adminAuthEnabled = process.env.ADMIN_AUTH_ENABLED !== 'false';

    // Strict defense-in-depth: password-free admin access is ONLY possible when
    // explicitly running in NODE_ENV=development with ADMIN_AUTH_ENABLED=false.
    if (nodeEnv === 'production' && !adminAuthEnabled) {
      throw new ForbiddenException(
        'Unauthenticated admin access is strictly disabled in production.',
      );
    }

    if (nodeEnv === 'development' && !adminAuthEnabled) {
      const req = context.switchToHttp().getRequest<AdminAuthenticatedRequest>();
      req.user = {
        sub: '00000000-0000-0000-0000-000000000000',
        email: 'dev-admin@prepforge.local',
        role: UserRole.ADMIN,
        isDevBypass: true,
      };
      return true;
    }

    this.jwtAuthGuard.canActivate(context);
    return this.adminRoleGuard.canActivate(context);
  }
}
