import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'API_')
  const proxy = { '/api': env.API_PROXY_TARGET || 'http://localhost:8080' }

  return { plugins: [react(), tailwindcss()], server: { proxy }, preview: { proxy } }
})
