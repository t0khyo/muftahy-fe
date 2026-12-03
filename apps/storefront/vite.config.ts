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
        `[storefront] Refusing to build for mode "${mode}" with local VITE_API_URL=${apiUrl}. Move localhost URLs to .env.development or pass --mode development.`,
      )
    }
    if (!apiUrl) {
      console.warn(
        `[storefront] WARNING: ${mode} build has VITE_API_URL unset and will fall back to "/api/v1". Set a public HTTPS API URL in .env.${mode} or Cloudflare/CI build variables before deploying.`,
      )
    }
    const siteUrl = env.VITE_SITE_URL || ''
    if (LOCAL_HOST_RE.test(siteUrl)) {
      throw new Error(
        `[storefront] Refusing to build for mode "${mode}" with local VITE_SITE_URL=${siteUrl}. Move localhost URLs to .env.development or pass --mode development.`,
      )
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
              },
              {
                name: 'i18n-vendor',
                test: /node_modules[\\/](i18next|react-i18next)[\\/]/,
              },
              {
                name: 'query-vendor',
                test: /node_modules[\\/]@tanstack[\\/]react-query[\\/]/,
              },
            ],
          },
        },
      },
    },
    server: {
      port: 5173,
    },
  }
})
