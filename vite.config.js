import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// We use a relative base so the same build works on Netlify (served from /)
// and inside Electron (served via the file:// protocol).
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 5173,
  },
});
