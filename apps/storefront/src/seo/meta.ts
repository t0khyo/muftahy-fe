import seoAr from '@workspace/i18n/locales/seo-ar'
import seoEn from '@workspace/i18n/locales/seo-en'
import type { SupportedLanguage } from '@workspace/i18n/types'
import { getProductMainImageUrl, resolveStorageUrl } from '@workspace/domain/media/storage-url'
import { richTextToPlainText } from '@workspace/domain/rich-text/rich-text'
import type { CategoryResponse, ProductResponse } from '@workspace/domain/schemas/product'
import { normalizeSeoSubPath, type RouteSeoKey } from './routes'

export type SeoDictionary = typeof seoEn

export const DEFAULT_OG_IMAGE_PATH = '/og-default.jpg'
export const DEFAULT_DESCRIPTION_MAX_LENGTH = 160

export interface HeadMetaInput {
  title: string
  description: string
  /** Route path without locale prefix, e.g. '/terms', '/about', or '' for home */
  path: string
  lang: SupportedLanguage
  siteUrl: string
  noIndex?: boolean
  ogType?: 'website' | 'article' | 'product'
  ogImage?: string | null
  apiBaseUrl?: string
}

export interface HeadMetaSpec {
  title: string
  description: string
  canonicalUrl: string
  alternates: {
    ar: string
    en: string
    xDefault: string
  }
  ogType: 'website' | 'article' | 'product'
  ogLocale: 'ar_EG' | 'en_US'
  ogSiteName: string
  ogTitle: string
  ogDescription: string
  ogUrl: string
  ogImage: string
  twitterCard: 'summary_large_image'
  twitterTitle: string
  twitterDescription: string
  twitterImage: string
  robots: 'noindex, nofollow' | null
}

/**
 * Returns the static SEO copy dictionary for a given locale without react-i18next runtime state.
 */
export function getSeoDictionary(lang: SupportedLanguage): SeoDictionary {
  return lang === 'ar' ? seoAr : seoEn
}

/**
 * Strips trailing slashes from a configured site origin.
 */
export function normalizeSiteUrl(siteUrl: string): string {
  return siteUrl.trim().replace(/\/+$/, '')
}

/**
 * Converts a relative asset or page path into an absolute URL anchored on siteUrl.
 */
