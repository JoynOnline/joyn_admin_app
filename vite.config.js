import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// When the backend exists, proxy /api to it so the browser never needs CORS:
// server: { proxy: { '/api': 'http://localhost:5000' } }
export default defineConfig({ plugins: [react()] })
