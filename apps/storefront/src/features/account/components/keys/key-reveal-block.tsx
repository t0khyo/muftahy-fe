import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, Copy, Check } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { ScrambleMaskText } from '@workspace/ui/components/scramble-text'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@workspace/ui/components/tooltip'
import { cn } from '@workspace/ui/lib/utils'

export interface KeyRevealBlockProps {
  serial: string
  mask?: string
  className?: string
}

/** Displays a masked license key with scramble reveal/hide and copy actions. */
export function KeyRevealBlock({
  serial,
  mask = '•••••-•••••-•••••-•••••-•••••',
  className,
}: KeyRevealBlockProps) {
  const { t } = useTranslation('account')
  const [isRevealed, setIsRevealed] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(serial)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch {
      // Fallback if clipboard API is blocked
    }
  }

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-primary/20 bg-muted/50 p-3 sm:px-4',
        className,
      )}
    >
      <div className="flex items-center gap-2 overflow-x-auto py-1">
        <span
          dir="ltr"
          className={`font-mono text-sm sm:text-base font-semibold tracking-wider select-all transition-colors ${
            isRevealed ? 'text-primary' : 'text-muted-foreground'
          }`}
        >
          <ScrambleMaskText
            value={serial}
            mask={mask}
            revealed={isRevealed}
            hiddenAriaText={t('keys.keyHiddenAria')}
          />
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Reveal / Hide Button */}
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsRevealed(!isRevealed)}
                className="gap-1.5 text-xs active:scale-[0.98] transition-all"
                aria-label={isRevealed ? t('keys.hide') : t('keys.reveal')}
              />
            }
          >
            {isRevealed ? (
              <>
                <span>{t('keys.hide')}</span>
                <EyeOff data-icon="inline-end" className="size-3.5" />
              </>
            ) : (
              <>
                <span>{t('keys.reveal')}</span>
                <Eye data-icon="inline-end" className="size-3.5" />
              </>
            )}
          </TooltipTrigger>
          <TooltipContent>
            {isRevealed ? t('keys.hide') : t('keys.reveal')}
          </TooltipContent>
        </Tooltip>

        {/* Copy Button */}
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant={isCopied ? 'outline' : 'default'}
                size="icon-sm"
                onClick={handleCopy}
                className={`transition-all active:scale-[0.98] ${
                  isCopied
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : ''
                }`}
                aria-label={isCopied ? t('keys.copied') : t('keys.copy')}
              />
            }
          >
            {isCopied ? (
              <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </TooltipTrigger>
          <TooltipContent>
            {isCopied ? t('keys.copied') : t('keys.copy')}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

