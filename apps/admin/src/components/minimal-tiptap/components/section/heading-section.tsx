import * as React from 'react'
import type { Editor } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, Heading } from 'lucide-react'
import { Toggle } from '@workspace/ui/components/toggle'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import { cn } from '@workspace/ui/lib/utils'
import { ShortcutKey } from '../shortcut-key'

type HeadingLevel = 2 | 3 | 4

export interface HeadingSectionProps {
  editor: Editor
}

export function HeadingSection({ editor }: HeadingSectionProps) {
  const { t } = useTranslation('admin')

  const options = React.useMemo(
    () => [
      {
        key: 'paragraph',
        label: t('richText.headings.paragraph', 'Normal text'),
        level: undefined as HeadingLevel | undefined,
        shortcuts: ['mod', 'alt', '0'],
        className: 'text-sm font-normal',
      },
      {
        key: 'h2',
        label: t('richText.headings.h2', 'Heading 2'),
        level: 2 as HeadingLevel,
        shortcuts: ['mod', 'alt', '2'],
        className: 'text-base font-bold',
      },
      {
        key: 'h3',
        label: t('richText.headings.h3', 'Heading 3'),
        level: 3 as HeadingLevel,
        shortcuts: ['mod', 'alt', '3'],
        className: 'text-sm font-semibold',
      },
      {
        key: 'h4',
        label: t('richText.headings.h4', 'Heading 4'),
        level: 4 as HeadingLevel,
        shortcuts: ['mod', 'alt', '4'],
        className: 'text-xs font-semibold',
      },
    ],
    [t],
  )

  const handleSelect = React.useCallback(
    (level?: HeadingLevel) => {
      if (level) {
        editor.chain().focus().toggleHeading({ level }).run()
      } else {
        editor.chain().focus().setParagraph().run()
      }
    },
    [editor],
  )

  const isAnyHeadingActive = editor.isActive('heading')
  const triggerLabel = t('richText.headings.label', 'Text style')

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <Toggle
                  type="button"
                  size="sm"
                  pressed={isAnyHeadingActive}
                  aria-label={triggerLabel}
                  disabled={editor.isActive('codeBlock')}
                  className="h-8 w-12 gap-0.5 px-2 text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                />
              }
            >
              <Heading className="size-4" aria-hidden="true" />
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
          }
        />
        <TooltipContent>
          <span>{triggerLabel}</span>
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" className="w-52">
        {options.map((option) => {
          const active = option.level
            ? editor.isActive('heading', { level: option.level })
            : editor.isActive('paragraph')
          return (
            <DropdownMenuItem
              key={option.key}
              onClick={() => handleSelect(option.level)}
              className={cn('flex items-center justify-between gap-3', {
                'bg-accent text-accent-foreground': active,
              })}
              aria-label={option.label}
            >
              <span className={option.className}>{option.label}</span>
              <ShortcutKey keys={option.shortcuts} />
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
