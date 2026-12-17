import { z } from 'zod';

export const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().optional(),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().default(6379),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be >= 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be >= 32 characters'),
  CSRF_SECRET: z.string().min(32, 'CSRF_SECRET must be >= 32 characters'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  INTERVIEW_API_KEY: z.string().trim().default(''),
  INTERVIEW_MODEL: z.string().trim().min(1).max(150).default('openrouter/free'),
  INTERVIEW_API_URL: z.string().url().refine(value => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash;
  }, 'Use an HTTPS chat endpoint without embedded credentials').default('https://openrouter.ai/api/v1/chat/completions'),
  AI_SERVICE_URL: z.string().url().default('http://localhost:8000'),
  JUDGE0_URL: z.string().url().default('http://localhost:2358'),
  JUDGE0_AUTH_TOKEN: z.string().optional().default(''),
  JUDGE0_TIMEOUT_MS: z.coerce.number().int().min(2000).max(60000).default(25000),
  CODE_EXEC_RATE_LIMIT_PER_MIN: z.coerce.number().int().min(1).max(200).default(20),
  ADMIN_AUTH_ENABLED: z
    .string()
    .optional()
    .default('true')
    .transform((v) => v !== 'false'),
});

export type AppEnv = z.infer<typeof EnvSchema>;

export function validateEnv(config: Record<string, unknown>): AppEnv {
  const parsed = EnvSchema.safeParse(config);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }
  if (parsed.data.NODE_ENV === 'production' && !parsed.data.ADMIN_AUTH_ENABLED) {
    throw new Error(
      'Security violation: ADMIN_AUTH_ENABLED=false is strictly prohibited in production.',
    );
  }
  return parsed.data;
}
