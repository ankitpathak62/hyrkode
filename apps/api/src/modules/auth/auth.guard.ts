import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService, type JwtAccessPayload } from './auth.service';

export interface AuthenticatedRequest extends Request {
  user?: JwtAccessPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookieToken = req.cookies?.pf_access_token as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : undefined;

    const token = cookieToken ?? bearerToken;
    if (!token) {
      throw new UnauthorizedException('Authentication required');
    }

    try {
      req.user = this.authService.verifyAccessToken(token);
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired session token');
    }
  }
}
