import * as React from 'react'
import { Navigate, Outlet, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  applyLanguage,
  detectDeviceLanguage,
  isSupportedLanguage,
  type SupportedLanguage,
} from '@workspace/i18n/config'
import { Toaster } from '@workspace/ui/components/sonner'
import { useIsMobile } from '@workspace/ui/hooks/use-mobile'
import { useTheme } from './theme-context'

export function RootLayout() {
  const { lang } = useParams<{ lang: string }>()
  const { i18n } = useTranslation()
  const { resolvedTheme } = useTheme()
  const isMobile = useIsMobile()

  const isValidLang = Boolean(lang && isSupportedLanguage(lang))
  const currentLang: SupportedLanguage = isValidLang ? (lang as SupportedLanguage) : 'en'

  if (isValidLang && i18n.language !== currentLang) {
    applyLanguage(currentLang)
  }

  React.useEffect(() => {
    if (isValidLang) {
      applyLanguage(currentLang)
    }
  }, [isValidLang, currentLang])

  if (!isValidLang) {
    return <Navigate to={`/${detectDeviceLanguage()}`} replace />
  }

  return (
    <div key={currentLang} className="min-h-screen bg-background text-foreground">
      <Outlet />
      <Toaster
        dir={currentLang === 'ar' ? 'rtl' : 'ltr'}
        theme={resolvedTheme}
        // Sonner requires physical position names so desktop toasts stay at logical bottom-end away from the sidebar, while mobile toasts appear from the top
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
