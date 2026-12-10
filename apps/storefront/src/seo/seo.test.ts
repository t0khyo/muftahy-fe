import { describe, expect, it } from 'vitest'
import type { CategoryResponse, ProductResponse } from '@workspace/domain/schemas/product'
import type { PublicSettingsResponse } from '@workspace/domain/schemas/settings'
import {
  buildHeadMetaSpec,
  buildSeoDescription,
  DEFAULT_OG_IMAGE_PATH,
  resolveCategorySeo,
  resolveOgImageUrl,
  resolveProductSeo,
} from './meta'
import { matchStorefrontRoute } from './routes'
import { renderHeadTagsHtml, serializeJsonLd, serializeSitemapXml } from './serialize'
import {
  buildBreadcrumbListJsonLd,
  buildCollectionPageJsonLd,
  buildContactPageJsonLd,
  buildFaqPageJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
  buildWebSiteJsonLd,
  mapStockStatusToSchemaAvailability,
} from './structured-data'

const BASE_CATEGORY: CategoryResponse = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Operating Systems',
  name_en: 'Operating Systems',
  name_ar: 'أنظمة التشغيل',
  code: 'OS',
  slug: 'operating-systems',
  description: '<p>Genuine <strong>Windows</strong> retail licenses for Egypt.</p>',
  description_en: '<p>Genuine <strong>Windows</strong> retail licenses for Egypt.</p>',
  description_ar: '<p>تراخيص <strong>ويندوز</strong> الأصلية في مصر بالجنيه.</p>',
  display_order: 1,
  is_active: true,
  product_count: 4,
}

const BASE_PRODUCT: ProductResponse = {
  id: '00000000-0000-4000-8000-000000000002',
  name: 'Windows 11 Pro Retail Key',
  name_en: 'Windows 11 Pro Retail Key',
  name_ar: 'مفتاح ويندوز 11 برو الأصلي',
  category: BASE_CATEGORY,
  sku: 'WIN-11-PRO',
  slug: 'windows-11-pro-retail',
  variant: 'retail',
  base_price: '950.00',
  sale_price: '699.00',
  effective_price: '699.00',
  discount_percentage: 26,
  stock_status: 'in_stock',
  available_count: 15,
  preorder_enabled: false,
  description:
    '<p>Official Microsoft Windows 11 Pro license key with instant delivery inside Muftahy, clear activation steps, and bilingual support in Egypt across every edition.</p>',
  description_en:
    '<p>Official Microsoft Windows 11 Pro license key with instant delivery inside Muftahy, clear activation steps, and bilingual support in Egypt across every edition.</p>',
  description_ar: '<p>مفتاح تفعيل أصلي لويندوز 11 برو مع تسليم رقمي سريع ودعم تفعيل في مصر.</p>',
  is_active: true,
  is_featured: true,
  thumbnail_url: 'products/win11-thumb.jpg',
  primary_image_url: 'products/win11-main.jpg',
  images: [],
}

describe('SEO route matcher', () => {
  it('identifies indexable, dynamic, noindex, and 404 routes cleanly', () => {
    expect(matchStorefrontRoute('/ar')).toEqual({
      matched: true,
      routeKey: 'home',
      lang: 'ar',
      subPath: '',
      canonicalSubPath: '',
      noIndex: false,
    })

    expect(matchStorefrontRoute('/en/products/windows-11-pro-retail/')).toEqual({
      matched: true,
      routeKey: 'productDetail',
      lang: 'en',
      subPath: '/products/windows-11-pro-retail',
      canonicalSubPath: '/products/windows-11-pro-retail',
      noIndex: false,
      slug: 'windows-11-pro-retail',
    })

    expect(matchStorefrontRoute('/ar/categories/operating-systems')).toEqual({
      matched: true,
      routeKey: 'category',
      lang: 'ar',
      subPath: '/categories/operating-systems',
      canonicalSubPath: '/categories/operating-systems',
      noIndex: false,
      slug: 'operating-systems',
    })

    expect(matchStorefrontRoute('/en/account/orders/123')).toMatchObject({
      matched: true,
      routeKey: 'account',
      noIndex: true,
    })

    expect(matchStorefrontRoute('/en/unknown-route')).toMatchObject({
      matched: false,
      routeKey: 'notFound',
      noIndex: true,
    })

    expect(matchStorefrontRoute('/')).toBeNull()

    expect(matchStorefrontRoute('/en/design')).toMatchObject({
      matched: false,
      routeKey: 'notFound',
      noIndex: true,
    })

    expect(matchStorefrontRoute('/en/design', { isDev: true })).toMatchObject({
      matched: true,
      routeKey: 'design',
      noIndex: true,
    })
  })
})

