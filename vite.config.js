import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const model = env.GEMINI_MODEL || 'gemini-3.8-flash'
  return {
    plugins: [react()],
    // Local development only: the dev server adds the key
    server: { proxy: { '/api/gemini': {
      target: 'https://generativelanguage.googleapis.com', changeOrigin: true,
      rewrite: () => `/v1beta/models/${model}:generateContent`,
      headers: { 'x-goog-api-key': env.GEMINI_API_KEY || '' },
    } } },
  }
})
