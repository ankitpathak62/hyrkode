import { validateEnv } from './env.schema';

describe('EnvSchema validation', () => {
  const validEnv = {
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/prepforge',
    JWT_ACCESS_SECRET: 'a'.repeat(32),
    JWT_REFRESH_SECRET: 'b'.repeat(32),
    CSRF_SECRET: 'c'.repeat(32),
  };

  it('accepts valid environment configuration with defaults', () => {
    const parsed = validateEnv(validEnv);
    expect(parsed.API_PORT).toBe(4000);
    expect(parsed.NODE_ENV).toBe('development');
  });

  it('fails fast when secrets are shorter than 32 characters', () => {
    expect(() =>
      validateEnv({
        ...validEnv,
        JWT_ACCESS_SECRET: 'short',
      }),
    ).toThrow(/Invalid environment configuration/);
  });

  it('rejects ADMIN_AUTH_ENABLED=false in production deployments', () => {
    expect(() =>
      validateEnv({
        ...validEnv,
        NODE_ENV: 'production',
        ADMIN_AUTH_ENABLED: 'false',
      }),
    ).toThrow(/Security violation/);
  });
});
