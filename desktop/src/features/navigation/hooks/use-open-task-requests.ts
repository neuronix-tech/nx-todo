import { useEffect } from "react"
import { listen } from "@tauri-apps/api/event"

import { useOpenTask } from "@/features/tasks/hooks/actions/use-open-task"

const OPEN_TASK_EVENT = "open-task"

export function useOpenTaskRequests() {
  const { openTask } = useOpenTask()

  useEffect(() => {
    const subscription = listen<string>(OPEN_TASK_EVENT, (event) =>
      openTask(event.payload)
    )
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [openTask])
}
