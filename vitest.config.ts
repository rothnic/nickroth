import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Browser specs in tests/ belong to Playwright; scripts/ contains CLI runners.
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    environment: 'happy-dom',
    globals: true,
  },
});
