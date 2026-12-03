import type * as React from 'react'
import type { Editor } from '@tiptap/react'
import type { EditorState } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

export interface LinkProps {
  url: string
  text?: string
  openInNewTab?: boolean
}

export interface ShouldShowProps {
  editor: Editor
  view: EditorView
  state: EditorState
  oldState?: EditorState
  from: number
  to: number
}

export interface FormatAction {
  value: string
  label: string
  icon?: React.ReactNode
  action: (editor: Editor) => void
  isActive: (editor: Editor) => boolean
  canExecute: (editor: Editor) => boolean
  shortcuts: string[]
}

export interface MinimalTiptapEditorProps {
  id?: string
  ariaLabelledBy?: string
  ariaLabel?: string
  dir?: 'ltr' | 'rtl'
  lang?: 'en' | 'ar'
  value?: string
  onChange?: (value: string) => void
  onBlur?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  throttleDelay?: number
  className?: string
  editorClassName?: string
  editorContentClassName?: string
}
