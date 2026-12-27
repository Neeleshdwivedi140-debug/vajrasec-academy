import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three-vendor';
          if (id.includes('node_modules/lucide')) return 'lucide-vendor';
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    host: true,
  },
});
