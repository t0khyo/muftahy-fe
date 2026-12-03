import * as React from 'react'
import type { Editor } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import { Minus, Quote, Redo2, Undo2 } from 'lucide-react'
import { Separator } from '@workspace/ui/components/separator'
import { LinkEditPopover } from '../link/link-edit-popover'
import { ToolbarButton } from '../toolbar-button'
import { getShortcutKey } from '../../utils'

export interface InsertSectionProps {
  editor: Editor
}

export function InsertSection({ editor }: InsertSectionProps) {
  const { t } = useTranslation('admin')

  const quoteLabel = t('richText.insert.blockquote', 'Quote')
  const dividerLabel = t('richText.insert.divider', 'Divider')
  const undoLabel = t('richText.history.undo', 'Undo')
  const redoLabel = t('richText.history.redo', 'Redo')

  const mod = getShortcutKey('mod').symbol
  const alt = getShortcutKey('alt').symbol
  const shift = getShortcutKey('shift').symbol

  return (
    <>
      <LinkEditPopover editor={editor} />

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        disabled={!editor.can().chain().focus().toggleBlockquote().run()}
        isActive={editor.isActive('blockquote')}
        tooltip={`${quoteLabel} (${mod} ${shift} B)`}
        aria-label={quoteLabel}
      >
        <Quote className="size-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        disabled={!editor.can().chain().focus().setHorizontalRule().run()}
        isActive={false}
        tooltip={`${dividerLabel} (${mod} ${alt} -)`}
        aria-label={dividerLabel}
      >
        <Minus className="size-4" aria-hidden="true" />
      </ToolbarButton>

      <Separator orientation="vertical" className="mx-1.5 h-5" />

      <ToolbarButton
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().chain().focus().undo().run()}
        isActive={false}
        tooltip={`${undoLabel} (${mod} Z)`}
        aria-label={undoLabel}
      >
        <Undo2 className="size-4" aria-hidden="true" />
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().chain().focus().redo().run()}
        isActive={false}
        tooltip={`${redoLabel} (${mod} ${shift} Z)`}
        aria-label={redoLabel}
      >
        <Redo2 className="size-4" aria-hidden="true" />
      </ToolbarButton>
    </>
  )
}
