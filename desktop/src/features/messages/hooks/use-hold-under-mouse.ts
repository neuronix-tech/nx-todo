import { useEffect } from "react"
import { listen } from "@tauri-apps/api/event"

import { MOUSE_OVER_PANEL_EVENT } from "@/features/messages/constants/message-events"

const VIEWPORT = "[data-slot='toast-viewport']"

export function useHoldUnderMouse() {
  useEffect(() => {
    const subscription = listen<boolean>(
      MOUSE_OVER_PANEL_EVENT,
      ({ payload: isOver }) => {
        document
          .querySelector(VIEWPORT)
          ?.dispatchEvent(
            new MouseEvent(isOver ? "mouseover" : "mouseout", { bubbles: true })
          )
      }
    )
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [])
}
