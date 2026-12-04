import { useChangeTask } from "@/features/tasks/queries/use-change-task"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import type { PropertyChange } from "@/features/tasks/types/property-change"
import type { Task } from "@/types/bindings/tasks"

import { ProjectPicker } from "@/features/projects/components/selectors/project-picker"
import { TagPicker } from "@/features/tags/components/selectors/tag-picker"
import { BlockerPicker } from "@/features/tasks/components/selectors/blocker-picker"
import { DueDatePicker } from "@/features/tasks/components/selectors/due-date-picker"
import { PriorityPicker } from "@/features/tasks/components/selectors/priority-picker"
import { StatusPicker } from "@/features/workflow/components/selectors/status-picker"

export function TaskProperties({ task }: { task: Task }) {
  const { mutate } = useChangeTask()
  const { data: statuses = [] } = useStatuses()
  const isDone = finishedStatusIds(statuses).has(task.statusId)

  function apply(change: PropertyChange) {
    mutate({ task, change })
  }

  return (
    <div
      role="group"
      aria-label="Properties"
      className="flex flex-wrap items-center gap-1.5"
    >
      <StatusPicker
        value={task.statusId}
        onChange={(value) => apply({ field: "statusId", value })}
      />
      <PriorityPicker
        value={task.priority}
        onChange={(value) => apply({ field: "priority", value })}
      />
      <ProjectPicker
        value={task.projectId}
        onChange={(value) => apply({ field: "projectId", value })}
      />
      <TagPicker
        value={task.tagIds}
        onChange={(value) => apply({ field: "tagIds", value })}
      />
      <BlockerPicker
        task={task}
        onChange={(value) => apply({ field: "blockerIds", value })}
      />
      <DueDatePicker
        isDone={isDone}
        value={task.dueDate}
        onChange={(value) => apply({ field: "dueDate", value })}
      />
    </div>
  )
}
