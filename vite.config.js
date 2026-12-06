import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE: en GitHub Pages es "/fresco-sushi-web/"; en Vercel o dominio propio, "/".
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
});
