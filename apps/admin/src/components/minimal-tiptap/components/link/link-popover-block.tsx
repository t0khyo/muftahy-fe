import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Copy, ExternalLink, Unlink } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { Separator } from '@workspace/ui/components/separator'
import { toast } from '@workspace/ui/components/sonner'
import { sanitizeUrl } from '../../utils'
import { ToolbarButton } from '../toolbar-button'

export interface LinkPopoverBlockProps {
  url: string
  onClear: () => void
  onEdit: () => void
}

export function LinkPopoverBlock({ url, onClear, onEdit }: LinkPopoverBlockProps) {
  const { t } = useTranslation('admin')
  const [copied, setCopied] = React.useState(false)
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success(t('richText.link.copied', 'Link copied'))
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
      }, 1500)
    } catch {
      toast.error(t('richText.link.copyFailed', 'Failed to copy link'))
    }
  }

  const handleOpenLink = () => {
    const safeUrl = sanitizeUrl(url)
    if (safeUrl) {
      window.open(safeUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="flex h-10 items-center overflow-hidden rounded-lg border border-border bg-popover px-2 text-popover-foreground shadow-md">
      <div className="inline-flex items-center gap-1">
        <Button type="button" variant="ghost" size="sm" onClick={onEdit}>
          {t('richText.link.edit', 'Edit link')}
        </Button>

        <Separator orientation="vertical" className="mx-0.5 h-5" />

        <ToolbarButton
          tooltip={t('richText.link.open', 'Open link')}
          aria-label={t('richText.link.open', 'Open link')}
          onClick={handleOpenLink}
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarButton
          tooltip={t('richText.link.unlink', 'Remove link')}
          aria-label={t('richText.link.unlink', 'Remove link')}
          onClick={onClear}
        >
          <Unlink className="size-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarButton
          tooltip={
            copied
              ? t('richText.link.copied', 'Link copied')
              : t('richText.link.copy', 'Copy link')
          }
          aria-label={t('richText.link.copy', 'Copy link')}
          onClick={handleCopy}
        >
          {copied ? (
            <Check className="size-4 text-success" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
        </ToolbarButton>
      </div>
    </div>
  )
}
