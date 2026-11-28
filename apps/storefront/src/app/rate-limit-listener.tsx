import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { setStorefrontRateLimitHandler } from '@workspace/api/factory'
import { toast } from '@workspace/ui/components/sonner'

export const STOREFRONT_RATE_LIMIT_TOAST_ID = 'storefront-rate-limit'

/**
 * Registers the global HTTP 429 rate-limit handler for the storefront so
 * any rate-limited API request shows a single deduplicated error toast.
 */
export function RateLimitListener() {
  const { t } = useTranslation('common')

  useEffect(() => {
    setStorefrontRateLimitHandler(() => {
      toast.error(t('rateLimitExceeded'), {
        id: STOREFRONT_RATE_LIMIT_TOAST_ID,
      })
    })

    return () => {
      setStorefrontRateLimitHandler(undefined)
    }
  }, [t])

  return null
}

