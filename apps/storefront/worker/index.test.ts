// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  createWorkerHandler,
  type CacheLike,
  type Env,
  type HtmlRewriterElementLike,
  type HtmlRewriterHandlerLike,
  type HtmlRewriterLike,
} from './index'

const BASE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title data-edge-meta="meta">Muftahy</title>
    <meta data-edge-meta="meta" name="description" content="Fallback" />
  </head>
  <body><div id="root"></div></body>
</html>`

function createMemoryCache(): CacheLike {
  const store = new Map<string, Response>()
  return {
    async match(request) {
      const key = typeof request === 'string' ? request : request instanceof URL ? request.toString() : request.url
      const hit = store.get(key)
      return hit ? hit.clone() : undefined
    },
    async put(request, response) {
      const key = typeof request === 'string' ? request : request instanceof URL ? request.toString() : request.url
      store.set(key, response.clone())
    },
  }
}

function createFakeHtmlRewriter(): HtmlRewriterLike {
  const handlers: Array<{ selector: string; handler: HtmlRewriterHandlerLike }> = []

  const rewriter: HtmlRewriterLike = {
    on(selector, handler) {
      handlers.push({ selector, handler })
      return rewriter
    },
    transform(response) {
      const bodyPromise = response.text().then((html) => {
        let out = html
        for (const { selector, handler } of handlers) {
          if (selector === 'html') {
            const attrs: Record<string, string> = {}
            const el: HtmlRewriterElementLike = {
              setAttribute(name, value) {
                attrs[name] = value
              },
              remove() {},
              append() {},
            }
            handler.element(el)
            out = out.replace(/<html[^>]*>/i, `<html lang="${attrs.lang ?? 'en'}" dir="${attrs.dir ?? 'ltr'}">`)
          } else if (selector === '[data-edge-meta]') {
            const el: HtmlRewriterElementLike = {
              setAttribute() {},
              remove() {
                out = out.replace(/<title[^>]*data-edge-meta="meta"[^>]*>.*?<\/title>/gi, '')
                out = out.replace(/<meta[^>]*data-edge-meta="meta"[^>]*\/?>/gi, '')
              },
              append() {},
            }
            handler.element(el)
          } else if (selector === 'head') {
            let appended = ''
            const el: HtmlRewriterElementLike = {
              setAttribute() {},
              remove() {},
              append(content) {
                appended += content
              },
            }
            handler.element(el)
            out = out.replace('</head>', `${appended}\n</head>`)
          }
        }
        return out
      })

      return new Response(
        new ReadableStream({
          async start(controller) {
            const html = await bodyPromise
            controller.enqueue(new TextEncoder().encode(html))
            controller.close()
          },
        }),
        { status: response.status, headers: response.headers },
      )
    },
  }

  return rewriter
}

function createMockEnv(overrides: Partial<Env> = {}): Env {
  return {
    SITE_URL: 'https://muftahy.com',
    API_BASE_URL: 'https://api.muftahy.com/api/v1',
    ASSETS: {
      async fetch() {
        return new Response(BASE_HTML, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        })
      },
    } as unknown as Fetcher,
    ...overrides,
  }
}

function createCtx(): { ctx: ExecutionContext; flush: () => Promise<void> } {
  const pending: Promise<unknown>[] = []
  const ctx = {
    waitUntil(promise: Promise<unknown>) {
      pending.push(promise)
    },
    passThroughOnException() {},
  } as unknown as ExecutionContext
  return {
    ctx,
    async flush() {
      await Promise.all(pending)
    },
  }
}

const VALID_PRODUCT = {
  id: '00000000-0000-4000-8000-000000000002',
  name: 'Windows 11 Pro',
  name_en: 'Windows 11 Pro',
  name_ar: 'ويندوز 11 برو',
  category: {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Operating Systems',
    name_en: 'Operating Systems',
    name_ar: 'أنظمة التشغيل',
    code: 'OS',
    slug: 'operating-systems',
    display_order: 1,
    is_active: true,
    product_count: 1,
  },
  sku: 'MS-WIN-11-PRO',
  slug: 'windows-11-pro',
  variant: 'retail',
  base_price: '950.00',
  sale_price: null,
  effective_price: '950.00',
  discount_percentage: null,
  stock_status: 'in_stock',
  available_count: 10,
  preorder_enabled: false,
  description: '<p>Official key</p>',
  description_en: '<p>Official key</p>',
  description_ar: '<p>مفتاح رسمي</p>',
  is_active: true,
  primary_image_url: 'products/win11.jpg',
  images: [],
}

describe('Cloudflare Worker edge handler', () => {
  it('redirects / using Accept-Language and CF-IPCountry with Vary and no-store', async () => {
    const handler = createWorkerHandler({
      getCache: createMemoryCache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })
    const env = createMockEnv()
    const { ctx } = createCtx()

    const enRes = await handler(
      new Request('https://muftahy.com/', {
        headers: { 'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8' },
      }),
      env,
      ctx,
    )
    expect(enRes.status).toBe(302)
    expect(enRes.headers.get('Location')).toBe('https://muftahy.com/en')
    expect(enRes.headers.get('Cache-Control')).toBe('no-store')
    expect(enRes.headers.get('Vary')).toBe('Accept-Language, CF-IPCountry')

    const egRes = await handler(
      new Request('https://muftahy.com/', {
        headers: { 'CF-IPCountry': 'EG' },
      }),
      env,
      ctx,
    )
    expect(egRes.headers.get('Location')).toBe('https://muftahy.com/ar')

    const usRes = await handler(
      new Request('https://muftahy.com/', {
        headers: { 'CF-IPCountry': 'US' },
      }),
      env,
      ctx,
    )
    expect(usRes.headers.get('Location')).toBe('https://muftahy.com/en')
  })

  it('returns 404 with noindex meta for unknown top-level prefixes and /design', async () => {
    const handler = createWorkerHandler({
      getCache: createMemoryCache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })
    const env = createMockEnv()
    const { ctx } = createCtx()

    const unknownRes = await handler(new Request('https://muftahy.com/unknown/page'), env, ctx)
    expect(unknownRes.status).toBe(404)
    expect(unknownRes.headers.get('Cache-Control')).toBe('no-cache')
    const unknownHtml = await unknownRes.text()
    expect(unknownHtml).toContain('content="noindex, nofollow"')

    const designRes = await handler(new Request('https://muftahy.com/en/design'), env, ctx)
    expect(designRes.status).toBe(404)
    expect(await designRes.text()).toContain('content="noindex, nofollow"')
  })

  it('injects localized HTML attrs, meta tags, and Product JSON-LD on product routes and caches API response', async () => {
    const cache = createMemoryCache()
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify(VALID_PRODUCT), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const handler = createWorkerHandler({
      fetchFn: fetchMock as unknown as typeof fetch,
      getCache: () => cache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })
    const env = createMockEnv()
    const { ctx, flush } = createCtx()

    const res1 = await handler(new Request('https://muftahy.com/ar/products/windows-11-pro'), env, ctx)
    await flush()
    expect(res1.status).toBe(200)
    expect(res1.headers.get('Cache-Control')).toBe('no-cache')
    const html1 = await res1.text()
    expect(html1).toContain('<html lang="ar" dir="rtl">')
    expect(html1).toContain('ويندوز 11 برو | مفتاحي')
    expect(html1).toContain('https://api.muftahy.com/storage/products/win11.jpg')
    expect(html1).toContain(
      '<link data-edge-meta="meta" rel="preload" as="image" fetchpriority="high" href="https://api.muftahy.com/storage/products/win11.jpg" />',
    )
    expect(html1).toContain('application/ld+json')
    expect(html1).toContain('"priceCurrency":"EGP"')
    expect(fetchMock).toHaveBeenCalledTimes(1)

    const res2 = await handler(new Request('https://muftahy.com/en/products/windows-11-pro'), env, ctx)
    expect(res2.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    const noImageProduct = {
      ...VALID_PRODUCT,
      slug: 'no-image-product',
      primary_image_url: null,
      images: [],
    }
    const fetchNoImg = vi.fn(async () =>
      new Response(JSON.stringify(noImageProduct), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const fallbackHandler = createWorkerHandler({
      fetchFn: fetchNoImg as unknown as typeof fetch,
      getCache: createMemoryCache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })
    const resFallback = await fallbackHandler(
      new Request('https://muftahy.com/en/products/no-image-product'),
      env,
      ctx,
    )
    const htmlFallback = await resFallback.text()
    expect(htmlFallback).not.toContain('rel="preload"')
  })

  it('returns 404 on invalid slugs and degrades to 200 no-store retaining lang=ar dir=rtl on upstream timeout', async () => {
    const fetchMock = vi.fn(async () => {
      throw new DOMException('Timed out', 'TimeoutError')
    })

    const handler = createWorkerHandler({
      fetchFn: fetchMock as unknown as typeof fetch,
      getCache: createMemoryCache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })
    const env = createMockEnv()
    const { ctx } = createCtx()

    const invalidRes = await handler(
      new Request('https://muftahy.com/en/products/INVALID_SLUG!'),
      env,
      ctx,
    )
    expect(invalidRes.status).toBe(404)
    expect(fetchMock).not.toHaveBeenCalled()

    const timeoutRes = await handler(
      new Request('https://muftahy.com/ar/products/windows-11-pro'),
      env,
      ctx,
    )
    expect(timeoutRes.status).toBe(200)
    expect(timeoutRes.headers.get('Cache-Control')).toBe('no-store')
    const timeoutHtml = await timeoutRes.text()
    expect(timeoutHtml).toContain('<html lang="ar" dir="rtl">')
    expect(timeoutHtml).not.toContain('noindex, nofollow')
  })

  it('serves cached /sitemap.xml on 200 and returns 503 no-store without caching on upstream error', async () => {
    const cache = createMemoryCache()
    let failUpstream = true
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const target = typeof input === 'string' ? input : input.toString()
      if (failUpstream) {
        return new Response('down', { status: 502 })
      }
      if (target.endsWith('/categories')) {
        return new Response(JSON.stringify([VALID_PRODUCT.category]), { status: 200 })
      }
      return new Response(JSON.stringify([VALID_PRODUCT]), { status: 200 })
    })

    const handler = createWorkerHandler({
      fetchFn: fetchMock as unknown as typeof fetch,
      getCache: () => cache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })
    const env = createMockEnv()
    const { ctx, flush } = createCtx()

    const errRes = await handler(new Request('https://muftahy.com/sitemap.xml'), env, ctx)
    await flush()
    expect(errRes.status).toBe(503)
    expect(errRes.headers.get('Cache-Control')).toBe('no-store')

    failUpstream = false
    const okRes = await handler(new Request('https://muftahy.com/sitemap.xml'), env, ctx)
    await flush()
    expect(okRes.status).toBe(200)
    expect(okRes.headers.get('Cache-Control')).toBe('public, max-age=3600')
    const xml = await okRes.text()
    expect(xml).toContain('https://muftahy.com/ar/products/windows-11-pro')
    expect(xml).toContain('https://muftahy.com/en/categories/operating-systems')

    const callsAfterFirstOk = fetchMock.mock.calls.length
    const cachedRes = await handler(new Request('https://muftahy.com/sitemap.xml'), env, ctx)
    expect(cachedRes.status).toBe(200)
    expect(fetchMock.mock.calls.length).toBe(callsAfterFirstOk)
  })

  it('returns 404 with noindex meta when upstream product returns 404 or is inactive', async () => {
    const fetchNotFound = vi.fn(async () => new Response(JSON.stringify({ detail: 'Not found' }), { status: 404 }))
    const notFoundHandler = createWorkerHandler({
      fetchFn: fetchNotFound as unknown as typeof fetch,
      getCache: createMemoryCache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })
    const env = createMockEnv()
    const { ctx, flush } = createCtx()

    const missingRes = await notFoundHandler(
      new Request('https://muftahy.com/en/products/windows-11-pro-retail-key'),
      env,
      ctx,
    )
    await flush()
    expect(missingRes.status).toBe(404)
    expect(missingRes.headers.get('Cache-Control')).toBe('no-cache')
    const missingHtml = await missingRes.text()
    expect(missingHtml).toContain('content="noindex, nofollow"')
    expect(missingHtml).toContain('Page Not Found | Muftahy')

    const fetchInactive = vi.fn(async () =>
      new Response(JSON.stringify({ ...VALID_PRODUCT, is_active: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const inactiveHandler = createWorkerHandler({
      fetchFn: fetchInactive as unknown as typeof fetch,
      getCache: createMemoryCache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })

    const inactiveRes = await inactiveHandler(
      new Request('https://muftahy.com/en/products/windows-11-pro'),
      env,
      ctx,
    )
    await flush()
    expect(inactiveRes.status).toBe(404)
    expect(inactiveRes.headers.get('Cache-Control')).toBe('no-cache')
    const inactiveHtml = await inactiveRes.text()
    expect(inactiveHtml).toContain('content="noindex, nofollow"')
    expect(inactiveHtml).not.toContain('application/ld+json')
  })

  it('returns 404 with noindex meta when upstream category is inactive', async () => {
    const inactiveCategory = {
      ...VALID_PRODUCT.category,
      is_active: false,
      products: [],
    }
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify(inactiveCategory), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const handler = createWorkerHandler({
      fetchFn: fetchMock as unknown as typeof fetch,
      getCache: createMemoryCache,
      createHtmlRewriter: createFakeHtmlRewriter,
    })
    const env = createMockEnv()
    const { ctx, flush } = createCtx()

    const res = await handler(new Request('https://muftahy.com/en/categories/operating-systems'), env, ctx)
    await flush()
    expect(res.status).toBe(404)
    expect(res.headers.get('Cache-Control')).toBe('no-cache')
    const html = await res.text()
    expect(html).toContain('content="noindex, nofollow"')
    expect(html).toContain('Page Not Found | Muftahy')
  })
})