describe('SEO meta & rich text truncation', () => {
  it('strips rich text HTML tags and truncates on word boundaries within 160 chars', () => {
    const raw = `<p>${Array.from({ length: 30 }, () => 'activation').join(' ')}</p>`
    const desc = buildSeoDescription(raw, 'Fallback')
    expect(desc).not.toContain('<')
    expect(desc.length).toBeLessThanOrEqual(160)
    expect(desc.endsWith('...')).toBe(true)
  })

  it('resolves storage image paths and falls back to /og-default.jpg', () => {
    expect(
      resolveOgImageUrl('products/win11.jpg', 'https://muftahy.com', 'https://api.muftahy.com/api/v1'),
    ).toBe('https://api.muftahy.com/storage/products/win11.jpg')

    expect(resolveOgImageUrl('/images/products/legacy.jpg', 'https://muftahy.com')).toBe(
      `https://muftahy.com${DEFAULT_OG_IMAGE_PATH}`,
    )

    expect(resolveOgImageUrl(null, 'https://muftahy.com/')).toBe(
      `https://muftahy.com${DEFAULT_OG_IMAGE_PATH}`,
    )
  })

  it('builds localized head meta spec with /ar x-default and resolved image', () => {
    const meta = buildHeadMetaSpec({
      title: 'Terms of Service | Muftahy',
      description: 'Read Muftahy terms.',
      path: '/terms',
      lang: 'en',
      siteUrl: 'https://muftahy.com',
    })

    expect(meta.canonicalUrl).toBe('https://muftahy.com/en/terms')
    expect(meta.alternates).toEqual({
      ar: 'https://muftahy.com/ar/terms',
      en: 'https://muftahy.com/en/terms',
      xDefault: 'https://muftahy.com/ar/terms',
    })
    expect(meta.ogLocale).toBe('en_US')
    expect(meta.ogImage).toBe('https://muftahy.com/og-default.jpg')
    expect(meta.robots).toBeNull()
  })

  it('resolves localized product & category SEO metadata', () => {
    const productSeo = resolveProductSeo({
      product: BASE_PRODUCT,
      lang: 'ar',
      siteUrl: 'https://muftahy.com',
      apiBaseUrl: 'https://api.muftahy.com/api/v1',
    })
    expect(productSeo.title).toBe('مفتاح ويندوز 11 برو الأصلي | مفتاحي')
    expect(productSeo.ogImage).toBe('https://api.muftahy.com/storage/products/win11-main.jpg')
    expect(productSeo.description).not.toContain('<p>')

    const categorySeo = resolveCategorySeo({ category: BASE_CATEGORY, lang: 'en' })
    expect(categorySeo.title).toBe('Operating Systems | Muftahy')
    expect(categorySeo.description).toBe('Genuine Windows retail licenses for Egypt.')
  })
})

