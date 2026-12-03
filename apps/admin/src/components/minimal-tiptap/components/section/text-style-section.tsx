import * as React from 'react'
import type { Editor } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import {
  Bold,
  ChevronDown,
  Code,
  Italic,
  MoreHorizontal,
  RemoveFormatting,
  Strikethrough,
  Underline,
} from 'lucide-react'
import type { FormatAction } from '../../types'
import { ToolbarSection } from '../toolbar-section'

export interface TextStyleSectionProps {
  editor: Editor
}

export function TextStyleSection({ editor }: TextStyleSectionProps) {
  const { t } = useTranslation('admin')

  const actions = React.useMemo<FormatAction[]>(
    () => [
      {
        value: 'bold',
        label: t('richText.formatting.bold', 'Bold'),
        icon: <Bold className="size-4" aria-hidden="true" />,
        action: (ed) => ed.chain().focus().toggleBold().run(),
        isActive: (ed) => ed.isActive('bold'),
        canExecute: (ed) =>
          ed.can().chain().focus().toggleBold().run() && !ed.isActive('codeBlock'),
        shortcuts: ['mod', 'B'],
      },
      {
        value: 'italic',
        label: t('richText.formatting.italic', 'Italic'),
        icon: <Italic className="size-4" aria-hidden="true" />,
        action: (ed) => ed.chain().focus().toggleItalic().run(),
        isActive: (ed) => ed.isActive('italic'),
        canExecute: (ed) =>
          ed.can().chain().focus().toggleItalic().run() && !ed.isActive('codeBlock'),
        shortcuts: ['mod', 'I'],
      },
      {
        value: 'underline',
        label: t('richText.formatting.underline', 'Underline'),
        icon: <Underline className="size-4" aria-hidden="true" />,
        action: (ed) => ed.chain().focus().toggleUnderline().run(),
        isActive: (ed) => ed.isActive('underline'),
        canExecute: (ed) =>
          ed.can().chain().focus().toggleUnderline().run() && !ed.isActive('codeBlock'),
        shortcuts: ['mod', 'U'],
      },
      {
        value: 'strikethrough',
        label: t('richText.formatting.strikethrough', 'Strikethrough'),
        icon: <Strikethrough className="size-4" aria-hidden="true" />,
        action: (ed) => ed.chain().focus().toggleStrike().run(),
        isActive: (ed) => ed.isActive('strike'),
        canExecute: (ed) =>
          ed.can().chain().focus().toggleStrike().run() && !ed.isActive('codeBlock'),
        shortcuts: ['mod', 'shift', 'S'],
      },
      {
        value: 'code',
        label: t('richText.formatting.code', 'Inline code'),
        icon: <Code className="size-4" aria-hidden="true" />,
        action: (ed) => ed.chain().focus().toggleCode().run(),
        isActive: (ed) => ed.isActive('code'),
        canExecute: (ed) =>
          ed.can().chain().focus().toggleCode().run() && !ed.isActive('codeBlock'),
        shortcuts: ['mod', 'E'],
      },
      {
        value: 'clearFormatting',
        label: t('richText.formatting.clearFormatting', 'Clear formatting'),
        icon: <RemoveFormatting className="size-4" aria-hidden="true" />,
        action: (ed) => ed.chain().focus().unsetAllMarks().run(),
        isActive: () => false,
        canExecute: (ed) =>
          ed.can().chain().focus().unsetAllMarks().run() && !ed.isActive('codeBlock'),
        shortcuts: ['mod', '\\'],
      },
    ],
    [t],
  )

  return (
    <ToolbarSection
      editor={editor}
      actions={actions}
      mainActionCount={3}
      dropdownIcon={
        <>
          <MoreHorizontal className="size-4" aria-hidden="true" />
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </>
      }
      dropdownTooltip={t('richText.formatting.more', 'More formatting')}
      dropdownClassName="w-12"
      size="sm"
    />
  )
}
