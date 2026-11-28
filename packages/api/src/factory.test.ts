import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getCartService,
  getProductService,
  getSettingsService,
  setAdminRateLimitHandler,
  setStorefrontRateLimitHandler,
} from './factory'

function create429Response(retryAfter = '42'): Response {
  return new Response(
    JSON.stringify({
      error_code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests',
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': retryAfter,
      },
    },
  )
}

describe('ServiceRegistry rate limit handlers', () => {
  afterEach(() => {
    setStorefrontRateLimitHandler(undefined)
    setAdminRateLimitHandler(undefined)
    vi.restoreAllMocks()
  })

  it('invokes storefront rate limit handler on 429 for authenticated and public storefront services', async () => {
    const storefrontHandler = vi.fn()
    const adminHandler = vi.fn()
    setStorefrontRateLimitHandler(storefrontHandler)
    setAdminRateLimitHandler(adminHandler)

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => create429Response('42'))

    const opts = { baseURL: 'https://storefront-rate-limit-test.local/api/v1' }
    await expect(getProductService('storefront', opts).getProducts()).rejects.toThrow()
    await expect(getSettingsService('storefront', opts).getPublicSettings()).rejects.toThrow()
    await expect(getCartService('storefront', opts).getCart()).rejects.toThrow()

    expect(storefrontHandler).toHaveBeenCalledTimes(3)
    expect(storefrontHandler).toHaveBeenNthCalledWith(1, 42)
    expect(storefrontHandler).toHaveBeenNthCalledWith(2, 42)
    expect(storefrontHandler).toHaveBeenNthCalledWith(3, 42)
    expect(adminHandler).not.toHaveBeenCalled()
  })

  it('stops invoking storefront handler after clearing it', async () => {
    const storefrontHandler = vi.fn()
    setStorefrontRateLimitHandler(storefrontHandler)

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => create429Response('15'))

    const opts = { baseURL: 'https://storefront-rate-limit-clear.local/api/v1' }
    await expect(getProductService('storefront', opts).getProducts()).rejects.toThrow()
    expect(storefrontHandler).toHaveBeenCalledTimes(1)

    setStorefrontRateLimitHandler(undefined)
    await expect(getProductService('storefront', opts).getProducts()).rejects.toThrow()
    expect(storefrontHandler).toHaveBeenCalledTimes(1)
  })
})
