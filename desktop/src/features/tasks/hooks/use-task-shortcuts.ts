import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { appResources } from "@/features/resources/utils/app-resources"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { useSchedule } from "@/features/integrations/hooks/use-schedule"
import { useAttachStore } from "@/features/integrations/store/attach-store"
import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { useCurrentTask } from "@/features/navigation/hooks/use-current-task"
import { useConfirmDeleteTask } from "@/features/tasks/hooks/use-confirm-delete-task"
import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { findNeighbor } from "@/features/tasks/utils/find-neighbor"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

export function useTaskShortcuts() {
  const { focusedTaskId, columns, focusTask } = useTaskFocusStore()
  const { openTask, closeTask } = useOpenTask()
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)
  const openAttach = useAttachStore((state) => state.openAttach)
  const task = useCurrentTask()
  const schedule = useSchedule()
  const askToDelete = useConfirmDeleteTask()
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
          const [resource] = appResources(task.resources)
          if (resource) openResource(resource.id)
        },
        openLinks: () => openAll(task.id),
        setStatus: () => openQuickPicker(task.id, "status"),
        setPriority: () => openQuickPicker(task.id, "priority"),
        setTags: () => openQuickPicker(task.id, "tags"),
        setProject: () => openQuickPicker(task.id, "project"),
        setDueDate: () => openQuickPicker(task.id, "dueDate"),
        setBlockers: () => openQuickPicker(task.id, "blockers"),
        setAlarm: () => openQuickPicker(task.id, "alarm"),
        mergeTask: () => openQuickPicker(task.id, "merge"),
        attachLink: () => openAttach(task.id),
        scheduleTask: () => schedule.open(task),
        deleteTask: () =>
          askToDelete(task, () => {
            closeTask()
            moveFocus("ArrowDown")
          }),
      }
    : {}

  return { actions, moveFocus }
}
