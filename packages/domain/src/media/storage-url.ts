import type { ProductResponse } from '../schemas/product'

/**
 * Resolves a product or media storage path into a displayable URL without depending on Vite globals.
 */
export function resolveStorageUrl(
  pathOrUrl: string | null | undefined,
  baseURL?: string,
): string | null {
  if (!pathOrUrl || typeof pathOrUrl !== 'string') {
    return null
  }
  const trimmed = pathOrUrl.trim()
  if (!trimmed) {
    return null
  }

  // Retired legacy assets
  if (trimmed.startsWith('/images/products/') || trimmed.startsWith('images/products/')) {
    return null
  }

  // Fully qualified URLs or browser local blobs
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed
  }

  // Extract base URL stripping /api/v1 or /v1 suffix
  const rawBase = baseURL ?? ''
  const base = rawBase.replace(/\/api\/v1\/?$/, '').replace(/\/v1\/?$/, '').replace(/\/+$/, '')

  if (trimmed.startsWith('products/')) {
    return `${base}/storage/${trimmed}`
  }
  if (trimmed.startsWith('/storage/')) {
    return `${base}${trimmed}`
  }
  if (trimmed.startsWith('storage/')) {
    return `${base}/${trimmed}`
  }
  if (trimmed.startsWith('/')) {
    return `${base}${trimmed}`
  }

  return `${base}/${trimmed}`
}

/**
 * Extracts the primary or first image URL from a product entity and resolves it through resolveStorageUrl.
 */
export function getProductMainImageUrl(
  product: Pick<ProductResponse, 'primary_image_url' | 'images'> | null | undefined,
  baseURL?: string,
): string | null {
  if (!product) return null
  const candidate =
    product.primary_image_url ||
    product.images?.find((img) => img.is_primary)?.url ||
    product.images?.[0]?.url ||
    null
  return resolveStorageUrl(candidate, baseURL)
}
