import { useEffect, useState } from "react"

import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { saveCaptureShortcut } from "@/features/preferences/services/save-capture-shortcut"
import { readShortcut } from "@/features/preferences/utils/read-shortcut"
import { shortcutSymbols } from "@/features/preferences/utils/shortcut-symbols"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { successToast } from "@/components/feedback/form-toast"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

export function ShortcutRecorder() {
  const [isRecording, setRecording] = useState(false)
  const { data: preferences } = usePreferences()
  const { mutate } = useDesktopMutation(saveCaptureShortcut, {
    onSuccess: () => successToast("Shortcut saved."),
  })

  useEffect(() => {
    if (!isRecording) return
    const handleKeyDown = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()
      const shortcut = readShortcut(event)
      if (event.key === "Escape") setRecording(false)
      else if (shortcut) {
        setRecording(false)
        mutate(shortcut)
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
  }, [isRecording, mutate])

  return (
    <Button
      variant="outline"
      aria-label="Quick capture shortcut"
      onClick={() => setRecording(true)}
    >
      {isRecording ? (
        "Press the keys..."
      ) : (
        <KbdGroup>
          {shortcutSymbols(preferences?.captureShortcut ?? "").map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </KbdGroup>
      )}
    </Button>
  )
}
