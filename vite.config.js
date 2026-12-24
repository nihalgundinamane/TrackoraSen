import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Output stays in /build so existing Render settings (publish directory "build") keep working.
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, open: true },
  preview: { port: 3000 },
  build: { outDir: 'build', sourcemap: false },
});
