import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5178,
    proxy: {
      '/trpc': {
        target: 'http://localhost:4008',
        changeOrigin: true,
      },
      '/r': {
        target: 'http://localhost:4008',
        changeOrigin: true,
      },
    },
  },
});
