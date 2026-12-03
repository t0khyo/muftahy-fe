import { cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { PublicSettingsResponse } from '@workspace/domain/schemas/settings'
import { JsonLd } from './json-ld'
import { PageMeta } from './page-meta'
import {
  buildBreadcrumbListJsonLd,
  buildContactPageJsonLd,
  buildOrganizationJsonLd,
} from '../../seo/structured-data'

describe('SEO PageMeta & JSON-LD components', () => {
  afterEach(() => {
    cleanup()
    document.head.innerHTML = ''
    document.title = ''
  })

  it('renders localized title, description, canonical, hreflang, and Open Graph tags in English', async () => {
    render(
      <PageMeta
        title="Terms of Service | Muftahy"
        description="Read Muftahy terms for digital keys and software licenses."
        path="/terms"
        lang="en"
        ogImage="/og-default.jpg"
      />,
    )

    await waitFor(() => {
      expect(document.title).toBe('Terms of Service | Muftahy')
    })

    const origin = window.location.origin
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      'Read Muftahy terms for digital keys and software licenses.',
    )
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${origin}/en/terms`,
    )
    expect(document.querySelector('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute(
      'href',
      `${origin}/ar/terms`,
    )
    expect(document.querySelector('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      'href',
      `${origin}/en/terms`,
    )
    expect(document.querySelector('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      'href',
      `${origin}/ar/terms`,
    )
    expect(document.querySelector('meta[property="og:locale"]')).toHaveAttribute(
      'content',
      'en_US',
    )
    expect(document.querySelector('meta[property="og:image"]')).toHaveAttribute(
      'content',
      `${origin}/og-default.jpg`,
    )
    expect(document.querySelector('meta[name="robots"]')).toBeNull()
  })

  it('renders Arabic og:locale and noindex robots tag when requested', async () => {
    render(
      <PageMeta
        title="سياسة الخصوصية | مفتاحي"
        description="اطلع على سياسة الخصوصية في مفتاحي."
        path="privacy/"
        lang="ar"
        noIndex
      />,
    )

    await waitFor(() => {
      expect(document.title).toBe('سياسة الخصوصية | مفتاحي')
    })

    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    )
    expect(document.querySelector('meta[property="og:locale"]')).toHaveAttribute(
      'content',
      'ar_EG',
    )
    expect(document.querySelector('meta[property="og:site_name"]')).toHaveAttribute(
      'content',
      'مفتاحي',
    )
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${window.location.origin}/ar/privacy`,
    )
  })

  it('builds and safely serializes BreadcrumbList, Organization, and ContactPage JSON-LD', () => {
    const mockSettings: PublicSettingsResponse = {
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

    const breadcrumb = buildBreadcrumbListJsonLd(
      [
        { name: 'Home', path: '/en' },
        { name: 'Contact & Support', path: '/en/contact' },
      ],
      'https://muftahy.com',
    )
    const contactLd = buildContactPageJsonLd({
      siteUrl: 'https://muftahy.com',
      lang: 'en',
      name: 'Contact & Support',
      description: 'Reach Muftahy customer support.',
      settings: mockSettings,
    })
    const orgLd = buildOrganizationJsonLd({
      siteUrl: 'https://muftahy.com',
      lang: 'ar',
      settings: null,
    })

    const { container } = render(
      <>
        <JsonLd data={breadcrumb} />
        <JsonLd data={contactLd} />
        <JsonLd data={orgLd} />
      </>,
    )

    const scripts = container.querySelectorAll('script[type="application/ld+json"]')
    expect(scripts).toHaveLength(3)

    const parsedBreadcrumb = JSON.parse(scripts[0]!.textContent ?? '{}')
    expect(parsedBreadcrumb['@type']).toBe('BreadcrumbList')
    expect(parsedBreadcrumb.itemListElement).toHaveLength(2)

    const parsedContact = JSON.parse(scripts[1]!.textContent ?? '{}')
    expect(parsedContact['@type']).toBe('ContactPage')
    expect(parsedContact.mainEntity.sameAs).toEqual([
      'https://instagram.com/muftahy',
      'https://x.com/muftahy',
    ])
    expect(parsedContact.mainEntity.contactPoint.email).toBe('support@muftahy.com')
    expect(parsedContact.mainEntity.contactPoint.url).toBe('https://wa.me/201158172869')

    const parsedOrg = JSON.parse(scripts[2]!.textContent ?? '{}')
    expect(parsedOrg.name).toBe('مفتاحي')
    expect(parsedOrg.sameAs).toBeUndefined()
    expect(parsedOrg.contactPoint).toBeUndefined()
  })

  it('clears edge-injected data-edge-meta tags on commit and defaults og:image to /og-default.jpg', async () => {
    const staleMeta = document.createElement('meta')
    staleMeta.setAttribute('name', 'description')
    staleMeta.setAttribute('content', 'Stale edge description')
    staleMeta.setAttribute('data-edge-meta', 'meta')
    document.head.appendChild(staleMeta)

    const staleLd = document.createElement('script')
    staleLd.setAttribute('type', 'application/ld+json')
    staleLd.setAttribute('data-edge-meta', 'jsonld')
    staleLd.textContent = '{"@type":"Organization"}'
    document.head.appendChild(staleLd)

    render(
      <>
        <PageMeta
          title="About Muftahy"
          description="About digital keys in Egypt."
          path="/about"
          lang="en"
        />
        <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Organization', name: 'Muftahy' }} />
      </>,
    )

    await waitFor(() => {
      expect(document.head.querySelector('[data-edge-meta="meta"]')).toBeNull()
      expect(document.head.querySelector('[data-edge-meta="jsonld"]')).toBeNull()
    })

    expect(document.querySelector('meta[property="og:image"]')).toHaveAttribute(
      'content',
      `${window.location.origin}/og-default.jpg`,
    )
    expect(document.querySelector('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    )
  })
})
