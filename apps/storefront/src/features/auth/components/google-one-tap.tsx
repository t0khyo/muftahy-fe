import * as React from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { toast } from '@workspace/ui/components/sonner'
import { applyLanguage, fromBackendLocale } from '@workspace/i18n/config'
import { useAuth } from '../hooks/use-auth'
import { useGoogleOneTap } from '../hooks/use-google-auth'
import { getSanitizedReturnUrl } from '../lib/sanitize-return-to'

export function GoogleOneTap() {
  const { t } = useTranslation('auth')
  const { lang = 'ar' } = useParams<{ lang: string }>()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { isAuthenticated, isInitializing, loginWithGoogle } = useAuth()

  const isRegisterPage = /\/register\/?$/.test(location.pathname)
  const isAuthPage = /\/(?:login|register)\/?$/.test(location.pathname)

  const handleSuccess = React.useCallback(
    async (credential: string) => {
      const profile = await loginWithGoogle({ credential })
      const targetLang = profile?.preferred_locale
        ? fromBackendLocale(profile.preferred_locale)
        : lang

      if (targetLang !== lang && (targetLang === 'ar' || targetLang === 'en')) {
        applyLanguage(targetLang)
      }

      if (isAuthPage) {
        const returnUrl = getSanitizedReturnUrl(searchParams, lang)
        const targetUrl = returnUrl.replace(/^\/(?:ar|en)(?=\/|$)/, `/${targetLang}`)
        navigate(targetUrl, { replace: true })
        return
      }

      if (targetLang !== lang) {
        const pathWithoutLang = location.pathname.replace(/^\/(?:ar|en)/, '')
        navigate(`/${targetLang}${pathWithoutLang || ''}${location.search}${location.hash}`, {
          replace: true,
        })
      }
    },
    [
      isAuthPage,
      lang,
      location.hash,
      location.pathname,
      location.search,
      loginWithGoogle,
      navigate,
      searchParams,
    ]
  )

  const handleError = React.useCallback(
    (err: Error) => {
      toast.error(err.message || t('errors.GENERIC_ERROR'))
    },
    [t]
  )

  useGoogleOneTap({
    enabled: !isAuthenticated && !isInitializing,
    context: isRegisterPage ? 'signup' : 'signin',
    onSuccess: handleSuccess,
    onError: handleError,
  })

  return null
}

