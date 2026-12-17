import type { Request } from 'express';
import type { AuthService } from '../auth/auth.service';

// The colon keeps account data outside the namespace of client-provided guest keys.
export function accountKey(userId: string) {
  return `account:${userId}`;
}

export function practiceLearner(req: Request, auth: AuthService) {
  const bearer = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
  const token = req.cookies?.pf_access_token ?? bearer;
  if (token) {
    try {
      return accountKey(auth.verifyAccessToken(token).sub);
    } catch {
      // Public practice pages are also available when signed out.
    }
  }
  const guest = req.get('x-learner-key')?.trim() ?? '';
  return /^[a-zA-Z0-9_-]{6,80}$/.test(guest) ? guest : 'guest-default';
}
