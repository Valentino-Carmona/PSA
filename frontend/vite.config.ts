import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { TanStackRouterVite } from '@tanstack/router-plugin/vite';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [TanStackRouterVite(), react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      '~types': path.resolve(import.meta.dirname, './src/types'),
      '~components': path.resolve(import.meta.dirname, './src/components'),
      '~features': path.resolve(import.meta.dirname, './src/features'),
    },
  },
});
