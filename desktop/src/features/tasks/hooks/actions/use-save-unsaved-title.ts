import { useEffect } from "react"

import { changeTasks } from "@/features/tasks/services/change-tasks"
import { useUnsavedTitleStore } from "@/features/tasks/store/unsaved-title-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

export function useSaveUnsavedTitle() {
  const { mutate } = useDesktopMutation(
    ({ taskId, title }: { taskId: string; title: string }) =>
      changeTasks([taskId], { field: "title", value: title })
  )

  useEffect(() => {
    const { unsaved, forget } = useUnsavedTitleStore.getState()
    if (!unsaved) return
    forget()
    if (unsaved.title.trim()) mutate(unsaved)
  }, [mutate])
}
