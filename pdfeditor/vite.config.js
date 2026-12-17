import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { port: 5190 },
  // MuPDF ships its own .wasm next to its JS and uses top-level await.
  optimizeDeps: { exclude: ['mupdf'] },
  build: { target: 'esnext' },
  worker: { format: 'es' },
});
