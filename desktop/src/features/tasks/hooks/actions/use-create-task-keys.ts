import type { KeyboardEvent } from "react"

import { hasOpenPicker } from "@/lib/keyboard/has-open-picker"

interface CreateTaskKeys {
  onCreate: (startAnother: boolean) => void
  onToggleExpanded?: () => void
  onChooseApps: () => void
}

function isInAnotherForm({ target, currentTarget }: KeyboardEvent<Element>) {
  const form = target instanceof Element ? target.closest("form") : null
  return form !== null && form !== currentTarget
}

export function useCreateTaskKeys({
  onCreate,
  onToggleExpanded,
  onChooseApps,
}: CreateTaskKeys) {
  return function handleKeyDownCapture(event: KeyboardEvent<HTMLFormElement>) {
    if (!event.metaKey || isInAnotherForm(event)) return
    const key = event.key.toLowerCase()
    let action: (() => void) | undefined
    if (key === "enter" && hasOpenPicker(event.currentTarget)) return
    if (key === "enter") action = () => onCreate(event.shiftKey)
    else if (event.shiftKey && key === "e") action = onToggleExpanded
    else if (event.shiftKey && key === "a") action = onChooseApps
    if (!action) return
    event.preventDefault()
    event.stopPropagation()
    if (!event.repeat) action()
  }
}
