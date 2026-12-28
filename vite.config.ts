import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // three.js sits in its own chunk that only loads when the orb is shown
  build: { outDir: 'build', chunkSizeWarningLimit: 700 },
});
