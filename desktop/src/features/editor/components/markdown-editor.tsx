import { EditorContent } from "@tiptap/react"

import { useEditorDraft } from "@/features/editor/hooks/use-editor-draft"
import { useMarkdownEditor } from "@/features/editor/hooks/use-markdown-editor"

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
  const editor = useMarkdownEditor({ taskId, label, placeholder, value })
  useEditorDraft(editor, { value, isSaving, hasFailed, onSave, onLeave })

  return (
    <>
      <EditorContent editor={editor} />
      <SelectionMenu editor={editor} />
      <TableMenu editor={editor} />
    </>
  )
}
