import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserRole } from '@prepforge/shared';
import type { Request } from 'express';

@Injectable()
export class AdminRoleGuard implements CanActivate {
  private readonly allowedRoles = new Set<string>([
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.MODERATOR,
    UserRole.QUESTION_EDITOR,
  ]);

  canActivate(context: ExecutionContext): boolean {
    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: { role?: string } }>();
    const role = req.user?.role;
    if (!role || !this.allowedRoles.has(role)) {
      throw new ForbiddenException('Admin authorization required');
    }
    return true;
  }
}
