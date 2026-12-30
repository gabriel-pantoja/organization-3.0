import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    // Tem precedência sobre o .env: testes nunca usam o banco de desenvolvimento.
    env: {
      NODE_ENV: 'test',
      DB_NAME: 'organization_test',
      JWT_SECRET: 'test-only-secret-never-used-outside-tests',
    },
    root: './',
    include: ['**/*.e2e-spec.ts'],
    fileParallelism: false,
  },
});
