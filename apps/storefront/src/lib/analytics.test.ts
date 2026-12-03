import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ANALYTICS_CONSENT_STORAGE_KEY,
  GTAG_SCRIPT_ID,
  getAnalyticsConsent,
  initAnalytics,
  setAnalyticsConsent,
  track,
} from './analytics'

describe('GA4 analytics wrapper', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.head.innerHTML = ''
    delete window.dataLayer
    delete window.gtag
    vi.unstubAllEnvs()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('does not inject gtag.js when VITE_GA_MEASUREMENT_ID is unset', () => {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, 'accepted')
    expect(initAnalytics(null)).toBe(false)
    expect(document.getElementById(GTAG_SCRIPT_ID)).toBeNull()
  })

  it('does not inject gtag.js when consent is unset or declined', () => {
    expect(initAnalytics('G-TEST12345')).toBe(false)
    expect(document.getElementById(GTAG_SCRIPT_ID)).toBeNull()

    setAnalyticsConsent('declined', 'G-TEST12345')
    expect(getAnalyticsConsent()).toBe('declined')
    expect(initAnalytics('G-TEST12345')).toBe(false)
    expect(document.getElementById(GTAG_SCRIPT_ID)).toBeNull()
  })

  it('injects gtag.js at most once on accepted consent and configures send_page_view: false', () => {
    setAnalyticsConsent('accepted', 'G-TEST12345')
    expect(initAnalytics('G-TEST12345')).toBe(true)

    const scripts = document.querySelectorAll(`script#${GTAG_SCRIPT_ID}`)
    expect(scripts).toHaveLength(1)
    expect(scripts[0]).toHaveAttribute(
      'src',
      'https://www.googletagmanager.com/gtag/js?id=G-TEST12345',
    )

    const configEntry = (window.dataLayer ?? []).find(
      (entry) => Array.isArray(entry) && entry[0] === 'config',
    ) as unknown[] | undefined
    expect(configEntry).toEqual(['config', 'G-TEST12345', { send_page_view: false }])
  })

  it('strips query parameters and hashes from page_view location and path', () => {
    setAnalyticsConsent('accepted', 'G-TEST12345')
    const gtagSpy = vi.fn()
    window.gtag = gtagSpy

    track(
      'page_view',
      {
        page_path: '/en/checkout?promo=SECRET&token=abc#section',
        page_title: 'Checkout | Muftahy',
      },
      'G-TEST12345',
    )

    expect(gtagSpy).toHaveBeenCalledWith('event', 'page_view', {
      page_path: '/en/checkout',
      page_location: `${window.location.origin}/en/checkout`,
      page_title: 'Checkout | Muftahy',
    })
  })

  it('emits typed purchase events in EGP with transaction_id and items', () => {
    setAnalyticsConsent('accepted', 'G-TEST12345')
    const gtagSpy = vi.fn()
    window.gtag = gtagSpy

    track(
      'purchase',
      {
        transaction_id: 'ord-123',
        currency: 'EGP',
        value: '699.00',
        items: [
          {
            item_id: 'prod-1',
            item_name: 'Windows 11 Pro',
            item_category: 'operating-systems',
            price: '699.00',
            quantity: 1,
          },
        ],
      },
      'G-TEST12345',
    )

    expect(gtagSpy).toHaveBeenCalledWith('event', 'purchase', {
      transaction_id: 'ord-123',
      currency: 'EGP',
      value: '699.00',
      items: [
        {
          item_id: 'prod-1',
          item_name: 'Windows 11 Pro',
          item_category: 'operating-systems',
          price: '699.00',
          quantity: 1,
        },
      ],
    })
  })
})
