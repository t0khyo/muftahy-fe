import * as React from 'react'
import { useEditor, type Editor, type UseEditorOptions } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { Placeholder, Selection } from '@tiptap/extensions'
import { cn } from '@workspace/ui/lib/utils'
import { UnsetAllMarks } from '../extensions/unset-all-marks'
import { ResetMarksOnEnter } from '../extensions/reset-marks-on-enter'
import { useThrottle } from './use-throttle'
import { getOutput } from '../utils'

export interface UseMinimalTiptapEditorProps extends Omit<
  UseEditorOptions,
  'extensions' | 'content' | 'onUpdate' | 'onBlur'
> {
  id?: string
  ariaLabelledBy?: string
  ariaLabel?: string
  dir?: 'ltr' | 'rtl'
  lang?: 'en' | 'ar'
  value?: string
  placeholder?: string
  disabled?: boolean
  throttleDelay?: number
  editorClassName?: string
  onUpdate?: (value: string) => void
  onBlur?: (value: string) => void
}

export function useMinimalTiptapEditor({
  id,
  ariaLabelledBy,
  ariaLabel,
  dir = 'ltr',
  lang = 'en',
  value = '',
  placeholder = '',
  disabled = false,
  throttleDelay = 0,
  editorClassName,
  onUpdate,
  onBlur,
  ...props
}: UseMinimalTiptapEditorProps): Editor | null {
  const onUpdateRef = React.useRef(onUpdate)
  const onBlurRef = React.useRef(onBlur)
  const lastExternalValueRef = React.useRef(value)

  React.useEffect(() => {
    onUpdateRef.current = onUpdate
  }, [onUpdate])

  React.useEffect(() => {
    onBlurRef.current = onBlur
  }, [onBlur])

  const throttledEmitUpdate = useThrottle((nextValue: string) => {
    onUpdateRef.current?.(nextValue)
  }, throttleDelay)

  const handleUpdate = React.useCallback(
    (editor: Editor) => {
      const nextValue = getOutput(editor)
      lastExternalValueRef.current = nextValue
      throttledEmitUpdate(nextValue)
    },
    [throttledEmitUpdate],
  )

  const handleBlur = React.useCallback((editor: Editor) => {
    onBlurRef.current?.(getOutput(editor))
  }, [])

  const extensions = React.useMemo(
    () => [
      StarterKit.configure({
        heading: {
          levels: [2, 3, 4],
          HTMLAttributes: { class: 'heading-node' },
        },
        bulletList: {
          HTMLAttributes: { class: 'list-node' },
        },
        orderedList: {
          HTMLAttributes: { class: 'list-node' },
        },
        paragraph: {
          HTMLAttributes: { class: 'text-node' },
        },
        blockquote: {
          HTMLAttributes: { class: 'blockquote-node' },
        },
        code: {
          HTMLAttributes: { class: 'inline-code' },
        },
        codeBlock: false,
        horizontalRule: {
          HTMLAttributes: { class: 'divider-node' },
        },
        link: {
          openOnClick: false,
          enableClickSelection: true,
          autolink: true,
          defaultProtocol: 'https',
          HTMLAttributes: {
            class: 'link',
            rel: 'noopener noreferrer',
          },
        },
      }),
      Placeholder.configure({
        placeholder: '',
      }),
      Selection,
      UnsetAllMarks,
      ResetMarksOnEnter,
    ],
    [],
  )

  const editorAttributes = React.useMemo(() => {
    const attrs: Record<string, string> = {
      autocomplete: 'off',
      autocorrect: 'off',
      autocapitalize: 'off',
      dir,
      lang,
      role: 'textbox',
      'aria-multiline': 'true',
      class: cn('focus:outline-hidden', editorClassName),
    }

    if (id) attrs.id = id
    if (ariaLabelledBy) attrs['aria-labelledby'] = ariaLabelledBy
    if (ariaLabel) attrs['aria-label'] = ariaLabel

    return attrs
  }, [id, dir, lang, ariaLabelledBy, ariaLabel, editorClassName])

  const editor = useEditor({
    immediatelyRender: true,
    shouldRerenderOnTransaction: true,
    editable: !disabled,
    content: value || '',
    extensions,
    editorProps: {
      attributes: editorAttributes,
    },
    onUpdate: ({ editor: activeEditor }) => handleUpdate(activeEditor),
    onBlur: ({ editor: activeEditor }) => handleBlur(activeEditor),
    ...props,
  })

  const prevAttributesRef = React.useRef(editorAttributes)

  React.useEffect(() => {
    if (!editor || editor.isDestroyed) return
    if (prevAttributesRef.current === editorAttributes) return
    prevAttributesRef.current = editorAttributes
    editor.setOptions({
      editorProps: {
        attributes: editorAttributes,
      },
    })
  }, [editor, editorAttributes])

  React.useEffect(() => {
    if (!editor || editor.isDestroyed) return
    const placeholderExt = editor.extensionManager.extensions.find(
      (ext) => ext.name === 'placeholder',
    )
    if (placeholderExt && placeholderExt.options.placeholder !== placeholder) {
      placeholderExt.options.placeholder = placeholder
      editor.view.dispatch(editor.state.tr)
    }
  }, [editor, placeholder])

  React.useEffect(() => {
    if (!editor || editor.isDestroyed) return
    editor.setEditable(!disabled)
  }, [editor, disabled])

  React.useEffect(() => {
    if (!editor || editor.isDestroyed) return
    if (value === lastExternalValueRef.current) return
    lastExternalValueRef.current = value
    if (value !== getOutput(editor)) {
      editor.commands.setContent(value || '', { emitUpdate: false })
    }
  }, [editor, value])

  return editor
}
