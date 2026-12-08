import { useEffect, useRef } from "react"
import type { Editor } from "@tiptap/react"

import { trimEmptyEnd } from "@/features/editor/utils/trim-empty-end"

const SAVE_DELAY_MS = 500

interface EditorDraft {
  value: string
  isSaving: boolean
  hasFailed: boolean
  onSave: (markdown: string) => void
  onLeave: () => void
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
    loaded.current.markdown = trimEmptyEnd(editor.getMarkdown())

    function save(): boolean {
      clearTimeout(timer)
      const { hasFailed } = latest.current
      if (!isEdited.current && !hasFailed) return false
      isEdited.current = false
      const markdown = trimEmptyEnd(editor.getMarkdown())
      const isOriginal = markdown === loaded.current.markdown
      const result = isOriginal ? loaded.current.source : markdown
      if (result === saved.current && !hasFailed) return false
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
      latest.current.onLeave()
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
    const { value, isSaving, hasFailed } = latest.current
    const isPending = isSaving || hasFailed || isEdited.current
    if (value === saved.current || isPending) return
    target.commands.setContent(value, {
      contentType: "markdown",
      emitUpdate: false,
    })
    saved.current = value
    loaded.current = {
      source: value,
      markdown: trimEmptyEnd(target.getMarkdown()),
    }
  }

  useEffect(() => {
    if (!editor.isFocused) showLatest(editor)
  }, [editor, draft.value, draft.isSaving, draft.hasFailed])
}
