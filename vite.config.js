import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        teacher: resolve(process.cwd(), 'teacher/index.html'),
        admin: resolve(process.cwd(), 'admin/index.html'),
      },
    },
  },
});
