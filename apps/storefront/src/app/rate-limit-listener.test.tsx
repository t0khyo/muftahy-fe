import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nextProvider } from 'react-i18next'
import { i18n } from '@workspace/i18n/config'
import { getProductService, setStorefrontRateLimitHandler } from '@workspace/api/factory'
import { toast } from '@workspace/ui/components/sonner'
import { RateLimitListener, STOREFRONT_RATE_LIMIT_TOAST_ID } from './rate-limit-listener'

describe('RateLimitListener', () => {
  beforeEach(() => {
    vi.spyOn(toast, 'error').mockImplementation(() => STOREFRONT_RATE_LIMIT_TOAST_ID)
  })

  afterEach(() => {
    setStorefrontRateLimitHandler(undefined)
    vi.restoreAllMocks()
  })

  it('shows a localized deduplicated toast in English on 429 and unregisters on unmount', async () => {
    await i18n.changeLanguage('en')
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () =>
        new Response(JSON.stringify({ error_code: 'RATE_LIMIT_EXCEEDED', message: 'Slow down' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Retry-After': '30' },
        }),
    )

    const { unmount } = render(
      <I18nextProvider i18n={i18n}>
        <RateLimitListener />
      </I18nextProvider>,
    )

    const service = getProductService('storefront', {
      baseURL: 'https://listener-en-test.local/api/v1',
    })
    await expect(service.getProducts()).rejects.toThrow()

    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(toast.error).toHaveBeenCalledWith(
      'Too many requests. Please wait a moment and try again.',
      { id: STOREFRONT_RATE_LIMIT_TOAST_ID },
    )

    unmount()
    await expect(service.getProducts()).rejects.toThrow()
    expect(toast.error).toHaveBeenCalledTimes(1)
  })

  it('shows the localized Arabic generic message on 429', async () => {
    await i18n.changeLanguage('ar')
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () =>
        new Response(JSON.stringify({ error_code: 'RATE_LIMIT_EXCEEDED', message: 'Slow down' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        }),
    )

    render(
      <I18nextProvider i18n={i18n}>
        <RateLimitListener />
      </I18nextProvider>,
    )

    const service = getProductService('storefront', {
      baseURL: 'https://listener-ar-test.local/api/v1',
    })
    await expect(service.getProducts()).rejects.toThrow()

    expect(toast.error).toHaveBeenCalledWith(
      'تم إرسال طلبات كثيرة جداً. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
      { id: STOREFRONT_RATE_LIMIT_TOAST_ID },
    )
  })
})
