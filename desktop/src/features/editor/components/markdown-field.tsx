import { useImperativeHandle, type Ref } from "react"
import { EditorContent } from "@tiptap/react"

import { useMarkdownEditor } from "@/features/editor/hooks/use-markdown-editor"
import type { MarkdownFieldHandle } from "@/features/editor/types/markdown-field-handle"
import { trimEmptyEnd } from "@/features/editor/utils/trim-empty-end"

import { SelectionMenu } from "@/features/editor/components/menus/selection-menu"
import { TableMenu } from "@/features/editor/components/menus/table-menu"

interface MarkdownFieldProps {
  label: string
  placeholder: string
  value: string
  className?: string
  ref?: Ref<MarkdownFieldHandle>
  onChange: (markdown: string) => void
}

export function MarkdownField({
  label,
  placeholder,
  value,
  className,
  ref,
  onChange,
}: MarkdownFieldProps) {
  const editor = useMarkdownEditor({
    taskId: "",
    label,
    placeholder,
    value,
    onUpdate: ({ editor: current }) =>
      onChange(current.isEmpty ? "" : trimEmptyEnd(current.getMarkdown())),
  })

  useImperativeHandle(
    ref,
    () => ({
      focus: () => editor.commands.focus("end"),
    }),
    [editor]
  )

  return (
    <>
      <EditorContent editor={editor} className={className} />
      <SelectionMenu editor={editor} />
      <TableMenu editor={editor} />
    </>
  )
}
