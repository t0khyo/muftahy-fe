import './minimal-tiptap.css'
import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { EditorContent, EditorContext } from '@tiptap/react'
import { Separator } from '@workspace/ui/components/separator'
import { TooltipProvider } from '@workspace/ui/components/tooltip'
import { cn } from '@workspace/ui/lib/utils'
import type { MinimalTiptapEditorProps } from './types'
import { useMinimalTiptapEditor } from './hooks/use-minimal-tiptap'
import { HeadingSection } from './components/section/heading-section'
import { TextStyleSection } from './components/section/text-style-section'
import { ListSection } from './components/section/list-section'
import { InsertSection } from './components/section/insert-section'
import { LinkBubbleMenu } from './components/bubble-menu/link-bubble-menu'

export function MinimalTiptapEditor({
  id,
  ariaLabelledBy,
  ariaLabel,
  dir = 'ltr',
  lang = 'en',
  value,
  onChange,
  onBlur,
  placeholder,
  disabled = false,
  throttleDelay = 0,
  className,
  editorClassName,
  editorContentClassName,
}: MinimalTiptapEditorProps) {
  const { t } = useTranslation('admin')
  const editor = useMinimalTiptapEditor({
    id,
    ariaLabelledBy,
    ariaLabel,
    dir,
    lang,
    value,
    onUpdate: onChange,
    onBlur,
    placeholder,
    disabled,
    throttleDelay,
    editorClassName,
  })

  const contextValue = React.useMemo(() => ({ editor }), [editor])

  if (!editor) {
    return null
  }

  return (
    <EditorContext.Provider value={contextValue}>
      <div
        className={cn(
          'minimal-tiptap-editor flex flex-col overflow-hidden rounded-lg border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
          disabled && 'pointer-events-none opacity-50',
          className,
        )}
      >
        <TooltipProvider>
          <div
            role="toolbar"
            aria-label={t('richText.toolbarLabel', 'Formatting toolbar')}
            className="flex shrink-0 overflow-x-auto border-b border-border bg-muted/30 p-1.5"
          >
            <div className="flex w-max items-center gap-0.5">
              <HeadingSection editor={editor} />

              <Separator orientation="vertical" className="mx-1.5 h-5" />

              <TextStyleSection editor={editor} />

              <Separator orientation="vertical" className="mx-1.5 h-5" />

              <ListSection editor={editor} />

              <Separator orientation="vertical" className="mx-1.5 h-5" />

              <InsertSection editor={editor} />
            </div>
          </div>
        </TooltipProvider>

        <div
          className="cursor-text px-3 py-2.5"
          onClick={() => {
            if (!editor.isFocused && !disabled) {
              editor.commands.focus()
            }
          }}
        >
          <EditorContent
            editor={editor}
            className={cn('w-full', editorContentClassName)}
          />
        </div>

        <LinkBubbleMenu editor={editor} />
      </div>
    </EditorContext.Provider>
  )
}
