import { useEffect, useRef, useState } from "react"

const SAVE_DELAY_MS = 600

export function useDraftValue(saved: string, onSave: (value: string) => void) {
  const [draft, setDraft] = useState<string | null>(null)
  const pending = useRef<{ value: string | null; save: typeof onSave }>({
    value: null,
    save: onSave,
  })

  useEffect(() => {
    pending.current = { value: draft, save: onSave }
  })

  function flush() {
    const { value, save } = pending.current
    if (value !== null && value !== saved) save(value)
    pending.current.value = null
    setDraft(null)
  }

  useEffect(() => {
    if (draft === null || draft === saved) return
    const timer = setTimeout(() => pending.current.save(draft), SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [draft, saved])

  useEffect(() => {
    const latest = pending
    return () => {
      const { value, save } = latest.current
      if (value !== null) save(value)
    }
  }, [])

  return { value: draft ?? saved, setValue: setDraft, flush }
}
