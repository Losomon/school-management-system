import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/global-build.ts'],
    testTimeout: 20_000,
    hookTimeout: 120_000,
  },
});
