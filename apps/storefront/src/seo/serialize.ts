import { normalizeSiteUrl, type HeadMetaSpec } from './meta'
import { normalizeSeoSubPath } from './routes'

export interface SitemapUrlEntry {
  subPath: string
  lastmod?: string
}

/**
 * Escapes characters that can break out of an HTML attribute quoted with double quotes.
 */
export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/**
 * Escapes text content safely for HTML elements such as <title>.
 */
export function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Safely serializes JSON-LD so embedded '<' characters cannot terminate a <script> element.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export interface RenderHeadTagsOptions {
  preloadImageUrl?: string | null
}

/**
 * Renders HTML head tags for edge injection, stamped with data-edge-meta markers so React can
 * safely remove stale pre-rendered tags when navigating client-side.
 */
export function renderHeadTagsHtml(
  spec: HeadMetaSpec,
  jsonLdPayloads: Array<Record<string, unknown> | null | undefined> = [],
  options?: RenderHeadTagsOptions,
): string {
  const lines: string[] = [
    `<title data-edge-meta="meta">${escapeHtmlText(spec.title)}</title>`,
    `<meta data-edge-meta="meta" name="description" content="${escapeHtmlAttr(spec.description)}" />`,
    `<link data-edge-meta="meta" rel="canonical" href="${escapeHtmlAttr(spec.canonicalUrl)}" />`,
    `<link data-edge-meta="meta" rel="alternate" hreflang="ar" href="${escapeHtmlAttr(spec.alternates.ar)}" />`,
    `<link data-edge-meta="meta" rel="alternate" hreflang="en" href="${escapeHtmlAttr(spec.alternates.en)}" />`,
    `<link data-edge-meta="meta" rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(spec.alternates.xDefault)}" />`,
    `<meta data-edge-meta="meta" property="og:type" content="${escapeHtmlAttr(spec.ogType)}" />`,
    `<meta data-edge-meta="meta" property="og:locale" content="${escapeHtmlAttr(spec.ogLocale)}" />`,
    `<meta data-edge-meta="meta" property="og:site_name" content="${escapeHtmlAttr(spec.ogSiteName)}" />`,
    `<meta data-edge-meta="meta" property="og:title" content="${escapeHtmlAttr(spec.ogTitle)}" />`,
    `<meta data-edge-meta="meta" property="og:description" content="${escapeHtmlAttr(spec.ogDescription)}" />`,
    `<meta data-edge-meta="meta" property="og:url" content="${escapeHtmlAttr(spec.ogUrl)}" />`,
    `<meta data-edge-meta="meta" property="og:image" content="${escapeHtmlAttr(spec.ogImage)}" />`,
    `<meta data-edge-meta="meta" name="twitter:card" content="${escapeHtmlAttr(spec.twitterCard)}" />`,
    `<meta data-edge-meta="meta" name="twitter:title" content="${escapeHtmlAttr(spec.twitterTitle)}" />`,
    `<meta data-edge-meta="meta" name="twitter:description" content="${escapeHtmlAttr(spec.twitterDescription)}" />`,
    `<meta data-edge-meta="meta" name="twitter:image" content="${escapeHtmlAttr(spec.twitterImage)}" />`,
  ]

  if (spec.robots) {
    lines.push(
      `<meta data-edge-meta="meta" name="robots" content="${escapeHtmlAttr(spec.robots)}" />`,
    )
  }

  if (options?.preloadImageUrl) {
    lines.push(
      `<link data-edge-meta="meta" rel="preload" as="image" fetchpriority="high" href="${escapeHtmlAttr(options.preloadImageUrl)}" />`,
    )
  }

  for (const payload of jsonLdPayloads) {
    if (!payload) continue
    lines.push(
      `<script data-edge-meta="jsonld" type="application/ld+json">${serializeJsonLd(payload)}</script>`,
    )
  }

  return lines.join('\n')
}

/**
 * Serializes bilingual sitemap.xml entries with ar, en, and ar x-default alternate links.
 */
export function serializeSitemapXml(
  siteUrl: string,
  entries: SitemapUrlEntry[],
): string {
  const cleanSiteUrl = normalizeSiteUrl(siteUrl)
  const seen = new Set<string>()
  const uniqueEntries: SitemapUrlEntry[] = []

  for (const entry of entries) {
    const normalized = normalizeSeoSubPath(entry.subPath)
    if (seen.has(normalized)) continue
    seen.add(normalized)
    uniqueEntries.push({
      subPath: normalized,
      lastmod: entry.lastmod,
    })
  }

  const urlBlocks: string[] = []

  for (const entry of uniqueEntries) {
    const arUrl = `${cleanSiteUrl}/ar${entry.subPath}`
    const enUrl = `${cleanSiteUrl}/en${entry.subPath}`
    const lastmodTag = entry.lastmod
      ? `\n    <lastmod>${escapeHtmlText(entry.lastmod)}</lastmod>`
      : ''
    const alternates = [
      `    <xhtml:link rel="alternate" hreflang="ar" href="${escapeHtmlAttr(arUrl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtmlAttr(enUrl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(arUrl)}" />`,
    ].join('\n')

    for (const loc of [arUrl, enUrl]) {
      urlBlocks.push(
        `  <url>\n    <loc>${escapeHtmlText(loc)}</loc>${lastmodTag}\n${alternates}\n  </url>`,
      )
    }
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlBlocks,
    '</urlset>',
  ].join('\n')
}
