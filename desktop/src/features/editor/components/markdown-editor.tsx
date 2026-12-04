import { EditorContent, useEditor } from "@tiptap/react"

import { editorExtensions } from "@/features/editor/extensions/editor-extensions"
import { useEditorDraft } from "@/features/editor/hooks/use-editor-draft"

import { SelectionMenu } from "@/features/editor/components/menus/selection-menu"
import { TableMenu } from "@/features/editor/components/menus/table-menu"

interface MarkdownEditorProps {
  taskId: string
  label: string
  placeholder: string
  value: string
  isSaving: boolean
  hasFailed: boolean
  onSave: (markdown: string) => void
  onLeave: () => void
}

export function MarkdownEditor({
  taskId,
  label,
  placeholder,
  value,
  isSaving,
  hasFailed,
  onSave,
  onLeave,
}: MarkdownEditorProps) {
  const editor = useEditor({
    extensions: editorExtensions({ taskId, placeholder }),
    content: value,
    contentType: "markdown",
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        "aria-label": label,
        "aria-multiline": "true",
        role: "textbox",
        class: "markdown",
      },
    },
  })
  useEditorDraft(editor, { value, isSaving, hasFailed, onSave, onLeave })

  return (
    <>
      <EditorContent editor={editor} />
      <SelectionMenu editor={editor} />
      <TableMenu editor={editor} />
    </>
  )
}
