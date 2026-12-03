/**
 * Resolves the canonical public origin for storefront client-side metadata and JSON-LD builders.
 */
export function resolveSiteUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' &&
    typeof import.meta.env !== 'undefined' &&
    typeof import.meta.env.VITE_SITE_URL === 'string'
      ? import.meta.env.VITE_SITE_URL.trim()
      : ''

  if (envUrl) {
    return envUrl.replace(/\/+$/, '')
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '')
  }

  return 'https://muftahy.com'
}

/**
 * Resolves the configured API base URL for storage asset links without coupling PageMeta to @workspace/api/factory.
 */
export function resolveApiBaseUrl(): string | undefined {
  const envUrl =
    typeof import.meta !== 'undefined' &&
    typeof import.meta.env !== 'undefined' &&
    typeof import.meta.env.VITE_API_URL === 'string'
      ? import.meta.env.VITE_API_URL.trim()
      : ''

  if (envUrl) {
    return envUrl.replace(/\/+$/, '')
  }

  if (typeof process !== 'undefined' && process.env?.VITE_API_URL) {
    const procUrl = process.env.VITE_API_URL.trim()
    if (procUrl) {
      return procUrl.replace(/\/+$/, '')
    }
  }

  return undefined
}
