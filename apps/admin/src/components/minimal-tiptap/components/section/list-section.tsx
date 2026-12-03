import * as React from 'react'
import type { Editor } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import { List, ListOrdered } from 'lucide-react'
import type { FormatAction } from '../../types'
import { ToolbarSection } from '../toolbar-section'

export interface ListSectionProps {
  editor: Editor
}

export function ListSection({ editor }: ListSectionProps) {
  const { t } = useTranslation('admin')

  const actions = React.useMemo<FormatAction[]>(
    () => [
      {
        value: 'bulletList',
        label: t('richText.lists.bulletList', 'Bullet list'),
        icon: <List className="size-4" aria-hidden="true" />,
        action: (ed) => ed.chain().focus().toggleBulletList().run(),
        isActive: (ed) => ed.isActive('bulletList'),
        canExecute: (ed) => ed.can().chain().focus().toggleBulletList().run(),
        shortcuts: ['mod', 'shift', '8'],
      },
      {
        value: 'orderedList',
        label: t('richText.lists.orderedList', 'Numbered list'),
        icon: <ListOrdered className="size-4" aria-hidden="true" />,
        action: (ed) => ed.chain().focus().toggleOrderedList().run(),
        isActive: (ed) => ed.isActive('orderedList'),
        canExecute: (ed) => ed.can().chain().focus().toggleOrderedList().run(),
        shortcuts: ['mod', 'shift', '7'],
      },
    ],
    [t],
  )

  return (
    <ToolbarSection
      editor={editor}
      actions={actions}
      mainActionCount={2}
      dropdownTooltip={t('richText.lists.label', 'Lists')}
      size="sm"
    />
  )
}
