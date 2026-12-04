import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { useAttachLinkStore } from "@/features/resources/store/attach-link-store"
import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useDeleteTask } from "@/features/tasks/queries/use-delete-task"
import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { findNeighbor } from "@/features/tasks/utils/find-neighbor"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

export function useTaskShortcuts() {
  const { focusedTaskId, columns, focusTask } = useTaskFocusStore()
  const { openTask, closeTask } = useOpenTask()
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)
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

  const actions: Partial<Record<ShortcutAction, () => void>> = task
    ? {
        openTask: () => openTask(task.id),
        openFirstLink: () => {
          const [resource] = task.resources
          if (resource) openResource(resource.id)
        },
        openLinks: () => openAll(task.id),
        setStatus: () => openQuickPicker(task.id, "status"),
        setPriority: () => openQuickPicker(task.id, "priority"),
        setTags: () => openQuickPicker(task.id, "tags"),
        setProject: () => openQuickPicker(task.id, "project"),
        setDueDate: () => openQuickPicker(task.id, "dueDate"),
        setBlockers: () => openQuickPicker(task.id, "blockers"),
        attachLink: () => openAttach(task.id),
        deleteTask: () => {
          closeTask()
          moveFocus("ArrowDown")
          remove(task)
        },
      }
    : {}

  return { actions, moveFocus }
}
