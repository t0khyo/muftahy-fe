import { z } from 'zod'
import {
  categoryDetailResponseSchema,
  categoryResponseSchema,
  productResponseSchema,
  SLUG_REGEX,
  UUID_REGEX,
} from '@workspace/domain/schemas/product'
import {
  publicSettingsResponseSchema,
  type PublicSettingsResponse,
} from '@workspace/domain/schemas/settings'
import type { SupportedLanguage } from '@workspace/i18n/types'
import {
  buildHeadMetaSpec,
  DEFAULT_OG_IMAGE_PATH,
  getSeoDictionary,
  getStaticRouteSeoCopy,
  normalizeSiteUrl,
  pickLocalizedEntityText,
  resolveCategorySeo,
  resolveProductSeo,
} from '../src/seo/meta'
import { matchStorefrontRoute, STATIC_INDEXABLE_ROUTES } from '../src/seo/routes'
import {
  renderHeadTagsHtml,
  serializeSitemapXml,
  type SitemapUrlEntry,
} from '../src/seo/serialize'
import {
  buildBreadcrumbListJsonLd,
  buildCollectionPageJsonLd,
  buildContactPageJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
  buildWebSiteJsonLd,
} from '../src/seo/structured-data'

export interface Env {
  ASSETS: Fetcher
  SITE_URL?: string
  API_BASE_URL?: string
}

export interface HtmlRewriterElementLike {
  setAttribute(name: string, value: string): unknown
  remove(): unknown
  append(content: string, options?: { html?: boolean }): unknown
}

export interface HtmlRewriterHandlerLike {
  element(element: HtmlRewriterElementLike): void | Promise<void>
}

export interface HtmlRewriterLike {
  on(selector: string, handler: HtmlRewriterHandlerLike): HtmlRewriterLike
  transform(response: Response): Response
}

export interface CacheLike {
  match(request: RequestInfo | URL): Promise<Response | undefined>
  put(request: RequestInfo | URL, response: Response): Promise<void>
}

export interface WorkerDeps {
  fetchFn?: typeof fetch
  getCache?: () => CacheLike | undefined
  createHtmlRewriter?: () => HtmlRewriterLike
}

const ARABIC_COUNTRY_CODES = new Set([
  'EG',
  'SA',
  'AE',
  'KW',
  'QA',
  'BH',
  'OM',
  'JO',
  'LB',
  'IQ',
  'SY',
  'YE',
  'PS',
  'SD',
  'LY',
  'TN',
  'DZ',
  'MA',
  'MR',
  'DJ',
  'SO',
  'KM',
])

const EDGE_DOCUMENT_TIMEOUT_MS = 800
const EDGE_SITEMAP_TIMEOUT_MS = 2000
const API_SUCCESS_CACHE_SECONDS = 300
const API_NOT_FOUND_CACHE_SECONDS = 60
const SITEMAP_CACHE_SECONDS = 3600

function getDefaultCache(): CacheLike | undefined {
  if (typeof caches !== 'undefined' && 'default' in caches) {
    return (caches as unknown as { default: CacheLike }).default
  }
  return undefined
}

function getDefaultHtmlRewriter(): HtmlRewriterLike {
  return new HTMLRewriter()
}

function resolveConfiguredSiteUrl(env: Env, requestUrl: URL): string {
  const configured = env.SITE_URL?.trim()
  if (configured) {
    return normalizeSiteUrl(configured)
  }
  return normalizeSiteUrl(requestUrl.origin)
}

function normalizeApiBaseUrl(raw?: string): string | null {
  const trimmed = raw?.trim().replace(/\/+$/, '')
  return trimmed ? trimmed : null
}

/**
 * Resolves launch locale for '/' redirects using Accept-Language first,
 * then Cloudflare CF-IPCountry, defaulting to Arabic ('ar') for Egypt.
 */
