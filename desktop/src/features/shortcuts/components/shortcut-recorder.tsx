import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { ShortcutKeys } from "@/features/shortcuts/components/shortcut-keys"

interface ShortcutRecorderProps {
  label: string
  keys: string
  readKeys: (event: KeyboardEvent) => string | null
  onRecord: (keys: string) => void
  listenOutside?: (onPressed: (keys: string) => void) => () => void
}

export function ShortcutRecorder({
  label,
  keys,
  readKeys,
  onRecord,
  listenOutside,
}: ShortcutRecorderProps) {
  const [isRecording, setRecording] = useState(false)
  const latest = useRef({ readKeys, onRecord, listenOutside })

  useEffect(() => {
    latest.current = { readKeys, onRecord, listenOutside }
  })

  useEffect(() => {
    if (!isRecording) return
    const record = (pressed: string) => {
      setRecording(false)
      latest.current.onRecord(pressed)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()
      const pressed = latest.current.readKeys(event)
      if (event.key === "Escape") setRecording(false)
      else if (pressed) record(pressed)
    }
    const cancel = () => setRecording(false)
    const stopListening = latest.current.listenOutside?.(record)
    window.addEventListener("keydown", handleKeyDown, { capture: true })
    window.addEventListener("pointerdown", cancel)
    window.addEventListener("blur", cancel)
    return () => {
      stopListening?.()
      window.removeEventListener("keydown", handleKeyDown, { capture: true })
      window.removeEventListener("pointerdown", cancel)
      window.removeEventListener("blur", cancel)
    }
  }, [isRecording])

  return (
    <Button
      variant="outline"
      aria-label={`Change shortcut: ${label}`}
      onClick={() => setRecording(true)}
    >
      {isRecording ? "Press the keys..." : <ShortcutKeys keys={keys} />}
    </Button>
  )
}
