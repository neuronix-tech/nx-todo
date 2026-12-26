import { useEffect } from "react"
import { listen } from "@tauri-apps/api/event"

import { useOpenDailyPriorities } from "@/features/daily-priorities/hooks/use-open-daily-priorities"

const OPEN_DAILY_PRIORITIES_EVENT = "open-daily-priorities"

export function useOpenDailyPrioritiesRequests() {
  const openDailyPriorities = useOpenDailyPriorities()

  useEffect(() => {
    const subscription = listen(
      OPEN_DAILY_PRIORITIES_EVENT,
      openDailyPriorities
    )
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [openDailyPriorities])
}
