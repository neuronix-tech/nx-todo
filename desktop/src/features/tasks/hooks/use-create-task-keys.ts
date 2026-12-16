import type { KeyboardEvent } from "react"

interface CreateTaskKeys {
  onCreate: (startAnother: boolean) => void
  onToggleExpanded?: () => void
  onChooseApps: () => void
}

export function useCreateTaskKeys({
  onCreate,
  onToggleExpanded,
  onChooseApps,
}: CreateTaskKeys) {
  return function handleKeyDownCapture(event: KeyboardEvent<HTMLFormElement>) {
    if (!event.metaKey) return
    const key = event.key.toLowerCase()
    let action: (() => void) | undefined
    if (key === "enter") action = () => onCreate(event.shiftKey)
    else if (event.shiftKey && key === "e") action = onToggleExpanded
    else if (event.shiftKey && key === "a") action = onChooseApps
    if (!action) return
    event.preventDefault()
    event.stopPropagation()
    action()
  }
}
