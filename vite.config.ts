import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Native file events were being missed in this Windows folder, so long-running dev
    // servers kept serving stale modules (old components mixed with new styles).
    // Polling is slightly heavier but never misses a change.
    watch: { usePolling: true, interval: 250 },
  },
  build: { target: 'es2020', cssCodeSplit: true, sourcemap: false },
});
