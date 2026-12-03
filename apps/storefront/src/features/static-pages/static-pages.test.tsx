import * as React from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { I18nextProvider } from 'react-i18next'
import type { UseQueryResult } from '@tanstack/react-query'
import { i18n } from '@workspace/i18n/config'
import type { PublicSettingsResponse } from '@workspace/domain/schemas/settings'
import { AuthContext, type AuthContextValue } from '../auth/context/auth-context'
import * as usePublicSettingsModule from '../settings/hooks/use-public-settings'
import { AboutRoute } from '../../routes/about-route'
import { ContactRoute } from '../../routes/contact-route'
import { DeliveryPolicyRoute } from '../../routes/delivery-policy-route'
import { PrivacyRoute } from '../../routes/privacy-route'
import { RefundPolicyRoute } from '../../routes/refund-policy-route'
import { TermsRoute } from '../../routes/terms-route'
import '../../test-setup'

const mockSettings: PublicSettingsResponse = {
  whatsapp_number: '201158172869',
  support_email: 'support@muftahy.com',
  social_handle: '@muftahy',
  social_links: {
    instagram: 'https://instagram.com/muftahy',
    facebook: 'https://facebook.com/muftahy',
    x: 'https://x.com/muftahy',
    tiktok: null,
    youtube: null,
    discord: null,
  },
  google_client_id: null,
  updated_at: '2026-12-03T10:00:00Z',
}

function createAuthValue(isAuthenticated: boolean): AuthContextValue {
  return {
    user: isAuthenticated
      ? {
          id: 'user-1',
          email: 'customer@example.com',
          full_name: 'Nour Hassan',
          phone: null,
          is_active: true,
          created_at: '2026-12-01T00:00:00Z',
        }
      : null,
    isAuthenticated,
    isLoading: false,
    isInitializing: false,
    login: vi.fn(),
    register: vi.fn(),
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
    refreshProfile: vi.fn(),
  }
}

function renderStaticRoute(
  initialEntry: string,
  element: React.ReactElement,
  isAuthenticated = false,
) {
  const lang = initialEntry.startsWith('/ar') ? 'ar' : 'en'
  i18n.changeLanguage(lang)
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'

  return render(
    <I18nextProvider i18n={i18n}>
      <AuthContext.Provider value={createAuthValue(isAuthenticated)}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/:lang/terms" element={element} />
            <Route path="/:lang/privacy" element={element} />
            <Route path="/:lang/refund-policy" element={element} />
            <Route path="/:lang/delivery-policy" element={element} />
            <Route path="/:lang/about" element={element} />
            <Route path="/:lang/contact" element={element} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </I18nextProvider>,
  )
}

