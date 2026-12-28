import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'node_modules/**', 'functions/lib/**', 'legacy/**', 'playwright-report/**', 'test-results/**']),
  {
    files: ['scripts/*.js', 'next.config.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
]);
