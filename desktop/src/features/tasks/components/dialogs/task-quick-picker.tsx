import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { describeTasks } from "@/features/tasks/utils/describe-tasks"
import { cn } from "@/lib/utils"

import { CommandDialog } from "@/components/ui/command"
import { AlarmTimeList } from "@/features/alarms/components/selectors/alarm-time-list"
import { BlockerList } from "@/features/tasks/components/selectors/blocker-list"
import { MergeList } from "@/features/tasks/components/selectors/merge-list"
import { TagList } from "@/features/tasks/components/selectors/tag-list"
import { TaskValueList } from "@/features/tasks/components/selectors/task-value-list"

export function TaskQuickPicker() {
  const picker = useTaskDialogStore((state) => state.quickPicker)
  const close = useTaskDialogStore((state) => state.closeQuickPicker)
  const { data: allTasks = [] } = useTasks()
  const chosen = new Set(picker?.taskIds)
  const tasks = allTasks.filter(({ id }) => chosen.has(id))
  const [first] = tasks

  return (
    <CommandDialog
      open={picker !== null && first !== undefined}
      onOpenChange={close}
      title={describeTasks(tasks)}
      description="Change the task"
      className={cn(picker?.field === "dueDate" && "sm:max-w-md")}
    >
      {first && picker?.field === "tags" && <TagList tasks={tasks} />}
      {first && picker?.field === "blockers" && <BlockerList tasks={tasks} />}
      {first && picker?.field === "merge" && (
        <MergeList task={first} onDone={close} />
      )}
      {first && picker?.field === "alarm" && (
        <AlarmTimeList tasks={tasks} onDone={close} />
      )}
      {first &&
        (picker?.field === "status" ||
          picker?.field === "priority" ||
          picker?.field === "project" ||
          picker?.field === "dueDate") && (
          <TaskValueList field={picker.field} tasks={tasks} onDone={close} />
        )}
    </CommandDialog>
  )
}
