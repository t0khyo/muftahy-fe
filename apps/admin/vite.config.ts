import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const LOCAL_HOST_RE = /localhost|127\.0\.0\.1/i

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (command === 'build' && mode !== 'development') {
    const apiUrl = env.VITE_API_URL || env.API_URL || ''
    if (LOCAL_HOST_RE.test(apiUrl)) {
      throw new Error(
        `[admin] Refusing to build for mode "${mode}" with local VITE_API_URL=${apiUrl}. Move localhost URLs to .env.development or pass --mode development.`,
      )
    }
    if (!apiUrl) {
      console.warn(
        `[admin] WARNING: ${mode} build has VITE_API_URL unset and will fall back to "/api/v1". Set a public HTTPS API URL in .env.${mode} or Cloudflare/CI build variables before deploying.`,
      )
    }
    const storefrontUrl = env.VITE_STOREFRONT_URL || ''
    if (LOCAL_HOST_RE.test(storefrontUrl)) {
      throw new Error(
        `[admin] Refusing to build for mode "${mode}" with local VITE_STOREFRONT_URL=${storefrontUrl}. Move localhost URLs to .env.development or pass --mode development.`,
      )
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5174,
    },
  }
})