describe('Tier 1 Static Pages', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(usePublicSettingsModule, 'usePublicSettings').mockReturnValue({
      data: mockSettings,
      isLoading: false,
      isError: false,
    } as unknown as UseQueryResult<PublicSettingsResponse>)
  })

  afterEach(() => {
    cleanup()
    document.head.innerHTML = ''
    document.title = ''
  })

  it.each([
    {
      path: '/en/terms',
      element: <TermsRoute />,
      heading: 'Terms of Service',
      metaTitle: 'Terms of Service | Muftahy',
    },
    {
      path: '/en/privacy',
      element: <PrivacyRoute />,
      heading: 'Privacy Policy',
      metaTitle: 'Privacy Policy | Muftahy',
    },
    {
      path: '/en/refund-policy',
      element: <RefundPolicyRoute />,
      heading: 'Refund & Key Replacement Policy',
      metaTitle: 'Refund & Key Replacement Policy | Muftahy',
    },
    {
      path: '/en/delivery-policy',
      element: <DeliveryPolicyRoute />,
      heading: 'Digital Delivery & Payment Policy',
      metaTitle: 'Digital Delivery & Payment Policy | Muftahy',
    },
  ])(
    'renders policy page $path in English with TOC, Western-digit date, SEO meta, and BreadcrumbList JSON-LD',
    async ({ path, element, heading, metaTitle }) => {
      const { container } = renderStaticRoute(path, element)

      expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
      expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
      expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument()
      expect(screen.getByText(/Last updated:.*2026/)).toBeInTheDocument()

      await waitFor(() => {
        expect(document.title).toBe(metaTitle)
      })
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${window.location.origin}${path}`,
      )
      expect(document.querySelector('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute(
        'href',
        `${window.location.origin}${path.replace('/en/', '/ar/')}`,
      )

      const ldScript = container.querySelector('script[type="application/ld+json"]')
      expect(ldScript).not.toBeNull()
      const parsed = JSON.parse(ldScript!.textContent ?? '{}')
      expect(parsed['@type']).toBe('BreadcrumbList')
    },
  )

  it.each([
    {
      path: '/ar/terms',
      element: <TermsRoute />,
      heading: 'شروط الخدمة',
      metaTitle: 'شروط الخدمة | مفتاحي',
    },
    {
      path: '/ar/privacy',
      element: <PrivacyRoute />,
      heading: 'سياسة الخصوصية',
      metaTitle: 'سياسة الخصوصية | مفتاحي',
    },
    {
      path: '/ar/refund-policy',
      element: <RefundPolicyRoute />,
      heading: 'سياسة الاسترجاع والاستبدال',
      metaTitle: 'سياسة الاسترجاع والاستبدال | مفتاحي',
    },
    {
      path: '/ar/delivery-policy',
      element: <DeliveryPolicyRoute />,
      heading: 'سياسة التسليم الرقمي والدفع',
      metaTitle: 'سياسة التسليم الرقمي والدفع | مفتاحي',
    },
  ])(
    'renders policy page $path in Arabic RTL with Western digits in date and Arabic SEO meta',
    async ({ path, element, heading, metaTitle }) => {
      renderStaticRoute(path, element)

      expect(document.documentElement.dir).toBe('rtl')
      expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
      expect(screen.getByRole('navigation', { name: 'في هذه الصفحة' })).toBeInTheDocument()
      // Western digits 2026 in Arabic date
      expect(screen.getByText(/آخر تحديث:.*2026/)).toBeInTheDocument()

      await waitFor(() => {
        expect(document.title).toBe(metaTitle)
      })
    },
  )

  it('renders AboutPage in English and Arabic with Store Facts Ledger, payment marks, and Organization JSON-LD', async () => {
    const { container, unmount } = renderStaticRoute('/en/about', <AboutRoute />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Genuine digital keys, priced in EGP/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Browse products' })[0]).toHaveAttribute(
      'href',
      '/en/products',
    )
    expect(screen.getByRole('img', { name: 'Vodafone Cash' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'InstaPay' })).toBeInTheDocument()

    const scripts = container.querySelectorAll('script[type="application/ld+json"]')
    const schemas = Array.from(scripts).map((el) => JSON.parse(el.textContent ?? '{}'))
    const orgSchema = schemas.find((obj) => obj['@type'] === 'Organization')
    const breadcrumbSchema = schemas.find((obj) => obj['@type'] === 'BreadcrumbList')
    expect(orgSchema).toBeDefined()
    expect(orgSchema.name).toBe('Muftahy')
    expect(breadcrumbSchema).toBeDefined()
    unmount()

    renderStaticRoute('/ar/about', <AboutRoute />)
    expect(document.documentElement.dir).toBe('rtl')
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'مفاتيح رقمية أصلية بالجنيه المصري',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'فودافون كاش' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'إنستاباي' })).toBeInTheDocument()
  })

  it('renders ContactPage with issue router tabs, dynamic settings, ContactPage JSON-LD, and auth-aware tickets CTA', () => {
    // Unauthenticated view (EN)
    const { container, unmount } = renderStaticRoute('/en/contact', <ContactRoute />, false)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Muftahy support in Egypt' }),
    ).toBeInTheDocument()

    // Hero + Direct Channels WhatsApp actions
    const whatsappButtons = screen.getAllByRole('button', { name: 'Chat on WhatsApp' })
    expect(whatsappButtons.length).toBeGreaterThanOrEqual(2)
    expect(whatsappButtons[0]).toHaveAttribute('href', 'https://wa.me/201158172869')

    expect(screen.getByRole('button', { name: 'Send an Email' })).toHaveAttribute(
      'href',
      'mailto:support@muftahy.com',
    )
    expect(screen.getByText('+201158172869')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy WhatsApp number' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy email' })).toBeInTheDocument()
    expect(
      screen.getAllByRole('button', { name: 'Sign In to Open a Ticket' })[0],
    ).toHaveAttribute('href', '/en/login')
    expect(screen.getByRole('link', { name: /Instagram @muftahy/i })).toHaveAttribute(
      'href',
      'https://instagram.com/muftahy',
    )

    // Interactive Issue Router tab switching
    expect(
      screen.getByText(/Send the error code and installed edition/i),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Key replacement or refund' }))
    expect(
      screen.getByText(/Open a ticket linked to your order so our team can inspect the key record/i),
    ).toBeInTheDocument()
    expect(screen.getByText('Order number from Account → Orders')).toBeInTheDocument()

    const scripts = container.querySelectorAll('script[type="application/ld+json"]')
    const schemas = Array.from(scripts).map((el) => JSON.parse(el.textContent ?? '{}'))
    const contactSchema = schemas.find((obj) => obj['@type'] === 'ContactPage')
    const breadcrumbSchema = schemas.find((obj) => obj['@type'] === 'BreadcrumbList')
    expect(contactSchema).toBeDefined()
    expect(contactSchema.url).toContain('/en/contact')
    expect(breadcrumbSchema).toBeDefined()
    unmount()

    // Authenticated view (AR RTL)
    renderStaticRoute('/ar/contact', <ContactRoute />, true)
    expect(document.documentElement.dir).toBe('rtl')
    expect(
      screen.getByRole('heading', { level: 1, name: 'دعم مفتاحي في مصر' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'فتح تذاكر الدعم' })[0]).toHaveAttribute(
      'href',
      '/ar/account/support',
    )
    fireEvent.click(screen.getByRole('tab', { name: 'استبدال أو استرجاع مفتاح' }))
    expect(
      screen.getByText(/افتح تذكرة دعم مرتبطة بطلبك ليراجع فريقنا سجل المفتاح/i),
    ).toBeInTheDocument()
  })

  it('gracefully handles missing public settings on ContactPage', () => {
    vi.spyOn(usePublicSettingsModule, 'usePublicSettings').mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
    } as unknown as UseQueryResult<PublicSettingsResponse>)

    renderStaticRoute('/en/contact', <ContactRoute />, false)

    expect(
      screen.getByText(/WhatsApp support number is currently being updated/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/Support email is currently unavailable/i)).toBeInTheDocument()
  })
})
