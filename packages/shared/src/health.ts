import { z } from 'zod';

export const ServiceStatusSchema = z.enum(['up', 'down', 'degraded', 'not_configured']);

export const HealthCheckResponseSchema = z.object({
  status: z.enum(['ok', 'degraded', 'error']),
  service: z.string(),
  version: z.string(),
  timestamp: z.string(),
  dependencies: z.object({
    postgres: ServiceStatusSchema,
    redis: ServiceStatusSchema,
  }),
});

export type HealthCheckResponse = z.infer<typeof HealthCheckResponseSchema>;