export function toAbsoluteUrl(urlOrPath: string, siteUrl: string): string {
  const trimmed = urlOrPath.trim()
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  const cleanBase = normalizeSiteUrl(siteUrl)
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${cleanBase}${normalizedPath}`
}

/**
 * Strips HTML markup from rich text and trims to a clean 160-character SEO meta description.
 */
export function buildSeoDescription(
  rawText: string | null | undefined,
  fallback: string,
  maxLength = DEFAULT_DESCRIPTION_MAX_LENGTH,
): string {
  const plain = richTextToPlainText(rawText).replace(/\s+/g, ' ').trim()
  if (!plain) {
    return fallback
  }
  if (plain.length <= maxLength) {
    return plain
  }

  const limit = Math.max(10, maxLength - 3)
  const slice = plain.slice(0, limit)
  const lastSpace = slice.lastIndexOf(' ')
  if (lastSpace >= Math.floor(limit * 0.6)) {
    return `${slice.slice(0, lastSpace).trimEnd()}...`
  }
  return `${slice.trimEnd()}...`
}

/**
 * Resolves a product/category media path or explicit ogImage to an absolute HTTPS/origin URL,
 * falling back to '/og-default.jpg' when missing or retired.
 */
export function resolveOgImageUrl(
  rawImage: string | null | undefined,
  siteUrl: string,
  apiBaseUrl?: string,
): string {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)
  const trimmed = rawImage?.trim()
  if (!trimmed) {
    return `${cleanSiteUrl}${DEFAULT_OG_IMAGE_PATH}`
  }

  // Retired legacy product images must fall back to the default storefront OG image.
  if (trimmed.startsWith('/images/products/') || trimmed.startsWith('images/products/')) {
    return `${cleanSiteUrl}${DEFAULT_OG_IMAGE_PATH}`
  }

  // Root-relative storefront static assets (such as '/og-default.jpg') belong to the storefront origin.
  if (trimmed.startsWith('/') && !trimmed.startsWith('/storage/')) {
    return toAbsoluteUrl(trimmed, cleanSiteUrl)
  }

  const resolved = resolveStorageUrl(trimmed, apiBaseUrl)
  if (!resolved || resolved.startsWith('blob:') || resolved.startsWith('data:')) {
    return `${cleanSiteUrl}${DEFAULT_OG_IMAGE_PATH}`
  }
  return toAbsoluteUrl(resolved, cleanSiteUrl)
}

/**
 * Replaces simple {{token}} placeholders in SEO template strings.
 */
export function interpolateSeoTemplate(
  template: string,
  values: Record<string, string>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => values[key] ?? '')
}

/**
 * Picks localized display text for a product or category entity.
 */
export function pickLocalizedEntityText(
  lang: SupportedLanguage,
  fields: {
    defaultText?: string | null
    enText?: string | null
    arText?: string | null
  },
): string {
  if (lang === 'ar') {
    return fields.arText?.trim() || fields.enText?.trim() || fields.defaultText?.trim() || ''
  }
  return fields.enText?.trim() || fields.defaultText?.trim() || fields.arText?.trim() || ''
}

/**
 * Builds static route title & description from the dedicated SEO dictionary.
 */
export function getStaticRouteSeoCopy(
  routeKey: Exclude<RouteSeoKey, 'productDetail' | 'category'>,
  lang: SupportedLanguage,
): { title: string; description: string } {
  const dict = getSeoDictionary(lang)
  const entry = dict.routes[routeKey]
  return {
    title: entry.title,
    description: entry.description,
  }
}

/**
 * Resolves localized SEO metadata for a product detail page.
 */
export function resolveProductSeo({
  product,
  lang,
  siteUrl,
  apiBaseUrl,
}: {
  product: ProductResponse
  lang: SupportedLanguage
  siteUrl: string
  apiBaseUrl?: string
}): { title: string; description: string; ogImage: string; localizedName: string } {
  const dict = getSeoDictionary(lang)
  const localizedName =
    pickLocalizedEntityText(lang, {
      defaultText: product.name,
      enText: product.name_en,
      arText: product.name_ar,
    }) || product.name

  const rawDescription = pickLocalizedEntityText(lang, {
    defaultText: product.description,
    enText: product.description_en,
    arText: product.description_ar,
  })

  const fallbackDescription = interpolateSeoTemplate(dict.routes.productDetail.description, {
    product: localizedName,
  })
  const title = interpolateSeoTemplate(dict.routes.productDetail.title, {
    product: localizedName,
  })
  const description = buildSeoDescription(rawDescription, fallbackDescription)
  const mainImage = getProductMainImageUrl(product, apiBaseUrl)
  const ogImage = resolveOgImageUrl(mainImage, siteUrl, apiBaseUrl)

  return { title, description, ogImage, localizedName }
}

/**
 * Resolves localized SEO metadata for a category catalog page.
 */
export function resolveCategorySeo({
  category,
  lang,
}: {
  category: CategoryResponse
  lang: SupportedLanguage
}): { title: string; description: string; localizedName: string } {
  const dict = getSeoDictionary(lang)
  const localizedName =
    pickLocalizedEntityText(lang, {
      defaultText: category.name,
      enText: category.name_en,
      arText: category.name_ar,
    }) || category.name

  const rawDescription = pickLocalizedEntityText(lang, {
    defaultText: category.description,
    enText: category.description_en,
    arText: category.description_ar,
  })

  const fallbackDescription = interpolateSeoTemplate(dict.routes.category.description, {
    category: localizedName,
  })

  return {
    title: interpolateSeoTemplate(dict.routes.category.title, { category: localizedName }),
    description: buildSeoDescription(rawDescription, fallbackDescription),
    localizedName,
  }
}

/**
 * Builds the complete head tag metadata specification shared between React PageMeta and the Edge Worker.
 */
export function buildHeadMetaSpec({
  title,
  description,
  path,
  lang,
  siteUrl,
  noIndex = false,
  ogType = 'website',
  ogImage,
  apiBaseUrl,
}: HeadMetaInput): HeadMetaSpec {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)
  const subPath = normalizeSeoSubPath(path)
  const arUrl = `${cleanSiteUrl}/ar${subPath}`
  const enUrl = `${cleanSiteUrl}/en${subPath}`
  const canonicalUrl = lang === 'ar' ? arUrl : enUrl
  const dict = getSeoDictionary(lang)
  const resolvedImage = ogImage
    ? resolveOgImageUrl(ogImage, cleanSiteUrl, apiBaseUrl)
    : `${cleanSiteUrl}${DEFAULT_OG_IMAGE_PATH}`

  return {
    title,
    description,
    canonicalUrl,
    alternates: {
      ar: arUrl,
      en: enUrl,
      // Arabic in Egypt is the primary launch locale for Muftahy.
      xDefault: arUrl,
    },
    ogType,
    ogLocale: lang === 'ar' ? 'ar_EG' : 'en_US',
    ogSiteName: dict.siteName,
    ogTitle: title,
    ogDescription: description,
    ogUrl: canonicalUrl,
    ogImage: resolvedImage,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: resolvedImage,
    robots: noIndex ? 'noindex, nofollow' : null,
  }
}
