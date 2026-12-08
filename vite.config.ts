import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:5080' } },
  preview: { proxy: { '/api': 'http://localhost:5080' } },
  build: { outDir: 'docs' },
});
