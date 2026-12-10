import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { I18nextProvider, useTranslation } from 'react-i18next'
import { i18n } from '@workspace/i18n/config'
import * as apiFactory from '@workspace/api/factory'
import type { UserService } from '@workspace/api/services/user-service'
import { AuthProvider } from '../features/auth/context/auth-provider'
import { useAuth } from '../features/auth/hooks/use-auth'
import { LanguageSwitcher } from '../components/language-switcher'
import { CatchAllRedirect } from './catch-all-redirect'
import { NotFoundRoute } from '../routes/not-found-route'
import { matchStorefrontRoute } from '../seo/routes'
import { createStorefrontRoutes, router } from './router'

function LocationDisplay() {
  const location = useLocation()
  return <div data-testid="location-display">{location.pathname}</div>
}

function SwitchProbe() {
  const { t } = useTranslation('notFound')
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  return (
    <div>
      <LanguageSwitcher />
      <span data-testid="probe-title">{t('title')}</span>
      <span data-testid="probe-path">{location.pathname}</span>
      <span data-testid="probe-auth">{String(isAuthenticated)}</span>
    </div>
  )
}

describe('Storefront routing fallback & 404', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders 404 page for unmatched /en/* routes', async () => {
    await i18n.changeLanguage('en')
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/en/unknown-page']}>
          <Routes>
            <Route path="/:lang/*" element={<NotFoundRoute />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Browse products' })).toHaveAttribute('href', '/en/products')
  })

  it('renders 404 page in Arabic for unmatched /ar/* routes', async () => {
    await i18n.changeLanguage('ar')
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/ar/unknown-page']}>
          <Routes>
            <Route path="/:lang/*" element={<NotFoundRoute />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'الصفحة غير موجودة' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'تصفح المنتجات' })).toHaveAttribute('href', '/ar/products')
  })

  it('redirects unsupported language to device language when supported (en)', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US', 'en'])

    render(
      <MemoryRouter initialEntries={['/fr/something']}>
        <Routes>
          <Route path="/:lang/*" element={<CatchAllRedirect />} />
          <Route path="/en" element={<LocationDisplay />} />
          <Route path="/ar" element={<LocationDisplay />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('location-display')).toHaveTextContent('/en')
  })

  it('defaults to Arabic when device language is unsupported', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-FR', 'de-DE'])

    render(
      <MemoryRouter initialEntries={['/fr/something']}>
        <Routes>
          <Route path="/:lang/*" element={<CatchAllRedirect />} />
          <Route path="/en" element={<LocationDisplay />} />
          <Route path="/ar" element={<LocationDisplay />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('location-display')).toHaveTextContent('/ar')
  })

  it('synchronously updates i18n language, document dir, and translated text when switching language', async () => {
    await i18n.changeLanguage('en')
    document.documentElement.lang = 'en'
    document.documentElement.dir = 'ltr'

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/en/products']}>
          <Routes>
            <Route path="/:lang/*" element={<SwitchProbe />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>,
    )

    expect(screen.getByTestId('probe-title')).toHaveTextContent('Page not found')
    fireEvent.click(screen.getByRole('button', { name: /التبديل إلى العربية/ }))

    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(screen.getByTestId('probe-path')).toHaveTextContent('/ar/products')
    expect(screen.getByTestId('probe-title')).toHaveTextContent('الصفحة غير موجودة')
  })

  it('persists preferred_locale via PATCH /users/me when authenticated user switches language', async () => {
    await i18n.changeLanguage('en')
    const updateProfile = vi.fn().mockResolvedValue({
      id: 'user-1',
      email: 'user@example.com',
      full_name: 'Ahmed',
      phone: null,
      preferred_locale: 'ar-EG',
      is_active: true,
      created_at: '2026-01-01T00:00:00Z',
    })
    const authService = apiFactory.getAuthService('storefront')
    vi.spyOn(authService, 'refreshToken').mockResolvedValue({
      access_token: 'hydrated-token',
      token_type: 'bearer',
      expires_in: 900,
    })
    vi.spyOn(apiFactory, 'getUserService').mockReturnValue({
      getProfile: vi.fn().mockResolvedValue({
        id: 'user-1',
        email: 'user@example.com',
        full_name: 'Ahmed',
        phone: null,
        preferred_locale: 'en-US',
        is_active: true,
        created_at: '2026-01-01T00:00:00Z',
      }),
      updateProfile,
      getUserKeys: vi.fn().mockResolvedValue([]),
    } as unknown as UserService)

    render(
      <I18nextProvider i18n={i18n}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/en/products']}>
            <Routes>
              <Route path="/:lang/*" element={<SwitchProbe />} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </I18nextProvider>,
    )

    // Wait for AuthProvider session hydration to finish
    await vi.waitFor(() => {
      expect(screen.getByTestId('probe-auth')).toHaveTextContent('true')
    })

    fireEvent.click(screen.getByRole('button', { name: /التبديل إلى العربية/ }))

    await vi.waitFor(() => {
      expect(updateProfile).toHaveBeenCalledWith({ preferred_locale: 'ar-EG' })
    })
  })

  it('registers all Tier 1 static routes in the storefront router without falling back to NotFoundRoute', () => {
    const langRoute = router.routes.find((r) => r.path === '/:lang')
    expect(langRoute).toBeDefined()
    const childPaths = (langRoute?.children ?? []).map((c) => c.path)

    expect(childPaths).toEqual(
      expect.arrayContaining([
        'terms',
        'privacy',
        'refund-policy',
        'delivery-policy',
        'about',
        'contact',
      ]),
    )
  })

  it('omits /:lang/design when isDev=false, includes it when isDev=true, and matches seo route matcher', () => {
    const prodRoutes = createStorefrontRoutes(false)
    const prodLangRoute = prodRoutes.find((r) => r.path === '/:lang')
    const prodChildPaths = (prodLangRoute?.children ?? [])
      .map((c) => c.path)
      .filter((p): p is string => Boolean(p))

    expect(prodChildPaths).not.toContain('design')
    expect(matchStorefrontRoute('/en/design', { isDev: false })?.matched).toBe(false)

    const devRoutes = createStorefrontRoutes(true)
    const devLangRoute = devRoutes.find((r) => r.path === '/:lang')
    const devChildPaths = (devLangRoute?.children ?? []).map((c) => c.path).filter(Boolean)

    expect(devChildPaths).toContain('design')
    expect(matchStorefrontRoute('/en/design', { isDev: true })?.matched).toBe(true)

    for (const childPath of prodChildPaths) {
      if (childPath === '*') continue
      const concrete = childPath
        .replace(':slug', 'windows-11-pro')
        .replace(':id', '00000000-0000-4000-8000-000000000001')
      expect(matchStorefrontRoute(`/ar/${concrete}`, { isDev: false })?.matched).toBe(true)
    }
  })
})
