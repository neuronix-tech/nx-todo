import { useEffect, useRef, useState } from "react"

import { useWindowLeft } from "@/features/tasks/hooks/reading/use-window-left"

interface DraftEvents {
  onSave: (value: string) => void
  onLeave: () => void
}

interface Draft extends DraftEvents {
  value: string | null
  saved: string
}

function finish(draft: Draft) {
  if (draft.value === null) return
  const value = draft.value.trim()
  draft.value = null
  if (value && value !== draft.saved) draft.onSave(value)
  draft.onLeave()
}

export function useDraftUntilLeave(
  saved: string,
  { onSave, onLeave }: DraftEvents
) {
  const [value, setValue] = useState<string | null>(null)
  const draft = useRef<Draft>({ value: null, saved, onSave, onLeave })

  useEffect(() => {
    Object.assign(draft.current, { saved, onSave, onLeave })
  })

  useEffect(() => {
    const latest = draft.current
    return () => finish(latest)
  }, [])

  function change(next: string) {
    draft.current.value = next
    setValue(next)
  }

  function leave() {
    finish(draft.current)
    setValue(null)
  }

  useWindowLeft(leave)

  return { value: value ?? saved, setValue: change, leave }
}
