import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Tailwind v4 runs as a Vite plugin: no tailwind.config.js / postcss config needed.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // mapbox-gl is ~1.8 MB but is lazy-loaded only on map pages, so the warning is expected.
  build: { chunkSizeWarningLimit: 2000 },
});
