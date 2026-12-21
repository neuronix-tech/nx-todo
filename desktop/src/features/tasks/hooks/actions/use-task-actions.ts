import { useSchedule } from "@/features/integrations/hooks/use-schedule"
import { useAttachStore } from "@/features/integrations/store/attach-store"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { openableResources } from "@/features/resources/utils/app-resources"
import { useConfirmDeleteTask } from "@/features/tasks/hooks/actions/use-confirm-delete-task"
import { useOpenTask } from "@/features/tasks/hooks/actions/use-open-task"
import { usePlaceTasks } from "@/features/tasks/hooks/actions/use-place-tasks"
import {
  useTaskDialogStore,
  type QuickPickerField,
} from "@/features/tasks/store/task-dialog-store"
import { onlyTask } from "@/features/tasks/utils/only-task"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import { useConfirmStore } from "@/store/confirm/confirm-store"
import type { Task } from "@/types/bindings/tasks"

import { errorToast } from "@/components/feedback/form-toast"

const ASK_ABOVE = 10
const SINGLE_FIELDS: Partial<Record<QuickPickerField, string>> = {
  merge: "merge",
}

async function openItemsOf(tasks: Task[]) {
  for (const { id } of tasks) await openTaskResources(id)
}

export function useTaskActions() {
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)
  const openAttach = useAttachStore((state) => state.openAttach)
  const confirm = useConfirmStore((state) => state.confirm)
  const { openTask, closeTask } = useOpenTask()
  const place = usePlaceTasks()
  const schedule = useSchedule()
  const askToDelete = useConfirmDeleteTask()
  const { mutate: openResource } = useOpenResource()
  const { mutate: openItems } = useDesktopMutation(openItemsOf)

  function edit(tasks: Task[], field: QuickPickerField) {
    const single = SINGLE_FIELDS[field]
    const chosen = single ? [onlyTask(tasks, single)] : tasks
    const ids = chosen.filter((task) => task !== null).map(({ id }) => id)
    if (ids.length > 0) openQuickPicker(ids, field)
  }

  function attach(tasks: Task[]) {
    const task = onlyTask(tasks, "link")
    if (task) openAttach(task.id)
  }

  function openSchedule(tasks: Task[]) {
    const task = onlyTask(tasks, "schedule")
    if (task) schedule.open(task)
  }

  function openFirstItem(tasks: Task[]) {
    const task = onlyTask(tasks, "open the first item of")
    const [resource] = openableResources(task?.resources ?? [])
    if (resource) openResource(resource.id)
  }

  function openAllItems(tasks: Task[]) {
    const linked = tasks.filter(
      ({ resources }) => openableResources(resources).length > 0
    )
    if (linked.length === 0) {
      errorToast("Nothing is linked to open.")
    } else if (linked.length <= ASK_ABOVE) {
      openItems(linked)
    } else {
      const items = linked.flatMap(({ resources }) =>
        openableResources(resources)
      )
      confirm({
        title: `Open ${countOf(items.length, "items")}?`,
        description: `They belong to ${linked.length} tasks and open all at once.`,
        confirmLabel: "Open all",
        variant: "default",
        onConfirm: () => openItems(linked),
      })
    }
  }

  return {
    ...place,
    canSchedule: schedule.isConnected,
    open: (task: Task) => openTask(task.id),
    edit,
    attach,
    openSchedule,
    openFirstItem,
    openAllItems,
    remove: (tasks: Task[]) => {
      if (tasks.length > 0) askToDelete(tasks, closeTask)
    },
  }
}
