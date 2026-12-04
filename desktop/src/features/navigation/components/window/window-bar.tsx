import { useNavigate } from "react-router"

import { useHistoryPosition } from "@/features/navigation/hooks/use-history-position"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { keepFocus } from "@/lib/pointer/keep-focus"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react"

export function WindowBar() {
  const { canGoBack, canGoForward } = useHistoryPosition()
  const backKeys = useShortcutLabel("goBack")
  const forwardKeys = useShortcutLabel("goForward")
  const navigate = useNavigate()

  return (
    <div
      data-tauri-drag-region
      className="fixed top-0 left-0 z-20 flex h-10 w-(--sidebar-width) items-center pr-2 pl-21"
    >
      <img src="/logo.png" alt="" className="pointer-events-none size-5" />
      <span className="pointer-events-none mr-1.5 ml-1.5 text-sm font-semibold tracking-tight">
        nx-todo
      </span>
      <Hint label="Toggle sidebar" shortcut="[">
        <SidebarTrigger aria-label="Toggle sidebar" onMouseDown={keepFocus} />
      </Hint>
      <Hint
        label={canGoBack ? "Go back" : "There is no previous page"}
        shortcut={canGoBack ? backKeys : undefined}
      >
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Go back"
          aria-disabled={!canGoBack}
          className="ml-auto aria-disabled:opacity-40"
          onMouseDown={keepFocus}
          onClick={canGoBack ? () => void navigate(-1) : undefined}
        >
          <IconArrowLeft />
        </Button>
      </Hint>
      <Hint
        label={canGoForward ? "Go forward" : "There is no next page"}
        shortcut={canGoForward ? forwardKeys : undefined}
      >
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Go forward"
          aria-disabled={!canGoForward}
          className="aria-disabled:opacity-40"
          onMouseDown={keepFocus}
          onClick={canGoForward ? () => void navigate(1) : undefined}
        >
          <IconArrowRight />
        </Button>
      </Hint>
    </div>
  )
}
