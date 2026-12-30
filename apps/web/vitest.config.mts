import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';

 
export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    setupFiles: [
      './lib/next.mock.ts'
    ],
    include: ['**/*.test.{ts,tsx}'],
    browser: {
      enabled: true,
      provider: playwright({ launchOptions: { channel: 'chromium' }}),
      // https://vitest.dev/config/browser/playwright
      instances: [
        { browser: 'chromium' },
      ]
    },
  },
  define: {
    'process.env': {}
  },
  optimizeDeps: {
    include: ['next/server', 'next/navigation', 'server-only', '@gw2me/client']
  }
});
