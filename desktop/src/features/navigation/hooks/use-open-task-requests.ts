import { useEffect } from "react"
import { listen } from "@tauri-apps/api/event"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"

const OPEN_TASK_EVENT = "open-task"

export function useOpenTaskRequests() {
  const openTask = useTaskDialogStore((state) => state.openTask)

  useEffect(() => {
    const subscription = listen<string>(OPEN_TASK_EVENT, (event) =>
      openTask(event.payload)
    )
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [openTask])
}
