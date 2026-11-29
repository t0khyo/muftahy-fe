import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import {
  ShieldCheck,
  AlertTriangle,
  Calendar,
  KeyRound,
} from 'lucide-react'
import { Card } from '@workspace/ui/components/card'
import { Button } from '@workspace/ui/components/button'
import { Badge } from '@workspace/ui/components/badge'
import { formatDate } from '@workspace/domain/formatters/date'
import type { UserKey } from '@workspace/domain/schemas/key'
import { KeyRevealBlock } from './key-reveal-block'

interface KeyVaultCardProps {
  userKey: UserKey
  onReportIssue?: (userKey: UserKey) => void
}

export function KeyVaultCard({ userKey, onReportIssue }: KeyVaultCardProps) {
  const { t } = useTranslation('account')
  const { lang = 'ar' } = useParams<{ lang: string }>()

  const formattedDate = userKey.sold_at
    ? formatDate(userKey.sold_at, {
        locale: lang,
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null

  return (
    <Card className="p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm">
      <div className="flex flex-col gap-4">
        {/* Top: Product Title & Badges */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
              <KeyRound className="size-4" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <h3 className="font-heading text-base font-semibold text-foreground truncate">
                {userKey.product_name}
              </h3>
              {formattedDate && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="size-3 shrink-0" />
                  <span>{t('keys.deliveredDate', { date: formattedDate })}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
            >
              <ShieldCheck className="size-3 shrink-0" />
              <span>{t('orders.detail.keyReady')}</span>
            </Badge>
          </div>
        </div>

        {/* Middle: Masked / Revealed Key Box */}
        <KeyRevealBlock serial={userKey.serial} />

        {/* Bottom Actions: Report Issue */}
        {onReportIssue && (
          <div className="flex items-center justify-end border-t border-border pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onReportIssue(userKey)}
              className="text-xs text-muted-foreground hover:text-destructive gap-1.5 active:scale-[0.98] transition-all"
            >
              <span>{t('keys.reportIssue')}</span>
              <AlertTriangle data-icon="inline-end" className="size-3.5 shrink-0" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}

