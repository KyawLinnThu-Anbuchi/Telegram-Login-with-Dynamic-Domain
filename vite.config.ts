import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      "270391aa5658.ngrok-free.app", // your current ngrok domain
    ],
  },
})
