import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [react()],
  test: {
    environment: 'jsdom', // Soporta componentes React (.tsx) y lógica pura/Prisma (.ts)
    globals: true,
    include: [
      'features/**/__tests__/**/*.{test,spec}.{ts,tsx}',
      'tests/**/*.{test,spec}.{ts,tsx}',
    ],
    // Excluimos las carpetas de Playwright para que Vitest no intente correrlas
    exclude: ['**/node_modules/**', '**/test/**', '**/tests/e2e/**'],
  },
});