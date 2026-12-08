import type { KeyboardEvent } from "react"

interface CreateTaskKeys {
  onCreate: (startAnother: boolean) => void
  onToggleExpanded?: () => void
}

export function useCreateTaskKeys({
  onCreate,
  onToggleExpanded,
}: CreateTaskKeys) {
  return function handleKeyDownCapture(event: KeyboardEvent<HTMLFormElement>) {
    if (!event.metaKey) return
    const key = event.key.toLowerCase()
    let action: (() => void) | undefined
    if (key === "enter") action = () => onCreate(event.shiftKey)
    else if (event.shiftKey && key === "e") action = onToggleExpanded
    if (!action) return
    event.preventDefault()
    event.stopPropagation()
    action()
  }
}
