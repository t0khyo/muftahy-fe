import * as React from 'react'
import type { Editor } from '@tiptap/react'
import type { VariantProps } from 'class-variance-authority'
import { useTranslation } from 'react-i18next'
import { Link2 } from 'lucide-react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover'
import { Toggle, type toggleVariants } from '@workspace/ui/components/toggle'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import { LinkEditBlock } from './link-edit-block'

export interface LinkEditPopoverProps extends VariantProps<typeof toggleVariants> {
  editor: Editor
}

export function LinkEditPopover({
  editor,
  size = 'sm',
  variant = 'default',
}: LinkEditPopoverProps) {
  const { t } = useTranslation('admin')
  const [open, setOpen] = React.useState(false)
  const [initialState, setInitialState] = React.useState({
    url: '',
    text: '',
    isNewTab: false,
    session: 0,
  })

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      const { from, to } = editor.state.selection
      const text = editor.state.doc.textBetween(from, to, ' ')
      const attrs = editor.getAttributes('link')
      setInitialState((prev) => ({
        url: typeof attrs.href === 'string' ? attrs.href : '',
        text,
        isNewTab: attrs.target === '_blank',
        session: prev.session + 1,
      }))
    }
    setOpen(nextOpen)
  }

  const handleSetLink = (url: string, text?: string, openInNewTab?: boolean) => {
    const { from, to } = editor.state.selection
    const linkAttrs = {
      href: url,
      target: openInNewTab ? '_blank' : null,
      rel: openInNewTab ? 'noopener noreferrer' : null,
    }

    if (from === to) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          text: text || url,
          marks: [{ type: 'link', attrs: linkAttrs }],
        })
        .run()
    } else if (text && text !== editor.state.doc.textBetween(from, to, ' ')) {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .insertContent({
          type: 'text',
          text,
          marks: [{ type: 'link', attrs: linkAttrs }],
        })
        .run()
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink(linkAttrs)
        .run()
    }

    setOpen(false)
  }

  const linkLabel = t('richText.insert.link', 'Link')

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <Toggle
                  type="button"
                  size={size}
                  variant={variant}
                  pressed={editor.isActive('link')}
                  disabled={editor.isActive('codeBlock')}
                  aria-label={linkLabel}
                  className="h-8 min-w-8 px-2 text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                />
              }
            >
              <Link2 className="size-4" aria-hidden="true" />
            </PopoverTrigger>
          }
        />
        <TooltipContent>
          <span>{linkLabel}</span>
        </TooltipContent>
      </Tooltip>
      <PopoverContent align="start" className="w-80 p-4">
        <LinkEditBlock
          key={initialState.session}
          defaultUrl={initialState.url}
          defaultText={initialState.text}
          defaultIsNewTab={initialState.isNewTab}
          onSave={handleSetLink}
        />
      </PopoverContent>
    </Popover>
  )
}
