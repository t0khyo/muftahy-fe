import type { SupportedLanguage } from '@workspace/i18n/types'
import { resolveSiteUrl } from './structured-data'

export interface PageMetaProps {
  title: string
  description: string
  /** Route path without locale prefix, e.g. '/terms', '/about', or '' for home */
  path: string
  lang: SupportedLanguage
  noIndex?: boolean
  ogType?: 'website' | 'article'
  ogImage?: string
}

function normalizeSubPath(path: string): string {
  const trimmed = path.trim()
  if (!trimmed || trimmed === '/') return ''
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return withLeadingSlash.replace(/\/+$/, '')
}

export function PageMeta({
  title,
  description,
  path,
  lang,
  noIndex = false,
  ogType = 'website',
  ogImage,
}: PageMetaProps) {
  const siteUrl = resolveSiteUrl()
  const subPath = normalizeSubPath(path)

  const arUrl = `${siteUrl}/ar${subPath}`
  const enUrl = `${siteUrl}/en${subPath}`
  const canonicalUrl = lang === 'ar' ? arUrl : enUrl
  const resolvedOgImage = ogImage
    ? /^https?:\/\//i.test(ogImage)
      ? ogImage
      : `${siteUrl}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`
    : undefined

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noIndex ? <meta name="robots" content="noindex, nofollow" /> : null}
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="ar" href={arUrl} />
      <link rel="alternate" hrefLang="en" href={enUrl} />
      <link rel="alternate" hrefLang="x-default" href={arUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={lang === 'ar' ? 'مفتاحي' : 'Muftahy'} />
      <meta property="og:locale" content={lang === 'ar' ? 'ar_EG' : 'en_US'} />
      <meta property="og:locale:alternate" content={lang === 'ar' ? 'en_US' : 'ar_EG'} />
      {resolvedOgImage ? <meta property="og:image" content={resolvedOgImage} /> : null}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {resolvedOgImage ? <meta name="twitter:image" content={resolvedOgImage} /> : null}
    </>
  )
}
