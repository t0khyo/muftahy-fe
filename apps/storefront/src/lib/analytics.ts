export const ANALYTICS_CONSENT_STORAGE_KEY = 'muftahy-analytics-consent'
export const GTAG_SCRIPT_ID = 'muftahy-gtag-js'

export type AnalyticsConsent = 'accepted' | 'declined'

export interface AnalyticsItem {
  item_id: string
  item_name: string
  item_category?: string
  price?: string
  quantity?: number
}

export interface AnalyticsEventMap {
  page_view: {
    page_path: string
    page_title?: string
    page_location?: string
  }
  view_item_list: {
    item_list_id?: string
    item_list_name?: string
    items: AnalyticsItem[]
  }
  view_item: {
    currency: 'EGP'
    value: string
    items: AnalyticsItem[]
  }
  search: {
    search_term: string
  }
  add_to_cart: {
    currency: 'EGP'
    value: string
    items: AnalyticsItem[]
  }
  remove_from_cart: {
    currency: 'EGP'
    value: string
    items: AnalyticsItem[]
  }
  begin_checkout: {
    currency: 'EGP'
    value: string
    items: AnalyticsItem[]
  }
  purchase: {
    transaction_id: string
    currency: 'EGP'
    value: string
    items: AnalyticsItem[]
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

/**
 * Returns the trimmed GA4 measurement ID if configured, or null when analytics is disabled.
 */
export function getMeasurementId(override?: string | null): string | null {
  if (override !== undefined) {
    const trimmed = override?.trim()
    return trimmed ? trimmed : null
  }
  const raw =
    typeof import.meta !== 'undefined' && typeof import.meta.env !== 'undefined'
      ? import.meta.env.VITE_GA_MEASUREMENT_ID
      : undefined
  const trimmed = typeof raw === 'string' ? raw.trim() : ''
  return trimmed ? trimmed : null
}

/**
 * Reads stored analytics consent without throwing when storage is restricted.
 */
export function getAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    const stored = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY)
    if (stored === 'accepted' || stored === 'declined') {
      return stored
    }
    return null
  } catch {
    return null
  }
}

/**
 * Persists user analytics consent and initializes gtag.js when accepted.
 */
export function setAnalyticsConsent(
  choice: AnalyticsConsent,
  measurementIdOverride?: string | null,
): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, choice)
    } catch {
      // Ignore storage failures in restricted browsing contexts
    }
  }

  if (choice === 'accepted') {
    initAnalytics(measurementIdOverride)
  }
}

function stripQueryAndHash(rawPath: string): string {
  const withoutHash = rawPath.split('#')[0] ?? ''
  const withoutQuery = withoutHash.split('?')[0] ?? ''
  if (!withoutQuery) return '/'
  return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`
}

/**
 * Lazily injects gtag.js once when measurement ID is set and analytics consent is accepted.
 */
export function initAnalytics(measurementIdOverride?: string | null): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }
  const measurementId = getMeasurementId(measurementIdOverride)
  if (!measurementId) {
    return false
  }
  if (getAnalyticsConsent() !== 'accepted') {
    return false
  }

  if (!Array.isArray(window.dataLayer)) {
    window.dataLayer = []
  }
  if (typeof window.gtag !== 'function') {
    const dataLayer = window.dataLayer
    window.gtag = function gtag(...args: unknown[]) {
      dataLayer.push(args)
    }
  }

  if (!document.getElementById(GTAG_SCRIPT_ID)) {
    const script = document.createElement('script')
    script.id = GTAG_SCRIPT_ID
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
    document.head.appendChild(script)

    window.gtag('js', new Date())
    window.gtag('config', measurementId, { send_page_view: false })
  }

  return true
}

/**
 * Emits a typed GA4 allowlisted event only when GA4 is configured and consent is accepted.
 */
export function track<K extends keyof AnalyticsEventMap>(
  event: K,
  params: AnalyticsEventMap[K],
  measurementIdOverride?: string | null,
): void {
  if (!initAnalytics(measurementIdOverride) || typeof window.gtag !== 'function') {
    return
  }

  if (event === 'page_view') {
    const pageViewParams = params as AnalyticsEventMap['page_view']
    const cleanPath = stripQueryAndHash(pageViewParams.page_path)
    window.gtag('event', 'page_view', {
      page_path: cleanPath,
      page_location: `${window.location.origin}${cleanPath}`,
      ...(pageViewParams.page_title ? { page_title: pageViewParams.page_title } : {}),
    })
    return
  }

  window.gtag('event', event, params)
}
