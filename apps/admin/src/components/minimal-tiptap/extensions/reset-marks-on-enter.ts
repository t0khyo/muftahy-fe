import { Extension } from '@tiptap/react'

export const ResetMarksOnEnter = Extension.create({
  name: 'resetMarksOnEnter',

  addKeyboardShortcuts() {
    return {
      Enter: () => {
        if (
          this.editor.isActive('bold') ||
          this.editor.isActive('italic') ||
          this.editor.isActive('strike') ||
          this.editor.isActive('underline') ||
          this.editor.isActive('code')
        ) {
          this.editor.commands.splitBlock({ keepMarks: false })
          return true
        }
        return false
      },
    }
  },
})
