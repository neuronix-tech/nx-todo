import { useEffect } from "react"

import { useFocusList } from "@/features/focus/queries/use-focus-list"
import { useClickableHeight } from "@/features/panels/hooks/use-clickable-height"
import { useCloseOnEscape } from "@/features/panels/hooks/use-close-on-escape"

import { FocusEditor } from "@/features/focus/components/editor/focus-editor"
import { FocusFooter } from "@/features/focus/components/layout/focus-footer"
import { FocusHeader } from "@/features/focus/components/layout/focus-header"

export function FocusPage() {
  const { data: text } = useFocusList()
  const card = useClickableHeight(text !== undefined)

  useCloseOnEscape()

  useEffect(() => {
    document.documentElement.dataset.window = "focus"
  }, [])

  if (text === undefined) return null

  return (
    <main className="p-3">
      <div
        ref={card}
        className="flex max-h-[calc(100dvh-1.5rem)] flex-col rounded-xl border bg-popover text-popover-foreground shadow-lg"
      >
        <FocusHeader />
        <FocusEditor text={text} />
        <FocusFooter />
      </div>
    </main>
  )
}
