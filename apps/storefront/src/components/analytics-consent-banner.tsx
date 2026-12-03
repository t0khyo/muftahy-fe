import * as React from 'react'
import { useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/button'
import { Card, CardContent } from '@workspace/ui/components/card'
import {
  getAnalyticsConsent,
  getMeasurementId,
  setAnalyticsConsent,
  track,
  type AnalyticsConsent,
} from '../lib/analytics'

/**
 * Minimal opt-in analytics consent prompt rendered only when GA4 is configured
 * and the user has not yet recorded an accept or decline choice.
 */
export function AnalyticsConsentBanner() {
  const { t } = useTranslation('common')
  const location = useLocation()
  const measurementId = getMeasurementId()
  const [consent, setConsent] = React.useState<AnalyticsConsent | null>(() =>
    getAnalyticsConsent(),
  )

  if (!measurementId || consent !== null) {
    return null
  }

  const handleAccept = () => {
    setAnalyticsConsent('accepted')
    setConsent('accepted')
    track('page_view', {
      page_path: location.pathname,
      page_title: typeof document !== 'undefined' ? document.title : undefined,
    })
  }

  const handleDecline = () => {
    setAnalyticsConsent('declined')
    setConsent('declined')
  }

  return (
    <div
      role="region"
      aria-label={t('analyticsConsent.title')}
      className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:end-4 sm:max-w-md z-50"
    >
      <Card className="border-border bg-card/95 backdrop-blur-sm shadow-lg">
        <CardContent className="p-4 flex flex-col gap-3">
          <div className="space-y-1 text-start">
            <p className="text-sm font-semibold text-foreground">
              {t('analyticsConsent.title')}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t('analyticsConsent.description')}
            </p>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={handleDecline}>
              {t('analyticsConsent.decline')}
            </Button>
            <Button type="button" size="sm" onClick={handleAccept}>
              {t('analyticsConsent.accept')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
