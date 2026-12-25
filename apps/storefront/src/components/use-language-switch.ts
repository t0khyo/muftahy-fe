import * as React from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { applyLanguage, toBackendLocale, type SupportedLanguage } from '@workspace/i18n/config'
import { getUserService } from '@workspace/api/factory'
import { queryClient } from '../app/query-client'
import { useAuth } from '../features/auth/hooks/use-auth'
import { USER_PROFILE_QUERY_KEY } from '../features/account/hooks/use-profile'

export function useLanguageSwitch() {
  const { lang } = useParams<{ lang: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, refreshProfile } = useAuth()

  const currentLang: SupportedLanguage = lang === 'ar' ? 'ar' : 'en'

  const switchLanguage = React.useCallback(
    (nextLang: SupportedLanguage) => {
      if (nextLang === currentLang) return

      applyLanguage(nextLang)
      if (isAuthenticated) {
        const userService = getUserService('storefront')
        void userService
          .updateProfile({ preferred_locale: toBackendLocale(nextLang) })
          .then((updated) => {
            queryClient.setQueryData(USER_PROFILE_QUERY_KEY, updated)
            return refreshProfile()
          })
          .catch(() => {
            // Non-blocking: local navigation succeeds even if preference sync fails
          })
      }

      const pathWithoutLang = location.pathname.replace(/^\/(?:ar|en)/, '')
      const targetPath = `/${nextLang}${pathWithoutLang || ''}${location.search}${location.hash}`
      navigate(targetPath)
    },
    [currentLang, isAuthenticated, location.hash, location.pathname, location.search, navigate, refreshProfile],
  )

  return { currentLang, switchLanguage }
}
