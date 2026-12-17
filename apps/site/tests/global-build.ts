import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';

/** Builds the site twice before the tests: a REVIEW build (samples on, API configured) and a PRODUCTION build. */
export default function setup() {
  const run = (outDir: string, env: Record<string, string>) => {
    rmSync(outDir, { recursive: true, force: true });
    execSync('npx --no-install astro build', {
      stdio: 'pipe',
      env: { ...process.env, ASTRO_OUT_DIR: outDir, ...env },
    });
  };
  run('dist-test', {
    PUBLIC_SHOW_SAMPLE_CONTENT: 'true',
    PUBLIC_SHOW_PLACEHOLDERS: 'true',
    PUBLIC_API_URL: 'http://api.test/api/v1',
  });
  run('dist-prod', {
    PUBLIC_SHOW_SAMPLE_CONTENT: 'false',
    PUBLIC_SHOW_PLACEHOLDERS: 'false',
    PUBLIC_API_URL: '',
  });
}
