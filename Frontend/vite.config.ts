import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');
  const port = Number(env.VITE_PORT);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('VITE_PORT must be configured in Frontend/.env');
  }

  return {
    plugins: [react(), tailwindcss()],
    // Single shared root public folder
    publicDir: path.resolve(__dirname, '../public'),
    server: {
      port,
      strictPort: true
    },
    preview: {
      port,
      strictPort: true
    }
  };
});
