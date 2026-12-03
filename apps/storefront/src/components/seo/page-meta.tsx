import { useLayoutEffect } from 'react'
import type { SupportedLanguage } from '@workspace/i18n/types'
import { buildHeadMetaSpec } from '../../seo/meta'
import { resolveApiBaseUrl, resolveSiteUrl } from './site-url'

export interface PageMetaProps {
  title: string
  description: string
  /** Route path without locale prefix, e.g. '/terms', '/about', or '' for home */
  path: string
  lang: SupportedLanguage
  noIndex?: boolean
  ogType?: 'website' | 'article' | 'product'
  ogImage?: string | null
}

/**
 * Renders React 19 hoisted document head metadata and clears any Worker-injected
 * edge meta tags once React commits updated route metadata.
 */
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
  const apiBaseUrl = resolveApiBaseUrl()
  const spec = buildHeadMetaSpec({
    title,
    description,
    path,
    lang,
    siteUrl,
    noIndex,
    ogType,
    ogImage,
    apiBaseUrl,
  })

  useLayoutEffect(() => {
    for (const element of document.head.querySelectorAll('[data-edge-meta="meta"]')) {
      element.remove()
    }
  }, [spec.title, spec.description, spec.canonicalUrl, spec.robots, spec.ogImage])

  return (
    <>
      <title>{spec.title}</title>
      <meta name="description" content={spec.description} />
      <link rel="canonical" href={spec.canonicalUrl} />
      <link rel="alternate" hrefLang="ar" href={spec.alternates.ar} />
      <link rel="alternate" hrefLang="en" href={spec.alternates.en} />
      <link rel="alternate" hrefLang="x-default" href={spec.alternates.xDefault} />
      <meta property="og:type" content={spec.ogType} />
      <meta property="og:locale" content={spec.ogLocale} />
      <meta property="og:site_name" content={spec.ogSiteName} />
      <meta property="og:title" content={spec.ogTitle} />
      <meta property="og:description" content={spec.ogDescription} />
      <meta property="og:url" content={spec.ogUrl} />
      <meta property="og:image" content={spec.ogImage} />
      <meta name="twitter:card" content={spec.twitterCard} />
      <meta name="twitter:title" content={spec.twitterTitle} />
      <meta name="twitter:description" content={spec.twitterDescription} />
      <meta name="twitter:image" content={spec.twitterImage} />
      {spec.robots ? <meta name="robots" content={spec.robots} /> : null}
    </>
  )
}
