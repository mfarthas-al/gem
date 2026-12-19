import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Hosts allowed to reach the dev/preview server, so the site can be shared through an ngrok tunnel.
const tunnelHosts = ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io']

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 2000 },
  server: { allowedHosts: tunnelHosts },
  preview: { port: 4173, strictPort: true, allowedHosts: tunnelHosts },
})
