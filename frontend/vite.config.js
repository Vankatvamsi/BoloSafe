import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget = env.DOCKER
    ? env.VITE_BACKEND_URL || 'http://backend:8000'
    : env.VITE_BACKEND_URL || 'http://127.0.0.1:8000'
  return defineConfig({
    plugins: [react()],
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  })
}
