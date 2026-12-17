import { Test } from '@nestjs/testing';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns live ok payload', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: { isHealthy: jest.fn() } },
        { provide: RedisService, useValue: { isHealthy: jest.fn() } },
      ],
    }).compile();

    const controller = moduleRef.get(HealthController);
    const result = controller.live();
    expect(result.status).toBe('ok');
    expect(typeof result.timestamp).toBe('string');
  });

  it('reports ok when postgres and redis are up', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: { isHealthy: jest.fn().mockResolvedValue(true) } },
        { provide: RedisService, useValue: { isHealthy: jest.fn().mockResolvedValue(true) } },
      ],
    }).compile();

    const controller = moduleRef.get(HealthController);
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(result.dependencies).toEqual({ postgres: 'up', redis: 'up' });
  });

  it('reports degraded when one dependency is down', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: { isHealthy: jest.fn().mockResolvedValue(true) } },
        { provide: RedisService, useValue: { isHealthy: jest.fn().mockResolvedValue(false) } },
      ],
    }).compile();

    const controller = moduleRef.get(HealthController);
    const result = await controller.check();
    expect(result.status).toBe('degraded');
    expect(result.dependencies).toEqual({ postgres: 'up', redis: 'down' });
  });
});