export function resolveRedirectLanguage(headers: Headers): SupportedLanguage {
  const acceptLanguage = headers.get('Accept-Language')
  if (acceptLanguage) {
    const candidates = acceptLanguage
      .split(',')
      .map((entry) => {
        const [rawTag, ...params] = entry.trim().split(';')
        const tag = (rawTag ?? '').trim().toLowerCase()
        const qParam = params.find((p) => p.trim().toLowerCase().startsWith('q='))
        const parsedQ = qParam ? Number(qParam.trim().slice(2)) : 1
        return {
          tag,
          q: Number.isFinite(parsedQ) ? parsedQ : 0,
        }
      })
      .filter((item) => item.tag.length > 0 && item.q > 0)
      .sort((a, b) => b.q - a.q)

    for (const candidate of candidates) {
      if (candidate.tag === 'ar' || candidate.tag.startsWith('ar-')) {
        return 'ar'
      }
      if (candidate.tag === 'en' || candidate.tag.startsWith('en-')) {
        return 'en'
      }
    }
  }

  const country = headers.get('CF-IPCountry')?.trim().toUpperCase()
  if (country && country !== 'XX' && country !== 'T1') {
    return ARABIC_COUNTRY_CODES.has(country) ? 'ar' : 'en'
  }

  return 'ar'
}

type CachedApiResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'not_found' }
  | { status: 'error' }

