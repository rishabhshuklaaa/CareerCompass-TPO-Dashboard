import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173 },
  build: { rollupOptions: { output: { manualChunks(id) {
    const normalized = id.replaceAll('\\', '/');
    if (/\/node_modules\/(recharts|d3-[^/]+)\//.test(normalized)) return 'charts';
    if (/\/node_modules\/(react|react-dom|scheduler)\//.test(normalized)) return 'react-vendor';
    if (/\/node_modules\/react-router/.test(normalized)) return 'router';
    if (/\/node_modules\/lucide-react\//.test(normalized)) return 'icons';
  } } } }
});
