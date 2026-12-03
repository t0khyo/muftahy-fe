import * as React from 'react'
import { Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  applyLanguage,
  detectDeviceLanguage,
  fromBackendLocale,
  isSupportedLanguage,
  type SupportedLanguage,
} from '@workspace/i18n/config'
import { Toaster } from '@workspace/ui/components/sonner'
import { useIsMobile } from '@workspace/ui/hooks/use-mobile'
import { queryClient } from './query-client'
import { useTheme } from './theme-context'
import { useAuth } from '../features/auth/hooks/use-auth'
import { GoogleOneTap } from '../features/auth/components/google-one-tap'
import { AnalyticsConsentBanner } from '../components/analytics-consent-banner'
import { SiteFooter } from '../components/site-footer/site-footer'
import { SiteHeader } from '../components/site-header/site-header'
import { initAnalytics, track } from '../lib/analytics'

export function RootLayout() {
  const { lang } = useParams<{ lang: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const { theme } = useTheme()
  const { user, isAuthenticated, isInitializing } = useAuth()
  const isMobile = useIsMobile()

  const isValidLang = Boolean(lang && isSupportedLanguage(lang))
  const currentLang: SupportedLanguage = isValidLang ? (lang as SupportedLanguage) : 'en'
  const prevLangRef = React.useRef<SupportedLanguage>(currentLang)
  const didCheckInitialAuthRef = React.useRef(false)

  if (isValidLang && i18n.language !== currentLang) {
    applyLanguage(currentLang)
  }

  React.useEffect(() => {
    if (isValidLang) {
      applyLanguage(currentLang)
    }
  }, [isValidLang, currentLang])

  // Refresh localized authenticated queries (cart, orders, keys) when language changes
  React.useEffect(() => {
    if (!isValidLang) return
    if (prevLangRef.current !== currentLang) {
      prevLangRef.current = currentLang
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['user', 'keys'] })
    }
  }, [isValidLang, currentLang])

  // Sync UI language from persisted user.preferred_locale once after initial session hydration
  React.useEffect(() => {
    if (isInitializing || didCheckInitialAuthRef.current) return
    didCheckInitialAuthRef.current = true
    if (isValidLang && isAuthenticated && user?.preferred_locale) {
      const preferredLang = fromBackendLocale(user.preferred_locale)
      if (preferredLang !== currentLang) {
        applyLanguage(preferredLang)
        const pathWithoutLang = location.pathname.replace(/^\/(?:ar|en)/, '')
        navigate(`/${preferredLang}${pathWithoutLang || ''}${location.search}${location.hash}`, {
          replace: true,
        })
      }
    }
  }, [
    isInitializing,
    isValidLang,
    isAuthenticated,
    user?.preferred_locale,
    currentLang,
    location.pathname,
    location.search,
    location.hash,
    navigate,
  ])

  React.useEffect(() => {
    if (!isValidLang) return

    for (const element of document.head.querySelectorAll('[data-edge-meta="jsonld"]')) {
      element.remove()
    }

    initAnalytics()
    track('page_view', {
      page_path: location.pathname,
      page_title: document.title,
    })
  }, [isValidLang, location.pathname])

  if (!isValidLang) {
    return <Navigate to={`/${detectDeviceLanguage()}`} replace />
  }

  const isAuthPage = /^\/(?:ar|en)\/(?:login|register|forgot-password)(?:\/|$)/.test(
    location.pathname,
  )

  return (
    <div key={currentLang} className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Scroll sentinel for header IntersectionObserver border detection */}
      <div
        id="nav-sentinel"
        className="h-[1px] w-full pointer-events-none -mb-[1px]"
        aria-hidden="true"
      />
      <SiteHeader />
      <GoogleOneTap />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      {!isAuthPage && <SiteFooter />}
      <AnalyticsConsentBanner />
      <Toaster
        theme={theme}
        dir={currentLang === 'ar' ? 'rtl' : 'ltr'}
        position={
          isMobile
            ? 'top-center'
            : currentLang === 'ar'
              ? 'bottom-left'
              : 'bottom-right'
        }
        className="toaster group [&_[data-type=success]_[data-icon]]:text-success"
        toastOptions={{
          classNames: {
            toast: 'cn-toast [&[data-type=success]_[data-icon]]:text-success',
          },
        }}
      />
    </div>
  )
}

