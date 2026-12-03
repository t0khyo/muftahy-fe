import type { SupportedLanguage } from '@workspace/i18n/types'

export const SEO_SUPPORTED_LANGS: readonly SupportedLanguage[] = ['ar', 'en'] as const

export const STATIC_INDEXABLE_ROUTES = [
  '',
  '/products',
  '/terms',
  '/privacy',
  '/refund-policy',
  '/delivery-policy',
  '/about',
  '/contact',
] as const

export const SEO_NOINDEX_SUBPATHS = [
  '/search',
  '/cart',
  '/checkout',
  '/design',
  '/login',
  '/register',
  '/forgot-password',
  '/account',
] as const

export type RouteSeoKey =
  | 'home'
  | 'products'
  | 'productDetail'
  | 'category'
  | 'terms'
  | 'privacy'
  | 'refundPolicy'
  | 'deliveryPolicy'
  | 'about'
  | 'contact'
  | 'search'
  | 'cart'
  | 'checkout'
  | 'design'
  | 'login'
  | 'register'
  | 'forgotPassword'
  | 'account'
  | 'notFound'

export interface MatchedStorefrontRoute {
  matched: boolean
  routeKey: RouteSeoKey
  lang: SupportedLanguage
  /** Route path without locale prefix, '' for home or '/terms' etc. */
  subPath: string
  /** Canonical subPath without trailing slash */
  canonicalSubPath: string
  noIndex: boolean
  slug?: string
}

const STATIC_ROUTE_KEY_MAP = new Map<string, RouteSeoKey>([
  ['', 'home'],
  ['/products', 'products'],
  ['/terms', 'terms'],
  ['/privacy', 'privacy'],
  ['/refund-policy', 'refundPolicy'],
  ['/delivery-policy', 'deliveryPolicy'],
  ['/about', 'about'],
  ['/contact', 'contact'],
  ['/search', 'search'],
  ['/cart', 'cart'],
  ['/checkout', 'checkout'],
  ['/design', 'design'],
  ['/login', 'login'],
  ['/register', 'register'],
  ['/forgot-password', 'forgotPassword'],
  ['/account', 'account'],
])

const NOINDEX_KEY_SET = new Set<RouteSeoKey>([
  'search',
  'cart',
  'checkout',
  'design',
  'login',
  'register',
  'forgotPassword',
  'account',
  'notFound',
])

/**
 * Normalizes a non-localized storefront route subpath ('', '/terms', etc.).
 */
export function normalizeSeoSubPath(path: string): string {
  const withoutHash = path.split('#')[0] ?? ''
  const withoutQuery = withoutHash.split('?')[0] ?? ''
  const trimmed = withoutQuery.trim()
  if (!trimmed || trimmed === '/') {
    return ''
  }
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return withLeadingSlash.replace(/\/+$/, '')
}

/**
 * Matches a localized storefront pathname (e.g. '/ar/products/win-11') to a canonical route descriptor.
 */
export function matchStorefrontRoute(
  pathname: string,
  options?: { isDev?: boolean },
): MatchedStorefrontRoute | null {
  const cleanPath = (pathname.split('#')[0] ?? '').split('?')[0] ?? ''
  const match = /^\/(ar|en)(?:\/(.*))?$/.exec(cleanPath)
  if (!match) {
    return null
  }

  const lang = match[1] as SupportedLanguage
  const rawRest = match[2] ?? ''
  const subPath = normalizeSeoSubPath(rawRest ? `/${rawRest}` : '')
  const isDev = options?.isDev ?? false

  const exactStatic = STATIC_ROUTE_KEY_MAP.get(subPath)
  if (exactStatic) {
    if (exactStatic === 'design' && !isDev) {
      return {
        matched: false,
        routeKey: 'notFound',
        lang,
        subPath,
        canonicalSubPath: subPath,
        noIndex: true,
      }
    }
    return {
      matched: true,
      routeKey: exactStatic,
      lang,
      subPath,
      canonicalSubPath: subPath,
      noIndex: NOINDEX_KEY_SET.has(exactStatic),
    }
  }

  if (subPath.startsWith('/account/')) {
    return {
      matched: true,
      routeKey: 'account',
      lang,
      subPath,
      canonicalSubPath: subPath,
      noIndex: true,
    }
  }

  const productMatch = /^\/products\/([^/]+)$/.exec(subPath)
  if (productMatch && productMatch[1]) {
    const slug = decodeURIComponent(productMatch[1])
    return {
      matched: true,
      routeKey: 'productDetail',
      lang,
      subPath,
      canonicalSubPath: subPath,
      noIndex: false,
      slug,
    }
  }

  const categoryMatch = /^\/categories\/([^/]+)$/.exec(subPath)
  if (categoryMatch && categoryMatch[1]) {
    const slug = decodeURIComponent(categoryMatch[1])
    return {
      matched: true,
      routeKey: 'category',
      lang,
      subPath,
      canonicalSubPath: subPath,
      noIndex: false,
      slug,
    }
  }

  return {
    matched: false,
    routeKey: 'notFound',
    lang,
    subPath,
    canonicalSubPath: subPath,
    noIndex: true,
  }
}
