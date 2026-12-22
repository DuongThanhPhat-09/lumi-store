import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { contentPolicyPlugin } from './build/content-policy.ts';
import { routeHintsPlugin } from './build/route-hints.ts';
import { socialMetaPlugin } from './build/social-meta.ts';

export default defineConfig({
  plugins: [react(), tailwindcss(), routeHintsPlugin(), socialMetaPlugin(), contentPolicyPlugin()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { watch: { ignored: ['**/studio/**'] } },
  build: {
    rolldownOptions: {
      output: {
        // Libraries and the catalog change on their own schedule, so each keeps its own cached file.
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: 'products', test: /src[\\/]data[\\/]products[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
    restoreMocks: true,
  },
});
