import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const mockConfig = {
    get: jest.fn((key: string) => {
      if (key === 'JWT_ACCESS_SECRET') return 'test_access_secret_at_least_32_characters_long';
      return undefined;
    }),
  } as unknown as ConfigService;

  const mockRedis = {
    getClient: jest.fn(() => ({ status: 'end' })),
  } as unknown as RedisService;

  it('registers user with Argon2id hash and verifies login + token', async () => {
    let storedHash = '';
    const mockUser = {
      id: 'user-1',
      email: 'alice@example.com',
      username: 'alice',
      role: 'STUDENT',
      isActive: true,
      deletedAt: null,
      createdAt: new Date('2026-11-30T00:00:00.000Z'),
      profile: { fullName: 'Alice Sharma' },
    };

    const mockPrisma = {
      user: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockImplementation(({ data }) => {
          storedHash = data.passwordHash;
          return Promise.resolve({ ...mockUser, passwordHash: storedHash });
        }),
        findUnique: jest.fn().mockImplementation(() =>
          Promise.resolve({ ...mockUser, passwordHash: storedHash }),
        ),
      },
      userSession: {
        create: jest.fn().mockResolvedValue({ id: 'sess-1' }),
      },
    } as unknown as PrismaService;

    const service = new AuthService(mockPrisma, mockRedis, mockConfig);
    const registered = await service.register({
      fullName: 'Alice Sharma',
      username: 'alice',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(storedHash.startsWith('$argon2id$')).toBe(true);
    expect(registered.user.email).toBe('alice@example.com');
    expect(service.verifyAccessToken(registered.accessToken).sub).toBe('user-1');

    const loggedIn = await service.login({
      email: 'alice@example.com',
      password: 'Password123!',
    });
    expect(loggedIn.user.username).toBe('alice');

    await expect(
      service.login({ email: 'alice@example.com', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects duplicate email registration', async () => {
    const mockPrisma = {
      user: {
        findFirst: jest.fn().mockResolvedValue({ email: 'dup@example.com' }),
      },
    } as unknown as PrismaService;

    const service = new AuthService(mockPrisma, mockRedis, mockConfig);
    await expect(
      service.register({
        fullName: 'Dup User',
        username: 'dupuser',
        email: 'dup@example.com',
        password: 'Password123!',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
