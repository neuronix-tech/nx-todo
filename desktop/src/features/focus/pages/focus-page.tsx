import { useEffect } from "react"

import { useFocusList } from "@/features/focus/queries/use-focus-list"
import { useClickableHeight } from "@/features/panels/hooks/use-clickable-height"
import { useCloseOnEscape } from "@/features/panels/hooks/use-close-on-escape"

import { FocusEditor } from "@/features/focus/components/editor/focus-editor"
import { FocusError } from "@/features/focus/components/layout/focus-error"
import { FocusHeader } from "@/features/focus/components/layout/focus-header"

export function FocusPage() {
  const { data: text, error, refetch } = useFocusList()
  const isReady = text !== undefined || error !== null
  const card = useClickableHeight(isReady)

  useCloseOnEscape()

  useEffect(() => {
    document.documentElement.dataset.window = "focus"
  }, [])

  function handleRetry() {
    void refetch()
  }

  if (!isReady) return null

  return (
    <main className="p-3">
      <div
        ref={card}
        className="flex max-h-[calc(100dvh-1.5rem)] flex-col rounded-xl border bg-popover text-popover-foreground shadow-lg"
      >
        <FocusHeader />
        {text === undefined ? (
          <FocusError message={error?.message ?? ""} onRetry={handleRetry} />
        ) : (
          <FocusEditor text={text} />
        )}
      </div>
    </main>
  )
}
