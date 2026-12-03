import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { Label } from '@workspace/ui/components/label'
import { Switch } from '@workspace/ui/components/switch'
import { cn } from '@workspace/ui/lib/utils'
import { sanitizeUrl } from '../../utils'

export interface LinkEditBlockProps {
  onSave: (url: string, text?: string, isNewTab?: boolean) => void
  defaultUrl?: string
  defaultText?: string
  defaultIsNewTab?: boolean
  className?: string
}

export function LinkEditBlock({
  onSave,
  defaultUrl = '',
  defaultText = '',
  defaultIsNewTab = false,
  className,
}: LinkEditBlockProps) {
  const { t } = useTranslation('admin')
  const urlId = React.useId()
  const textId = React.useId()
  const newTabId = React.useId()

  const [url, setUrl] = React.useState(defaultUrl)
  const [text, setText] = React.useState(defaultText)
  const [isNewTab, setIsNewTab] = React.useState(defaultIsNewTab)
  const [error, setError] = React.useState<string | null>(null)

  const handleSave = () => {
    const safeUrl = sanitizeUrl(url)
    if (!safeUrl) {
      setError(t('richText.link.invalidUrl', 'Please enter a valid URL'))
      return
    }
    setError(null)
    onSave(safeUrl, text.trim() || undefined, isNewTab)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      e.stopPropagation()
      handleSave()
    }
  }

  return (
    <div
      role="group"
      onKeyDown={handleKeyDown}
      className={cn('space-y-4 text-start', className)}
    >
      <div className="space-y-1.5">
        <Label htmlFor={urlId}>{t('richText.link.urlLabel', 'URL')}</Label>
        <Input
          id={urlId}
          type="url"
          dir="ltr"
          placeholder={t('richText.link.urlPlaceholder', 'https://example.com')}
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            if (error) setError(null)
          }}
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={textId}>
          {t('richText.link.textLabel', 'Display text (optional)')}
        </Label>
        <Input
          id={textId}
          type="text"
          placeholder={t('richText.link.textPlaceholder', 'Link text')}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={newTabId} className="cursor-pointer">
          {t('richText.link.openInNewTab', 'Open in new tab')}
        </Label>
        <Switch id={newTabId} checked={isNewTab} onCheckedChange={setIsNewTab} />
      </div>

      <div className="flex justify-end">
        <Button type="button" size="sm" onClick={handleSave}>
          {t('richText.link.save', 'Apply')}
        </Button>
      </div>
    </div>
  )
}
