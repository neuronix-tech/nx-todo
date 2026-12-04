import { useEffect, useRef } from "react"
import type { Editor } from "@tiptap/react"

const SAVE_DELAY_MS = 500

interface EditorDraft {
  value: string
  isSaving: boolean
  onSave: (markdown: string) => void
}

export function useEditorDraft(editor: Editor, draft: EditorDraft) {
  const latest = useRef(draft)
  const loaded = useRef({ source: draft.value, markdown: "" })
  const saved = useRef(draft.value)
  const isEdited = useRef(false)

  useEffect(() => {
    latest.current = draft
  })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    loaded.current.markdown = editor.getMarkdown().trimEnd()

    function save(): boolean {
      clearTimeout(timer)
      if (!isEdited.current) return false
      isEdited.current = false
      const markdown = editor.getMarkdown().trimEnd()
      const isOriginal = markdown === loaded.current.markdown
      const result = isOriginal ? loaded.current.source : markdown
      if (result === saved.current) return false
      saved.current = result
      latest.current.onSave(result)
      return true
    }

    function handleUpdate() {
      isEdited.current = true
      clearTimeout(timer)
      timer = setTimeout(save, SAVE_DELAY_MS)
    }

    function handleBlur() {
      if (!save()) showLatest(editor)
    }

    editor.on("update", handleUpdate)
    editor.on("blur", handleBlur)
    return () => {
      save()
      editor.off("update", handleUpdate)
      editor.off("blur", handleBlur)
    }
  }, [editor])

  function showLatest(target: Editor) {
    const { value, isSaving } = latest.current
    if (value === saved.current || isSaving || isEdited.current) return
    target.commands.setContent(value, {
      contentType: "markdown",
      emitUpdate: false,
    })
    saved.current = value
    loaded.current = {
      source: value,
      markdown: target.getMarkdown().trimEnd(),
    }
  }

  useEffect(() => {
    if (!editor.isFocused) showLatest(editor)
  }, [editor, draft.value, draft.isSaving])
}
