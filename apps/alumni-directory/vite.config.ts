import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `--mode demo` (npm run demo / build:demo): fake data in the browser, no database, and relative
// asset paths so the build runs from any folder or static host.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  base: mode === 'demo' ? './' : '/',
  define: mode === 'demo' ? { 'import.meta.env.VITE_DATA_MODE': JSON.stringify('demo') } : {},
}));
