import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Root is src/ so the repo root can hold the built site for GitHub Pages (legacy branch deploy from main).
export default defineConfig({
  base: '/BankAI/',
  root: 'src',
  build: { outDir: '../dist', emptyOutDir: true },
  plugins: [react()],
});
