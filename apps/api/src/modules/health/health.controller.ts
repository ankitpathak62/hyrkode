import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { HealthCheckResponse } from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get('live')
  @ApiOperation({ summary: 'Liveness probe (process running)' })
  @ApiOkResponse({ description: 'API process is alive' })
  live(): { status: 'ok'; timestamp: string } {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get()
  @ApiOperation({ summary: 'Readiness probe checking PostgreSQL and Redis' })
  @ApiOkResponse({ description: 'Dependency health status' })
  async check(): Promise<HealthCheckResponse> {
    const [pgOk, redisOk] = await Promise.all([
      this.prisma.isHealthy(),
      this.redis.isHealthy(),
    ]);

    const status = pgOk && redisOk ? 'ok' : pgOk || redisOk ? 'degraded' : 'error';

    return {
      status,
      service: 'prepforge-api',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
      dependencies: {
        postgres: pgOk ? 'up' : 'down',
        redis: redisOk ? 'up' : 'down',
      },
    };
  }
}
