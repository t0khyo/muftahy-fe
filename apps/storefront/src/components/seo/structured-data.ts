import {
  buildWhatsAppUrl,
  SOCIAL_PLATFORMS,
  type PublicSettingsResponse,
} from '@workspace/domain/schemas/settings'
import type { SupportedLanguage } from '@workspace/i18n/types'

export interface BreadcrumbJsonLdItem {
  name: string
  path: string
}

const FALLBACK_SITE_URL = 'https://muftahy.com'

export function resolveSiteUrl(): string {
  const configured = import.meta.env.VITE_SITE_URL?.trim().replace(/\/+$/, '')
  if (configured) return configured
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin.replace(/\/+$/, '')
  }
  return FALLBACK_SITE_URL
}

function toAbsoluteUrl(pathOrUrl: string, siteUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  const normalizedBase = siteUrl.replace(/\/+$/, '')
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${normalizedBase}${normalizedPath}`
}

export function buildBreadcrumbListJsonLd(
  items: BreadcrumbJsonLdItem[],
  siteUrl: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path, siteUrl),
    })),
  }
}

export interface OrganizationJsonLdOptions {
  siteUrl: string
  lang: SupportedLanguage
  settings?: PublicSettingsResponse | null
}

export function buildOrganizationJsonLd({
  siteUrl,
  lang,
  settings,
}: OrganizationJsonLdOptions): Record<string, unknown> {
  const normalizedBase = siteUrl.replace(/\/+$/, '')
  const socialUrls = SOCIAL_PLATFORMS.map((platform) => settings?.social_links?.[platform]).filter(
    (url): url is string => Boolean(url && url.trim().length > 0),
  )

  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number)
  const supportEmail = settings?.support_email?.trim() || undefined

  const contactPoint: Record<string, unknown> | undefined =
    whatsappUrl || supportEmail
      ? {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          availableLanguage: ['Arabic', 'English'],
          areaServed: ['EG'],
          ...(supportEmail ? { email: supportEmail } : {}),
          ...(whatsappUrl ? { url: whatsappUrl } : {}),
        }
      : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: lang === 'ar' ? 'مفتاحي' : 'Muftahy',
    alternateName: lang === 'ar' ? 'Muftahy' : 'مفتاحي',
    url: `${normalizedBase}/${lang}`,
    logo: `${normalizedBase}/logo.svg`,
    ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
    ...(contactPoint ? { contactPoint } : {}),
  }
}

export interface ContactPageJsonLdOptions {
  siteUrl: string
  lang: SupportedLanguage
  name: string
  description: string
  settings?: PublicSettingsResponse | null
}

export function buildContactPageJsonLd({
  siteUrl,
  lang,
  name,
  description,
  settings,
}: ContactPageJsonLdOptions): Record<string, unknown> {
  const normalizedBase = siteUrl.replace(/\/+$/, '')
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name,
    description,
    url: `${normalizedBase}/${lang}/contact`,
    inLanguage: lang === 'ar' ? 'ar-EG' : 'en-US',
    mainEntity: buildOrganizationJsonLd({ siteUrl, lang, settings }),
  }
}
