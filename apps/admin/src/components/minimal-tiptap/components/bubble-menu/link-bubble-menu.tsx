import * as React from 'react'
import type { Editor } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import type { ShouldShowProps } from '../../types'
import { LinkEditBlock } from '../link/link-edit-block'
import { LinkPopoverBlock } from '../link/link-popover-block'

export interface LinkBubbleMenuProps {
  editor: Editor
}

interface LinkAttributes {
  href: string
  target: string
  text: string
}

export function LinkBubbleMenu({ editor }: LinkBubbleMenuProps) {
  const [showEdit, setShowEdit] = React.useState(false)
  const [linkAttrs, setLinkAttrs] = React.useState<LinkAttributes>({
    href: '',
    target: '',
    text: '',
  })

  React.useEffect(() => {
    const syncLinkState = () => {
      const { from, to } = editor.state.selection
      const attrs = editor.getAttributes('link')
      setLinkAttrs({
        href: typeof attrs.href === 'string' ? attrs.href : '',
        target: typeof attrs.target === 'string' ? attrs.target : '',
        text: editor.state.doc.textBetween(from, to, ' '),
      })
    }

    syncLinkState()
    editor.on('selectionUpdate', syncLinkState)
    editor.on('transaction', syncLinkState)
    return () => {
      editor.off('selectionUpdate', syncLinkState)
      editor.off('transaction', syncLinkState)
    }
  }, [editor])

  const shouldShow = React.useCallback(
    ({ editor: activeEditor, from, to }: ShouldShowProps) => {
      if (from === to) {
        return false
      }
      if (!activeEditor.isEditable || !activeEditor.isActive('link')) {
        return false
      }
      const { href } = activeEditor.getAttributes('link')
      return Boolean(href)
    },
    [],
  )

  const handleSetLink = React.useCallback(
    (url: string, text?: string, openInNewTab?: boolean) => {
      const linkConfig = {
        href: url,
        target: openInNewTab ? '_blank' : null,
        rel: openInNewTab ? 'noopener noreferrer' : null,
      }

      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .insertContent({
          type: 'text',
          text: text || url,
          marks: [{ type: 'link', attrs: linkConfig }],
        })
        .run()

      setShowEdit(false)
    },
    [editor],
  )

  const handleUnsetLink = React.useCallback(() => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
    setShowEdit(false)
  }, [editor])

  return (
    <BubbleMenu
      editor={editor}
      shouldShow={shouldShow}
      options={{
        placement: 'bottom-start',
        onHide: () => setShowEdit(false),
      }}
    >
      {showEdit ? (
        <LinkEditBlock
          key={`${linkAttrs.href}-${linkAttrs.text}`}
          defaultUrl={linkAttrs.href}
          defaultText={linkAttrs.text}
          defaultIsNewTab={linkAttrs.target === '_blank'}
          onSave={handleSetLink}
          className="w-80 rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-md outline-hidden"
        />
      ) : (
        <LinkPopoverBlock
          url={linkAttrs.href}
          onClear={handleUnsetLink}
          onEdit={() => setShowEdit(true)}
        />
      )}
    </BubbleMenu>
  )
}
