import { useEditor, type UseEditorOptions } from "@tiptap/react"

import { editorExtensions } from "@/features/editor/extensions/editor-extensions"

interface MarkdownEditorOptions {
  taskId: string
  label: string
  placeholder: string
  value: string
  onUpdate?: UseEditorOptions["onUpdate"]
}

export function useMarkdownEditor({
  taskId,
  label,
  placeholder,
  value,
  onUpdate,
}: MarkdownEditorOptions) {
  return useEditor({
    extensions: editorExtensions({ taskId, placeholder }),
    content: value,
    contentType: "markdown",
    shouldRerenderOnTransaction: false,
    onUpdate,
    editorProps: {
      attributes: {
        "aria-label": label,
        "aria-multiline": "true",
        role: "textbox",
        autocorrect: "off",
        class: "markdown",
      },
    },
  })
}
