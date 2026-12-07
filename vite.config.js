import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    watch: {
      // ── OneDrive Fix ──────────────────────────────────────────────────────
      // OneDrive locks files during sync → Vite native FSWatcher crashes (EBUSY).
      // usePolling bypasses OS-level file events entirely — immune to OneDrive locking.
      usePolling: true,
      interval: 300,        // poll every 300ms (fast enough for HMR)
      binaryInterval: 1000, // poll binary/image files less aggressively
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
