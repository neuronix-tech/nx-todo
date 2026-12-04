import { useAttachLinkStore } from "@/features/resources/store/attach-link-store"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useDeleteTask } from "@/features/tasks/queries/use-delete-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import {
  findNeighbor,
  isNavigationKey,
} from "@/features/tasks/utils/find-neighbor"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

export function useTaskShortcuts() {
  const { focusedTaskId, columns, focusTask } = useTaskFocusStore()
  const { openTask, openQuickPicker } = useTaskDialogStore()
  const openAttach = useAttachLinkStore((state) => state.openAttach)
  const task = useTask(focusedTaskId)
  const { mutate: remove } = useDeleteTask()
  const { mutate: openResource } = useOpenResource()
  const { mutate: openAll } = useDesktopMutation(openTaskResources)

  function moveFocus(key: string) {
    const next = findNeighbor(columns, focusedTaskId, key)
    focusTask(next)
    document
      .querySelector(`[data-task-id="${next}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }

  function handleTaskKey(event: KeyboardEvent): boolean {
    if (isNavigationKey(event.key)) {
      moveFocus(event.key)
      return true
    }
    if (!task) return false
    const [firstResource] = task.resources
    switch (event.key.toLowerCase()) {
      case "enter":
        if (!event.metaKey) openTask(task.id)
        else if (firstResource) openResource(firstResource.id)
        return true
      case "s":
        openQuickPicker(task.id, "status")
        return true
      case "p":
        openQuickPicker(task.id, "priority")
        return true
      case "t":
        openQuickPicker(task.id, "tags")
        return true
      case "r":
        openQuickPicker(task.id, "project")
        return true
      case "a":
        openAttach(task.id)
        return true
      case "o":
        openAll(task.id)
        return true
      case "backspace":
        moveFocus("ArrowDown")
        remove(task)
        return true
      default:
        return false
    }
  }

  return { handleTaskKey }
}
