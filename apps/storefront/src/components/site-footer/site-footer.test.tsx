import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { I18nextProvider } from 'react-i18next'
import type { UseQueryResult } from '@tanstack/react-query'
import { i18n } from '@workspace/i18n/config'
import type { PublicSettingsResponse } from '@workspace/domain/schemas/settings'
import { ThemeProvider } from '../../app/theme-provider'
import * as usePublicSettingsModule from '../../features/settings/hooks/use-public-settings'
import { SiteFooter } from './site-footer'

const defaultMockSettings: PublicSettingsResponse = {
  whatsapp_number: '201158172869',
  support_email: 'support@muftahy.com',
  social_handle: '@muftahy',
  social_links: {
    instagram: 'https://instagram.com/muftahy',
    facebook: 'https://facebook.com/muftahy',
    x: null,
    tiktok: null,
    youtube: null,
    discord: null,
  },
  google_client_id: null,
  updated_at: '2026-11-28T10:00:00Z',
}

function renderSiteFooter(initialRoute = '/en/products') {
  i18n.changeLanguage(initialRoute.startsWith('/ar') ? 'ar' : 'en')
  document.documentElement.lang = initialRoute.startsWith('/ar') ? 'ar' : 'en'
  document.documentElement.dir = initialRoute.startsWith('/ar') ? 'rtl' : 'ltr'

  return render(
    <ThemeProvider defaultTheme="light">
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <Routes>
            <Route path="/:lang/*" element={<SiteFooter />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>
    </ThemeProvider>,
  )
}

describe('SiteFooter Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(usePublicSettingsModule, 'usePublicSettings').mockReturnValue({
      data: defaultMockSettings,
      isLoading: false,
      isError: false,
    } as unknown as UseQueryResult<PublicSettingsResponse>)
  })
  it('renders copyright and theme & language controls in English', () => {
    renderSiteFooter('/en/products')

    // Horizontal LTR logo
    expect(document.querySelector('img[src="/logo-horizontal-ltr.svg"]')).toBeInTheDocument()

    // Copyright
    expect(screen.getByText(/all rights reserved/i)).toBeInTheDocument()

    // Compact language switcher showing 'ع' in English mode
    const langBtn = screen.getByRole('button', { name: /التبديل إلى العربية|switch to arabic/i })
    expect(langBtn).toBeInTheDocument()
    expect(langBtn).toHaveTextContent('ع')

    // Single icon-only theme toggle button
    const themeBtn = screen.getByRole('button', { name: /switch to dark mode|dark/i })
    expect(themeBtn).toBeInTheDocument()

    // Payment method logos with localized accessible labels
    expect(screen.getByRole('group', { name: /accepted payment methods/i })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Vodafone Cash' }).getAttribute('src')).toMatch(
      /vodafone-cash/,
    )
    expect(screen.getByRole('img', { name: 'InstaPay' }).getAttribute('src')).toMatch(/instapay/)
  })

  it('renders RTL horizontal logo in Arabic mode', () => {
    renderSiteFooter('/ar/products')
    expect(document.querySelector('img[src="/logo-horizontal-rtl.svg"]')).toBeInTheDocument()
  })

  it('updates theme selection when theme button is clicked', () => {
    renderSiteFooter('/en/products')

    const themeBtn = screen.getByRole('button', { name: /switch to dark mode|dark/i })
    fireEvent.click(themeBtn)
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    // After switching to dark mode, button allows switching to light mode
    const lightThemeBtn = screen.getByRole('button', { name: /switch to light mode|light/i })
    fireEvent.click(lightThemeBtn)
    expect(document.documentElement.classList.contains('light')).toBe(true)
  })

  it('renders WhatsApp contact button once and does NOT render call button', () => {
    renderSiteFooter('/en/products')

    expect(screen.getByRole('contentinfo', { name: 'Site footer' })).toBeInTheDocument()

    // Phone call button is deleted
    expect(screen.queryByRole('link', { name: /call us|اتصل بنا/i })).toBeNull()

    // WhatsApp direct contact button (renders once, not duplicated in social icons)
    const whatsappButton = screen.getByRole('button', { name: /chat on whatsapp/i })
    expect(whatsappButton).toBeInTheDocument()
    expect(whatsappButton).toHaveAttribute('href', 'https://wa.me/201158172869')
    expect(screen.queryByRole('link', { name: /^whatsapp$/i })).toBeNull()
  })

  it('renders social media links for Instagram, Facebook and WhatsApp with @muftahy', () => {
    renderSiteFooter('/en/products')

    const instagramLink = screen.getByRole('link', { name: /instagram @muftahy/i })
    expect(instagramLink).toBeInTheDocument()
    expect(instagramLink).toHaveAttribute('href', 'https://instagram.com/muftahy')

    const facebookLink = screen.getByRole('link', { name: /facebook @muftahy/i })
    expect(facebookLink).toBeInTheDocument()
    expect(facebookLink).toHaveAttribute('href', 'https://facebook.com/muftahy')

    expect(screen.getByText('@muftahy')).toBeInTheDocument()
  })

  it('renders category and support navigation in a 2-column mobile grid', () => {
    renderSiteFooter('/en/products')

    const navColumns = screen.getByTestId('footer-nav-columns')
    expect(navColumns).toBeInTheDocument()
    expect(navColumns.className).toContain('grid-cols-2')

    expect(screen.getByRole('heading', { name: /categories/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /support & help/i })).toBeInTheDocument()

    const softwareLink = screen.getByRole('link', { name: /software/i })
    expect(softwareLink).toHaveAttribute('href', '/en/products?category=software')

    const subscriptionsLink = screen.getByRole('link', { name: /subscriptions/i })
    expect(subscriptionsLink).toHaveAttribute('href', '/en/products?category=subscriptions')

    // Company & Legal + internal Contact & Activation links
    expect(screen.getByRole('heading', { name: /company & legal/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /activation help/i })).toHaveAttribute(
      'href',
      '/en/contact',
    )
    expect(screen.getByRole('link', { name: /contact us/i })).toHaveAttribute('href', '/en/contact')
    expect(screen.getByRole('link', { name: /about muftahy/i })).toHaveAttribute('href', '/en/about')
    expect(screen.getByRole('link', { name: /terms of service/i })).toHaveAttribute('href', '/en/terms')
    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute('href', '/en/privacy')
    expect(screen.getByRole('link', { name: /refund & replacement policy/i })).toHaveAttribute(
      'href',
      '/en/refund-policy',
    )
    expect(screen.getByRole('link', { name: /digital delivery policy/i })).toHaveAttribute(
      'href',
      '/en/delivery-policy',
    )
  })

  it('renders in Arabic (RTL) with Arabic language toggle button showing EN and Arabic translations', () => {
    renderSiteFooter('/ar/products')

    expect(screen.getByRole('contentinfo', { name: 'تذييل الموقع' })).toBeInTheDocument()
    expect(screen.getByText(/جميع الحقوق محفوظة/i)).toBeInTheDocument()
    const langBtn = screen.getByRole('button', { name: /switch to english/i })
    expect(langBtn).toBeInTheDocument()
    expect(langBtn).toHaveTextContent('EN')
    expect(document.documentElement.dir).toBe('rtl')

    // Arabic categories & headings
    expect(screen.getByRole('heading', { name: /الأقسام/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /الدعم والمساعدة/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /الشركة والسياسات/i })).toBeInTheDocument()

    // Arabic legal & contact links
    expect(screen.getByRole('link', { name: /المساعدة في التفعيل/i })).toHaveAttribute(
      'href',
      '/ar/contact',
    )
    expect(screen.getByRole('link', { name: /تواصل معنا/i })).toHaveAttribute('href', '/ar/contact')
    expect(screen.getByRole('link', { name: /عن مفتاحي/i })).toHaveAttribute('href', '/ar/about')
    expect(screen.getByRole('link', { name: /شروط الخدمة/i })).toHaveAttribute('href', '/ar/terms')
    expect(screen.getByRole('link', { name: /سياسة الخصوصية/i })).toHaveAttribute('href', '/ar/privacy')
    expect(screen.getByRole('link', { name: /سياسة الاسترجاع والاستبدال/i })).toHaveAttribute(
      'href',
      '/ar/refund-policy',
    )
    expect(screen.getByRole('link', { name: /سياسة التسليم الرقمي/i })).toHaveAttribute(
      'href',
      '/ar/delivery-policy',
    )

    // Arabic WhatsApp button
    expect(screen.getByRole('button', { name: /راسلنا عبر واتساب/i })).toHaveAttribute(
      'href',
      'https://wa.me/201158172869',
    )

    // Arabic payment method logos
    expect(screen.getByRole('group', { name: /وسائل الدفع المتاحة/i })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'فودافون كاش' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'إنستاباي' })).toBeInTheDocument()
  })
})
