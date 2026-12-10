import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    testTimeout: 30_000,
    hookTimeout: 60_000,
    globalSetup: './src/test/globalSetup.ts',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgres://test:test@localhost:5432/test',
      JWT_SECRET: 'test-secret-test-secret-test-secret-123456',
      JWT_REFRESH_SECRET: 'test-refresh-test-refresh-test-refresh-1',
      CORS_ORIGIN: 'http://localhost:5173',
      BCRYPT_COST: '4',
      WEB_URL: 'http://localhost:5173',
    },
  },
});
