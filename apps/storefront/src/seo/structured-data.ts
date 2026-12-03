import { buildWhatsAppUrl, type PublicSettingsResponse } from '@workspace/domain/schemas/settings'
import type { ProductResponse, StockStatus } from '@workspace/domain/schemas/product'
import type { SupportedLanguage } from '@workspace/i18n/types'
import {
  buildSeoDescription,
  getSeoDictionary,
  normalizeSiteUrl,
  pickLocalizedEntityText,
  resolveOgImageUrl,
} from './meta'
import { normalizeSeoSubPath } from './routes'

export interface BreadcrumbItem {
  name: string
  /** Path including locale prefix, e.g. '/en', '/ar/contact' */
  path: string
}

export interface OrganizationJsonLdInput {
  siteUrl: string
  lang: SupportedLanguage
  settings?: PublicSettingsResponse | null
}

export interface ContactPageJsonLdInput extends OrganizationJsonLdInput {
  name: string
  description: string
}

export interface WebSiteJsonLdInput {
  siteUrl: string
  lang: SupportedLanguage
}

export interface FaqJsonLdItem {
  question: string
  answer: string
}

export interface CollectionPageJsonLdInput {
  siteUrl: string
  lang: SupportedLanguage
  /** Route path without locale prefix, e.g. '/products' or '/categories/windows' */
  path: string
  name: string
  description: string
  items?: Array<{ name: string; path: string }>
}

export interface ProductJsonLdInput {
  product: ProductResponse
  lang: SupportedLanguage
  siteUrl: string
  apiBaseUrl?: string
}

/**
 * Extracts valid public social profile URLs from storefront settings.
 */
function collectSameAsUrls(settings?: PublicSettingsResponse | null): string[] {
  if (!settings?.social_links) {
    return []
  }

  return Object.values(settings.social_links).filter(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  )
}

/**
 * Maps internal inventory stock status values into Schema.org ItemAvailability URIs.
 */
export function mapStockStatusToSchemaAvailability(stockStatus: StockStatus): string {
  switch (stockStatus) {
    case 'in_stock':
      return 'https://schema.org/InStock'
    case 'preorder':
      return 'https://schema.org/PreOrder'
    case 'out_of_stock':
      return 'https://schema.org/OutOfStock'
  }
}

/**
 * Builds Schema.org BreadcrumbList structured data.
 */
export function buildBreadcrumbListJsonLd(
  items: BreadcrumbItem[],
  siteUrl: string,
): Record<string, unknown> {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => {
      const normalized = item.path.startsWith('/') ? item.path : `/${item.path}`
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: `${cleanSiteUrl}${normalized}`,
      }
    }),
  }
}

/**
 * Builds Schema.org Organization structured data from public settings without hardcoding contacts.
 */
export function buildOrganizationJsonLd({
  siteUrl,
  lang,
  settings,
}: OrganizationJsonLdInput): Record<string, unknown> {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)
  const dict = getSeoDictionary(lang)
  const sameAs = collectSameAsUrls(settings)
  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number)
  const supportEmail = settings?.support_email?.trim() || null

  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${cleanSiteUrl}/#organization`,
    name: dict.siteName,
    description: dict.schema.organizationDescription,
    url: `${cleanSiteUrl}/${lang}`,
    logo: `${cleanSiteUrl}/favicon.svg`,
  }

  if (sameAs.length > 0) {
    org.sameAs = sameAs
  }

  if (whatsappUrl || supportEmail) {
    const contactPoint: Record<string, unknown> = {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      areaServed: 'EG',
      availableLanguage: ['Arabic', 'English'],
    }
    if (supportEmail) {
      contactPoint.email = supportEmail
    }
    if (whatsappUrl) {
      contactPoint.url = whatsappUrl
    }
    org.contactPoint = contactPoint
  }

  return org
}

/**
 * Builds Schema.org WebSite structured data with SearchAction pointing to localized storefront search.
 */
export function buildWebSiteJsonLd({
  siteUrl,
  lang,
}: WebSiteJsonLdInput): Record<string, unknown> {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)
  const dict = getSeoDictionary(lang)

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${cleanSiteUrl}/${lang}#website`,
    url: `${cleanSiteUrl}/${lang}`,
    name: dict.siteName,
    inLanguage: lang === 'ar' ? 'ar-EG' : 'en-US',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${cleanSiteUrl}/${lang}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

/**
 * Builds Schema.org ContactPage structured data wrapping Organization details.
 */
export function buildContactPageJsonLd({
  siteUrl,
  lang,
  name,
  description,
  settings,
}: ContactPageJsonLdInput): Record<string, unknown> {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)
  const org = buildOrganizationJsonLd({ siteUrl: cleanSiteUrl, lang, settings })
  const organizationEntity: Record<string, unknown> = { ...org }
  delete organizationEntity['@context']

  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name,
    description,
    url: `${cleanSiteUrl}/${lang}/contact`,
    inLanguage: lang === 'ar' ? 'ar-EG' : 'en-US',
    mainEntity: organizationEntity,
  }
}

/**
 * Builds Schema.org FAQPage structured data for non-empty Q&A lists.
 */
export function buildFaqPageJsonLd(
  items: FaqJsonLdItem[],
): Record<string, unknown> | null {
  const validItems = items
    .map((item) => ({
      question: item.question.trim(),
      answer: item.answer.trim(),
    }))
    .filter((item) => item.question.length > 0 && item.answer.length > 0)

  if (validItems.length === 0) {
    return null
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: validItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

/**
 * Builds Schema.org CollectionPage structured data for catalog and category pages.
 */
export function buildCollectionPageJsonLd({
  siteUrl,
  lang,
  path,
  name,
  description,
  items,
}: CollectionPageJsonLdInput): Record<string, unknown> {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)
  const subPath = normalizeSeoSubPath(path)

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: `${cleanSiteUrl}/${lang}${subPath}`,
    inLanguage: lang === 'ar' ? 'ar-EG' : 'en-US',
  }

  if (items && items.length > 0) {
    schema.mainEntity = {
      '@type': 'ItemList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: `${cleanSiteUrl}${item.path.startsWith('/') ? item.path : `/${item.path}`}`,
      })),
    }
  }

  return schema
}

/**
 * Builds Schema.org Product structured data priced in EGP with Schema.org availability status.
 */
export function buildProductJsonLd({
  product,
  lang,
  siteUrl,
  apiBaseUrl,
}: ProductJsonLdInput): Record<string, unknown> {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)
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
  const fallbackDescription = `${localizedName} | ${dict.siteName}`
  const description = buildSeoDescription(rawDescription, fallbackDescription, 500)

  const categoryName = pickLocalizedEntityText(lang, {
    defaultText: product.category?.name,
    enText: product.category?.name_en,
    arText: product.category?.name_ar,
  })

  const rawImage =
    product.primary_image_url ||
    product.images?.find((img) => img.is_primary)?.url ||
    product.images?.[0]?.url ||
    null

  const productUrl = `${cleanSiteUrl}/${lang}/products/${encodeURIComponent(product.slug)}`

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: localizedName,
    description,
    sku: product.sku,
    url: productUrl,
    image: [resolveOgImageUrl(rawImage, cleanSiteUrl, apiBaseUrl)],
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'EGP',
      price: product.effective_price,
      availability: mapStockStatusToSchemaAvailability(product.stock_status),
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: dict.siteName,
      },
    },
  }

  if (categoryName) {
    schema.category = categoryName
  }

  return schema
}
