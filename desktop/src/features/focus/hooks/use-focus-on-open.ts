import { useEffect } from "react"
import type { Editor } from "@tiptap/react"
import { listen } from "@tauri-apps/api/event"

import { endOfText } from "@/features/focus/utils/end-of-text"

const FOCUS_OPENED_EVENT = "focus-opened"

export function useFocusOnOpen(editor: Editor) {
  useEffect(() => {
    const { view, state } = editor
    view.dispatch(state.tr.setSelection(endOfText(state.doc)))
    view.focus()
    view.dispatch(view.state.tr.scrollIntoView())
    const subscription = listen(FOCUS_OPENED_EVENT, () => editor.view.focus())
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [editor])
}
