import { closePanel } from "@/features/panels/services/close-panel"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconFocus2, IconX } from "@tabler/icons-react"

export function FocusHeader() {
  function handleClose() {
    void closePanel()
  }

  return (
    <div className="flex items-center justify-between gap-2 px-4 pt-3">
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <IconFocus2 className="size-3.5" />
        Focus list
      </span>
      <Hint label="Close list" shortcut="Esc">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Close list"
          onClick={handleClose}
        >
          <IconX />
        </Button>
      </Hint>
    </div>
  )
}
