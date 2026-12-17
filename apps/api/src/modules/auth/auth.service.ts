import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AuthUserDto, LoginInput, RegisterInput, UserRole } from '@prepforge/shared';
import * as argon2 from 'argon2';
import { createHash, randomBytes, randomUUID } from 'crypto';
import * as jwt from 'jsonwebtoken';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';

export interface JwtAccessPayload {
  sub: string;
  role: string;
  email: string;
  sid?: string;
}

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDto;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}

  private sha256(raw: string): string {
    return createHash('sha256').update(raw).digest('hex');
  }

  private signAccessToken(payload: JwtAccessPayload): string {
    const secret = this.config.get<string>('JWT_ACCESS_SECRET')!;
    return jwt.sign(payload, secret, { expiresIn: '15m' });
  }

  verifyAccessToken(token: string): JwtAccessPayload {
    const secret = this.config.get<string>('JWT_ACCESS_SECRET')!;
    return jwt.verify(token, secret) as JwtAccessPayload;
  }

  private toDto(user: {
    id: string;
    email: string;
    username: string;
    role: string;
    createdAt: Date;
    profile: { fullName: string } | null;
  }): AuthUserDto {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      fullName: user.profile?.fullName ?? user.username,
      role: user.role as UserRole,
      createdAt: user.createdAt.toISOString(),
    };
  }

  private async issueSession(
    user: {
      id: string;
      email: string;
      username: string;
      role: string;
      createdAt: Date;
      profile: { fullName: string } | null;
    },
    ipAddress?: string,
    userAgent?: string,
    tokenFamily?: string,
  ): Promise<IssuedTokens> {
    const refreshToken = randomBytes(48).toString('hex');
    const refreshTokenHash = this.sha256(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const session = await this.prisma.userSession.create({
      data: {
        userId: user.id,
        refreshTokenHash,
        tokenFamily: tokenFamily ?? randomUUID(),
        ipAddress: ipAddress ?? null,
        userAgent: userAgent ? userAgent.slice(0, 500) : null,
        expiresAt,
      },
      select: { id: true },
    });

    const accessToken = this.signAccessToken({
      sub: user.id,
      role: user.role,
      email: user.email,
      sid: session.id,
    });

    return {
      accessToken,
      refreshToken,
      user: this.toDto(user),
    };
  }

  async register(
    input: RegisterInput,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<IssuedTokens> {
    const email = input.email.toLowerCase();
    const username = input.username.toLowerCase();

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });
    if (existing) {
      throw new ConflictException(
        existing.email === email
          ? 'An account with this email already exists'
          : 'This username is already taken',
      );
    }

    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    const created = await this.prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        emailVerified: true,
        profile: {
          create: {
            fullName: input.fullName,
          },
        },
        xpStat: {
          create: {},
        },
        streak: {
          create: {},
        },
        wallet: {
          create: {},
        },
      },
      include: { profile: true },
    });

    return this.issueSession(created, ipAddress, userAgent);
  }

  private async checkLoginRateLimit(email: string): Promise<void> {
    try {
      const client = this.redis.getClient();
      if (client.status === 'wait') await client.connect();
      const key = `auth:fail:${email}`;
      const failures = Number((await client.get(key)) ?? '0');
      if (failures >= 10) {
        throw new UnauthorizedException(
          'Too many failed login attempts. Please wait 15 minutes and try again.',
        );
      }
    } catch (err) {
      if (err instanceof UnauthorizedException) throw err;
    }
  }

  private async recordLoginFailure(email: string): Promise<void> {
    try {
      const client = this.redis.getClient();
      if (client.status === 'wait') await client.connect();
      const key = `auth:fail:${email}`;
      const count = await client.incr(key);
      if (count === 1) await client.expire(key, 900);
    } catch {
      // Ignore Redis outage during failure tracking
    }
  }

  private async clearLoginFailures(email: string): Promise<void> {
    try {
      const client = this.redis.getClient();
      if (client.status === 'wait') await client.connect();
      await client.del(`auth:fail:${email}`);
    } catch {
      // Ignore
    }
  }

  async login(
    input: LoginInput,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<IssuedTokens> {
    const email = input.email.toLowerCase();
    await this.checkLoginRateLimit(email);

    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user || !user.passwordHash || !user.isActive || user.deletedAt) {
      await this.recordLoginFailure(email);
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await argon2.verify(user.passwordHash, input.password);
    if (!valid) {
      await this.recordLoginFailure(email);
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.clearLoginFailures(email);
    return this.issueSession(user, ipAddress, userAgent);
  }

  async refresh(
    refreshToken: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<IssuedTokens> {
    const hash = this.sha256(refreshToken);
    const session = await this.prisma.userSession.findUnique({
      where: { refreshTokenHash: hash },
      include: { user: { include: { profile: true } } },
    });

    if (!session) {
      throw new UnauthorizedException('Invalid refresh session');
    }

    if (session.revokedAt) {
      // Reuse detected: revoke entire session family
      await this.prisma.userSession.updateMany({
        where: { tokenFamily: session.tokenFamily, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Session revoked due to token reuse');
    }

    if (session.expiresAt.getTime() < Date.now() || !session.user.isActive) {
      throw new UnauthorizedException('Session expired');
    }

    await this.prisma.userSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    return this.issueSession(
      session.user,
      ipAddress,
      userAgent,
      session.tokenFamily,
    );
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;
    const hash = this.sha256(refreshToken);
    await this.prisma.userSession.updateMany({
      where: { refreshTokenHash: hash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async getMe(userId: string): Promise<AuthUserDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user || !user.isActive || user.deletedAt) {
      throw new UnauthorizedException('User session not found');
    }
    return this.toDto(user);
  }
}