describe('Structured data & safe serialization', () => {
  it('maps stock statuses to Schema.org ItemAvailability values', () => {
    expect(mapStockStatusToSchemaAvailability('in_stock')).toBe('https://schema.org/InStock')
    expect(mapStockStatusToSchemaAvailability('preorder')).toBe('https://schema.org/PreOrder')
    expect(mapStockStatusToSchemaAvailability('out_of_stock')).toBe('https://schema.org/OutOfStock')
  })

  it('builds Product JSON-LD in EGP and Organization/WebSite/FAQ/Collection schemas', () => {
    const productSchema = buildProductJsonLd({
      product: { ...BASE_PRODUCT, stock_status: 'preorder' },
      lang: 'en',
      siteUrl: 'https://muftahy.com',
      apiBaseUrl: 'https://api.muftahy.com/api/v1',
    })
    expect(productSchema['@type']).toBe('Product')
    expect(productSchema.sku).toBe('WIN-11-PRO')
    expect(productSchema.offers).toMatchObject({
      priceCurrency: 'EGP',
      price: '699.00',
      availability: 'https://schema.org/PreOrder',
    })

    const settings: PublicSettingsResponse = {
      whatsapp_number: '201158172869',
      support_email: 'support@muftahy.com',
      social_handle: '@muftahy',
      social_links: {
        instagram: 'https://instagram.com/muftahy',
        facebook: null,
        x: 'https://x.com/muftahy',
        tiktok: null,
        youtube: null,
        discord: null,
      },
      google_client_id: null,
      updated_at: '2026-12-01T00:00:00Z',
    }

    const org = buildOrganizationJsonLd({ siteUrl: 'https://muftahy.com', lang: 'en', settings })
    expect(org.name).toBe('Muftahy')
    expect(org.sameAs).toEqual(['https://instagram.com/muftahy', 'https://x.com/muftahy'])

    const website = buildWebSiteJsonLd({ siteUrl: 'https://muftahy.com', lang: 'ar' })
    expect(website['@type']).toBe('WebSite')

    const faq = buildFaqPageJsonLd([
      { question: 'How quickly are keys delivered?', answer: 'Within minutes after review.' },
      { question: '', answer: 'Ignored' },
    ])
    expect(faq).not.toBeNull()
    expect(faq?.mainEntity).toHaveLength(1)

    const collection = buildCollectionPageJsonLd({
      siteUrl: 'https://muftahy.com',
      lang: 'en',
      path: '/products',
      name: 'Products',
      description: 'Digital keys catalog',
      items: [{ name: 'Windows 11 Pro', path: '/en/products/windows-11-pro-retail' }],
    })
    expect(collection['@type']).toBe('CollectionPage')

    const breadcrumb = buildBreadcrumbListJsonLd(
      [{ name: 'Home', path: '/en' }],
      'https://muftahy.com',
    )
    expect(breadcrumb['@type']).toBe('BreadcrumbList')

    const contact = buildContactPageJsonLd({
      siteUrl: 'https://muftahy.com',
      lang: 'en',
      name: 'Contact',
      description: 'Reach us',
      settings,
    })
    expect(contact['@type']).toBe('ContactPage')
  })

  it('escapes HTML and <script> breakout attempts in JSON-LD and meta serialization', () => {
    const serialized = serializeJsonLd({ name: '</script><script>alert(1)</script>' })
    expect(serialized).not.toContain('</script>')
    expect(serialized).toContain('\\u003c/script>')

    const meta = buildHeadMetaSpec({
      title: 'Key "Test" <1>',
      description: 'Desc & "more"',
      path: '/products',
      lang: 'en',
      siteUrl: 'https://muftahy.com',
      noIndex: true,
    })

    const html = renderHeadTagsHtml(meta, [{ name: '</script>' }], {
      preloadImageUrl: 'https://api.muftahy.com/storage/products/win11.webp',
    })
    expect(html).toContain('data-edge-meta="meta"')
    expect(html).toContain('data-edge-meta="jsonld"')
    expect(html).toContain('&quot;Test&quot; &lt;1&gt;')
    expect(html).toContain('content="noindex, nofollow"')
    expect(html).toContain(
      '<link data-edge-meta="meta" rel="preload" as="image" fetchpriority="high" href="https://api.muftahy.com/storage/products/win11.webp" />',
    )

    const withoutPreload = renderHeadTagsHtml(meta)
    expect(withoutPreload).not.toContain('rel="preload"')
  })

  it('serializes bilingual sitemap.xml with ar, en, and ar x-default alternates', () => {
    const xml = serializeSitemapXml('https://muftahy.com/', [
      { subPath: '' },
      { subPath: '/products/windows&pro', lastmod: '2026-12-01' },
      { subPath: '' },
    ])

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain('<loc>https://muftahy.com/ar</loc>')
    expect(xml).toContain('<loc>https://muftahy.com/en</loc>')
    expect(xml).toContain('<loc>https://muftahy.com/ar/products/windows&amp;pro</loc>')
    expect(xml).toContain('<lastmod>2026-12-01</lastmod>')
    expect(xml).toContain('hreflang="x-default" href="https://muftahy.com/ar"')
  })
})
