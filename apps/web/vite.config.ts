import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:4000', changeOrigin: true } },
  },
  test: {
    environment: 'node', // component tests opt in with: // @vitest-environment jsdom
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    env: { VITE_ENABLE_PREVIEW: 'true' }, // lets tests sign in as any role without an API
  },
});
