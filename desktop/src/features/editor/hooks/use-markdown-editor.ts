import type { Extensions } from "@tiptap/core"
import { useEditor, type UseEditorOptions } from "@tiptap/react"

import { editorExtensions } from "@/features/editor/extensions/editor-extensions"

interface MarkdownEditorOptions {
  taskId: string
  label: string
  placeholder: string
  value: string
  extensions?: Extensions
  onUpdate?: UseEditorOptions["onUpdate"]
}

export function useMarkdownEditor({
  taskId,
  label,
  placeholder,
  value,
  extensions = [],
  onUpdate,
}: MarkdownEditorOptions) {
  return useEditor({
    extensions: [...editorExtensions({ taskId, placeholder }), ...extensions],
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
