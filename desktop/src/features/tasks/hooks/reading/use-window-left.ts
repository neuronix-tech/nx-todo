import { useEffect, useEffectEvent } from "react"
import { getCurrentWindow } from "@tauri-apps/api/window"

export function useWindowLeft(onLeave: () => void) {
  const leave = useEffectEvent(onLeave)

  useEffect(() => {
    const subscription = getCurrentWindow().onFocusChanged(({ payload }) => {
      if (!payload) leave()
    })
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [])
}
