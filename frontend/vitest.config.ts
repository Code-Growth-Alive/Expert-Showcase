import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['server/test/**/*.test.ts', 'server/test/**/*.spec.ts'],
    environment: 'node',
    passWithNoTests: false,
  },
});