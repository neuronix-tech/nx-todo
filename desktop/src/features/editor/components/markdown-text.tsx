import { EditorContent, useEditor } from "@tiptap/react"

import { editorExtensions } from "@/features/editor/extensions/editor-extensions"

interface MarkdownTextProps {
  taskId: string
  text: string
}

export function MarkdownText({ taskId, text }: MarkdownTextProps) {
  const editor = useEditor(
    {
      extensions: editorExtensions({ taskId, placeholder: "" }),
      content: text,
      contentType: "markdown",
      editable: false,
      editorProps: { attributes: { class: "markdown text-xs/relaxed!" } },
    },
    [taskId, text]
  )

  return <EditorContent editor={editor} />
}