async function fetchCachedApiJson<T>({
  apiBaseUrl,
  apiPath,
  schema,
  timeoutMs,
  ttlSeconds,
  ctx,
  fetchFn,
  cache,
}: {
  apiBaseUrl: string
  apiPath: string
  schema: z.ZodType<T>
  timeoutMs: number
  ttlSeconds: number
  ctx: ExecutionContext
  fetchFn: typeof fetch
  cache?: CacheLike
}): Promise<CachedApiResult<T>> {
  const cacheKey = new Request(`https://edge-cache.muftahy.internal${apiPath}`, {
    method: 'GET',
  })

  if (cache) {
    const cached = await cache.match(cacheKey)
    if (cached) {
      if (cached.status === 404) {
        return { status: 'not_found' }
      }
      if (cached.ok) {
        try {
          const cachedJson: unknown = await cached.json()
          const parsed = schema.safeParse(cachedJson)
          if (parsed.success) {
            return { status: 'ok', data: parsed.data }
          }
        } catch {
          // Ignore malformed cached payload and re-fetch upstream
        }
      }
    }
  }

  try {
    const response = await fetchFn(`${apiBaseUrl}${apiPath}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    })

    if (response.status === 404) {
      if (cache) {
        ctx.waitUntil(
          cache.put(
            cacheKey,
            new Response('null', {
              status: 404,
              headers: { 'Cache-Control': `public, max-age=${API_NOT_FOUND_CACHE_SECONDS}` },
            }),
          ),
        )
      }
      return { status: 'not_found' }
    }

    if (!response.ok) {
      return { status: 'error' }
    }

    const rawJson: unknown = await response.json()
    const parsed = schema.safeParse(rawJson)
    if (!parsed.success) {
      return { status: 'error' }
    }

    if (cache) {
      ctx.waitUntil(
        cache.put(
          cacheKey,
          new Response(JSON.stringify(parsed.data), {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': `public, max-age=${ttlSeconds}`,
            },
          }),
        ),
      )
    }

    return { status: 'ok', data: parsed.data }
  } catch {
    return { status: 'error' }
  }
}

async function handleSitemapRequest({
  env,
  siteUrl,
  ctx,
  fetchFn,
  cache,
}: {
  env: Env
  siteUrl: string
  ctx: ExecutionContext
  fetchFn: typeof fetch
  cache?: CacheLike
}): Promise<Response> {
  const sitemapCacheKey = new Request('https://edge-cache.muftahy.internal/sitemap.xml', {
    method: 'GET',
  })

  if (cache) {
    const cached = await cache.match(sitemapCacheKey)
    if (cached && cached.status === 200) {
      return new Response(cached.body, {
        status: 200,
        headers: cached.headers,
      })
    }
  }

  const apiBaseUrl = normalizeApiBaseUrl(env.API_BASE_URL)
  if (!apiBaseUrl) {
    return new Response('Sitemap upstream unavailable', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  }

  try {
    const signal = AbortSignal.timeout(EDGE_SITEMAP_TIMEOUT_MS)
    const [categoriesRes, productsRes] = await Promise.all([
      fetchFn(`${apiBaseUrl}/categories`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      }),
      fetchFn(`${apiBaseUrl}/products`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      }),
    ])

    if (!categoriesRes.ok || !productsRes.ok) {
      return new Response('Sitemap upstream error', {
        status: 503,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      })
    }

    const categoriesParsed = z.array(categoryResponseSchema).safeParse(await categoriesRes.json())
    const productsParsed = z.array(productResponseSchema).safeParse(await productsRes.json())

    if (!categoriesParsed.success || !productsParsed.success) {
      return new Response('Sitemap upstream validation failed', {
        status: 503,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      })
    }

    const entries: SitemapUrlEntry[] = STATIC_INDEXABLE_ROUTES.map((subPath) => ({ subPath }))

    for (const category of categoriesParsed.data) {
      if (category.is_active === false) continue
      entries.push({
        subPath: `/categories/${encodeURIComponent(category.slug)}`,
        lastmod: category.updated_at ? category.updated_at.slice(0, 10) : undefined,
      })
    }

    for (const product of productsParsed.data) {
      if (product.is_active === false) continue
      entries.push({
        subPath: `/products/${encodeURIComponent(product.slug)}`,
      })
    }

    const xml = serializeSitemapXml(siteUrl, entries)
    const headers = new Headers({
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': `public, max-age=${SITEMAP_CACHE_SECONDS}`,
    })

    const response = new Response(xml, { status: 200, headers })
    if (cache) {
      ctx.waitUntil(cache.put(sitemapCacheKey, response.clone()))
    }
    return response
  } catch {
    return new Response('Sitemap upstream timeout', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  }
}

async function fetchPublicSettingsBestEffort({
  apiBaseUrl,
  ctx,
  fetchFn,
  cache,
}: {
  apiBaseUrl: string | null
  ctx: ExecutionContext
  fetchFn: typeof fetch
  cache?: CacheLike
}): Promise<PublicSettingsResponse | null> {
  if (!apiBaseUrl) {
    return null
  }
  const result = await fetchCachedApiJson({
    apiBaseUrl,
    apiPath: '/settings/public',
    schema: publicSettingsResponseSchema,
    timeoutMs: EDGE_DOCUMENT_TIMEOUT_MS,
    ttlSeconds: API_SUCCESS_CACHE_SECONDS,
    ctx,
    fetchFn,
    cache,
  })
  return result.status === 'ok' ? result.data : null
}

function rewriteDocumentResponse({
  shellResponse,
  status,
  cacheControl,
  lang,
  renderedHeadTags,
  createHtmlRewriter,
}: {
  shellResponse: Response
  status: number
  cacheControl: string
  lang: SupportedLanguage
  renderedHeadTags: string
  createHtmlRewriter: () => HtmlRewriterLike
}): Response {
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  const transformed = createHtmlRewriter()
    .on('html', {
      element(el) {
        el.setAttribute('lang', lang)
        el.setAttribute('dir', dir)
      },
    })
    .on('[data-edge-meta]', {
      element(el) {
        el.remove()
      },
    })
    .on('head', {
      element(el) {
        el.append(renderedHeadTags, { html: true })
      },
    })
    .transform(shellResponse)

  const headers = new Headers(transformed.headers)
  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.set('Cache-Control', cacheControl)
  headers.delete('Content-Length')

  return new Response(transformed.body, {
    status,
    headers,
  })
}

/**
 * Creates the Cloudflare Worker fetch handler with optional dependencies for Node unit testing.
 */
export function createWorkerHandler(deps: WorkerDeps = {}) {
  const fetchFn = deps.fetchFn ?? fetch
  const getCache = deps.getCache ?? getDefaultCache
  const createHtmlRewriter = deps.createHtmlRewriter ?? getDefaultHtmlRewriter

  return async function handleRequest(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url)
    const siteUrl = resolveConfiguredSiteUrl(env, url)
    const cache = getCache()

    if (url.pathname === '/') {
      const targetLang = resolveRedirectLanguage(request.headers)
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${siteUrl}/${targetLang}`,
          'Cache-Control': 'no-store',
          Vary: 'Accept-Language, CF-IPCountry',
        },
      })
    }

    if (url.pathname === '/sitemap.xml') {
      return handleSitemapRequest({ env, siteUrl, ctx, fetchFn, cache })
    }

    const shellRequest = new Request(new URL('/index.html', url.origin).toString(), {
      method: 'GET',
      headers: {
        Accept: 'text/html',
      },
    })
    const shellResponse = await env.ASSETS.fetch(shellRequest)
    if (!shellResponse.ok) {
      return new Response('Storefront HTML shell missing', {
        status: 500,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      })
    }

    const routeMatch = matchStorefrontRoute(url.pathname, { isDev: false })
    if (!routeMatch || !routeMatch.matched) {
      const fallbackLang: SupportedLanguage = routeMatch?.lang ?? 'ar'
      const notFoundCopy = getStaticRouteSeoCopy('notFound', fallbackLang)
      const subPath = routeMatch?.canonicalSubPath ?? ''
      const spec = buildHeadMetaSpec({
        title: notFoundCopy.title,
        description: notFoundCopy.description,
        path: subPath,
        lang: fallbackLang,
        siteUrl,
        noIndex: true,
      })

      return rewriteDocumentResponse({
        shellResponse,
        status: 404,
        cacheControl: 'no-cache',
        lang: fallbackLang,
        renderedHeadTags: renderHeadTagsHtml(spec),
        createHtmlRewriter,
      })
    }

    const apiBaseUrl = normalizeApiBaseUrl(env.API_BASE_URL)
    const { lang, routeKey } = routeMatch

    if (routeKey === 'productDetail') {
      const slug = routeMatch.slug ?? ''
      if (!SLUG_REGEX.test(slug) && !UUID_REGEX.test(slug)) {
        const notFoundCopy = getStaticRouteSeoCopy('notFound', lang)
        const spec = buildHeadMetaSpec({
          title: notFoundCopy.title,
          description: notFoundCopy.description,
          path: routeMatch.canonicalSubPath,
          lang,
          siteUrl,
          noIndex: true,
        })
        return rewriteDocumentResponse({
          shellResponse,
          status: 404,
          cacheControl: 'no-cache',
          lang,
          renderedHeadTags: renderHeadTagsHtml(spec),
          createHtmlRewriter,
        })
      }

      const dict = getSeoDictionary(lang)
      if (!apiBaseUrl) {
        const spec = buildHeadMetaSpec({
          title: dict.routes.productDetail.fallbackTitle,
          description: dict.routes.productDetail.fallbackDescription,
          path: routeMatch.canonicalSubPath,
          lang,
          siteUrl,
        })
        return rewriteDocumentResponse({
          shellResponse,
          status: 200,
          cacheControl: 'no-store',
          lang,
          renderedHeadTags: renderHeadTagsHtml(spec),
          createHtmlRewriter,
        })
      }

      const apiPath = UUID_REGEX.test(slug)
        ? `/products/${encodeURIComponent(slug)}`
        : `/products/slug/${encodeURIComponent(slug)}`

      const result = await fetchCachedApiJson({
        apiBaseUrl,
        apiPath,
        schema: productResponseSchema,
        timeoutMs: EDGE_DOCUMENT_TIMEOUT_MS,
        ttlSeconds: API_SUCCESS_CACHE_SECONDS,
        ctx,
        fetchFn,
        cache,
      })

      if (result.status === 'not_found') {
        const notFoundCopy = getStaticRouteSeoCopy('notFound', lang)
        const spec = buildHeadMetaSpec({
          title: notFoundCopy.title,
          description: notFoundCopy.description,
          path: routeMatch.canonicalSubPath,
          lang,
          siteUrl,
          noIndex: true,
        })
        return rewriteDocumentResponse({
          shellResponse,
          status: 404,
          cacheControl: 'no-cache',
          lang,
          renderedHeadTags: renderHeadTagsHtml(spec),
          createHtmlRewriter,
        })
      }

      if (result.status === 'error') {
        const spec = buildHeadMetaSpec({
          title: dict.routes.productDetail.fallbackTitle,
          description: dict.routes.productDetail.fallbackDescription,
          path: routeMatch.canonicalSubPath,
          lang,
          siteUrl,
        })
        return rewriteDocumentResponse({
          shellResponse,
          status: 200,
          cacheControl: 'no-store',
          lang,
          renderedHeadTags: renderHeadTagsHtml(spec),
          createHtmlRewriter,
        })
      }

      const product = result.data
      const canonicalSubPath = `/products/${encodeURIComponent(product.slug)}`
      const productSeo = resolveProductSeo({
        product,
        lang,
        siteUrl,
        apiBaseUrl,
      })
      const spec = buildHeadMetaSpec({
        title: productSeo.title,
        description: productSeo.description,
        path: canonicalSubPath,
        lang,
        siteUrl,
        ogType: 'product',
        ogImage: productSeo.ogImage,
        apiBaseUrl,
      })
      const categoryName = product.category
        ? pickLocalizedEntityText(lang, {
            defaultText: product.category.name,
            enText: product.category.name_en,
            arText: product.category.name_ar,
          })
        : ''
      const breadcrumbs = buildBreadcrumbListJsonLd(
        [
          { name: dict.schema.homeBreadcrumb, path: `/${lang}` },
          { name: dict.schema.productsBreadcrumb, path: `/${lang}/products` },
          ...(product.category?.slug && categoryName
            ? [
                {
                  name: categoryName,
                  path: `/${lang}/categories/${encodeURIComponent(product.category.slug)}`,
                },
              ]
            : []),
          { name: productSeo.localizedName, path: `/${lang}${canonicalSubPath}` },
        ],
        siteUrl,
      )
      const productJsonLd = buildProductJsonLd({
        product,
        lang,
        siteUrl,
        apiBaseUrl,
      })

      const preloadImageUrl = productSeo.ogImage.endsWith(DEFAULT_OG_IMAGE_PATH)
        ? null
        : productSeo.ogImage

      return rewriteDocumentResponse({
        shellResponse,
        status: 200,
        cacheControl: 'no-cache',
        lang,
        renderedHeadTags: renderHeadTagsHtml(spec, [breadcrumbs, productJsonLd], {
          preloadImageUrl,
        }),
        createHtmlRewriter,
      })
    }

    if (routeKey === 'category') {
      const slug = routeMatch.slug ?? ''
      if (!SLUG_REGEX.test(slug)) {
        const notFoundCopy = getStaticRouteSeoCopy('notFound', lang)
        const spec = buildHeadMetaSpec({
          title: notFoundCopy.title,
          description: notFoundCopy.description,
          path: routeMatch.canonicalSubPath,
          lang,
          siteUrl,
          noIndex: true,
        })
        return rewriteDocumentResponse({
          shellResponse,
          status: 404,
          cacheControl: 'no-cache',
          lang,
          renderedHeadTags: renderHeadTagsHtml(spec),
          createHtmlRewriter,
        })
      }

      const dict = getSeoDictionary(lang)
      if (!apiBaseUrl) {
        const spec = buildHeadMetaSpec({
          title: dict.routes.category.fallbackTitle,
          description: dict.routes.category.fallbackDescription,
          path: routeMatch.canonicalSubPath,
          lang,
          siteUrl,
        })
        return rewriteDocumentResponse({
          shellResponse,
          status: 200,
          cacheControl: 'no-store',
          lang,
          renderedHeadTags: renderHeadTagsHtml(spec),
          createHtmlRewriter,
        })
      }

      const result = await fetchCachedApiJson({
        apiBaseUrl,
        apiPath: `/categories/slug/${encodeURIComponent(slug)}`,
        schema: categoryDetailResponseSchema,
        timeoutMs: EDGE_DOCUMENT_TIMEOUT_MS,
        ttlSeconds: API_SUCCESS_CACHE_SECONDS,
        ctx,
        fetchFn,
        cache,
      })

      if (result.status === 'not_found') {
        const notFoundCopy = getStaticRouteSeoCopy('notFound', lang)
        const spec = buildHeadMetaSpec({
          title: notFoundCopy.title,
          description: notFoundCopy.description,
          path: routeMatch.canonicalSubPath,
          lang,
          siteUrl,
          noIndex: true,
        })
        return rewriteDocumentResponse({
          shellResponse,
          status: 404,
          cacheControl: 'no-cache',
          lang,
          renderedHeadTags: renderHeadTagsHtml(spec),
          createHtmlRewriter,
        })
      }

      if (result.status === 'error') {
        const spec = buildHeadMetaSpec({
          title: dict.routes.category.fallbackTitle,
          description: dict.routes.category.fallbackDescription,
          path: routeMatch.canonicalSubPath,
          lang,
          siteUrl,
        })
        return rewriteDocumentResponse({
          shellResponse,
          status: 200,
          cacheControl: 'no-store',
          lang,
          renderedHeadTags: renderHeadTagsHtml(spec),
          createHtmlRewriter,
        })
      }

      const category = result.data
      const categorySeo = resolveCategorySeo({ category, lang })
      const canonicalSubPath = `/categories/${encodeURIComponent(category.slug)}`
      const spec = buildHeadMetaSpec({
        title: categorySeo.title,
        description: categorySeo.description,
        path: canonicalSubPath,
        lang,
        siteUrl,
      })
      const breadcrumbs = buildBreadcrumbListJsonLd(
        [
          { name: dict.schema.homeBreadcrumb, path: `/${lang}` },
          { name: dict.schema.productsBreadcrumb, path: `/${lang}/products` },
          { name: categorySeo.localizedName, path: `/${lang}${canonicalSubPath}` },
        ],
        siteUrl,
      )
      const collectionJsonLd = buildCollectionPageJsonLd({
        siteUrl,
        lang,
        path: canonicalSubPath,
        name: categorySeo.title,
        description: categorySeo.description,
        items: category.products.slice(0, 12).map((item) => ({
          name: pickLocalizedEntityText(lang, {
            defaultText: item.name,
            enText: item.name_en,
            arText: item.name_ar,
          }),
          path: `/${lang}/products/${encodeURIComponent(item.slug)}`,
        })),
      })

      return rewriteDocumentResponse({
        shellResponse,
        status: 200,
        cacheControl: 'no-cache',
        lang,
        renderedHeadTags: renderHeadTagsHtml(spec, [breadcrumbs, collectionJsonLd]),
        createHtmlRewriter,
      })
    }

    const staticCopy = getStaticRouteSeoCopy(routeKey, lang)
    const spec = buildHeadMetaSpec({
      title: staticCopy.title,
      description: staticCopy.description,
      path: routeMatch.canonicalSubPath,
      lang,
      siteUrl,
      noIndex: routeMatch.noIndex,
    })

    const jsonLdPayloads: Array<Record<string, unknown>> = []
    if (routeKey === 'home') {
      const settings = await fetchPublicSettingsBestEffort({
        apiBaseUrl,
        ctx,
        fetchFn,
        cache,
      })
      jsonLdPayloads.push(
        buildOrganizationJsonLd({ siteUrl, lang, settings }),
        buildWebSiteJsonLd({ siteUrl, lang }),
      )
    } else if (routeKey === 'contact') {
      const settings = await fetchPublicSettingsBestEffort({
        apiBaseUrl,
        ctx,
        fetchFn,
        cache,
      })
      jsonLdPayloads.push(
        buildContactPageJsonLd({
          siteUrl,
          lang,
          name: staticCopy.title,
          description: staticCopy.description,
          settings,
        }),
      )
    } else if (routeKey === 'products') {
      jsonLdPayloads.push(
        buildCollectionPageJsonLd({
          siteUrl,
          lang,
          path: '/products',
          name: staticCopy.title,
          description: staticCopy.description,
        }),
      )
    } else if (routeKey === 'about') {
      jsonLdPayloads.push(buildOrganizationJsonLd({ siteUrl, lang }))
    }

    return rewriteDocumentResponse({
      shellResponse,
      status: 200,
      cacheControl: 'no-cache',
      lang,
      renderedHeadTags: renderHeadTagsHtml(spec, jsonLdPayloads),
      createHtmlRewriter,
    })
  }
}

export default {
  fetch: createWorkerHandler(),
} satisfies ExportedHandler<Env>
