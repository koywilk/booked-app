import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config for BOOKED.
// React + TypeScript SPA. SPA fallback handled in vercel.json.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
