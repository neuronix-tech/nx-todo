import { showFocusList } from "@/features/focus/services/show-focus-list"
import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { keySymbols } from "@/features/shortcuts/utils/key-symbols"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { keepFocus } from "@/lib/pointer/keep-focus"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconFocus2 } from "@tabler/icons-react"

export function FocusButton() {
  const { data: preferences } = usePreferences()
  const { mutate: show } = useDesktopMutation(showFocusList)
  const keys = keySymbols(preferences?.focusShortcut ?? "").join("")

  function handleClick() {
    show()
  }

  return (
    <Hint label="Open focus list" shortcut={keys}>
      <Button
        variant="secondary"
        size="sm"
        onMouseDown={keepFocus}
        onClick={handleClick}
      >
        <IconFocus2 data-icon="inline-start" />
        Focus list
      </Button>
    </Hint>
  )
}
