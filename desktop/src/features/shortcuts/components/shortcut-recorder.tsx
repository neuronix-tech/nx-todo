import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { ShortcutKeys } from "@/features/shortcuts/components/shortcut-keys"

interface ShortcutRecorderProps {
  label: string
  keys: string
  readKeys: (event: KeyboardEvent) => string | null
  onRecord: (keys: string) => void
}

export function ShortcutRecorder({
  label,
  keys,
  readKeys,
  onRecord,
}: ShortcutRecorderProps) {
  const [isRecording, setRecording] = useState(false)
  const latest = useRef({ readKeys, onRecord })

  useEffect(() => {
    latest.current = { readKeys, onRecord }
  })

  useEffect(() => {
    if (!isRecording) return
    const handleKeyDown = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()
      const pressed = latest.current.readKeys(event)
      if (event.key === "Escape") setRecording(false)
      else if (pressed) {
        setRecording(false)
        latest.current.onRecord(pressed)
      }
    }
    const cancel = () => setRecording(false)
    window.addEventListener("keydown", handleKeyDown, { capture: true })
    window.addEventListener("pointerdown", cancel)
    window.addEventListener("blur", cancel)
    return () => {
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
