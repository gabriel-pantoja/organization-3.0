import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`.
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
    include: ['**/*.spec.ts', '**/*.integration-spec.ts'],
    // Integration suites share one database.
    fileParallelism: false,
  },
});
