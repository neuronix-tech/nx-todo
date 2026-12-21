import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import type { PropertyChange } from "@/features/tasks/types/property-change"
import type { Task } from "@/types/bindings/tasks"

import { ScheduledProperty } from "@/features/integrations/components/properties/scheduled-property"
import { ProjectPicker } from "@/features/projects/components/selectors/project-picker"
import { TagPicker } from "@/features/tags/components/selectors/tag-picker"
import { TaskApps } from "@/features/tasks/components/detail/task-apps"
import { TaskProperty } from "@/features/tasks/components/detail/task-property"
import { BlockerPicker } from "@/features/tasks/components/selectors/blocker-picker"
import { DueDatePicker } from "@/features/tasks/components/selectors/due-date-picker"
import { PriorityPicker } from "@/features/tasks/components/selectors/priority-picker"
import { StatusPicker } from "@/features/workflow/components/selectors/status-picker"

export function TaskProperties({ task }: { task: Task }) {
  const { mutate } = useChangeTasks()
  const { data: statuses = [] } = useStatuses()
  const isDone = finishedStatusIds(statuses).has(task.statusId)

  function apply(change: PropertyChange) {
    mutate({ tasks: [task], change })
  }

  return (
    <div className="flex flex-col gap-0.5">
      <TaskProperty label="Status">
        <StatusPicker
          variant="ghost"
          value={task.statusId}
          onChange={(value) => apply({ field: "statusId", value })}
        />
      </TaskProperty>
      <TaskProperty label="Priority">
        <PriorityPicker
          variant="ghost"
          value={task.priority}
          onChange={(value) => apply({ field: "priority", value })}
        />
      </TaskProperty>
      <TaskProperty label="Project">
        <ProjectPicker
          variant="ghost"
          value={task.projectId}
          onChange={(value) => apply({ field: "projectId", value })}
        />
      </TaskProperty>
      <TaskProperty label="Tags">
        <TagPicker
          variant="ghost"
          value={task.tagIds}
          onChange={(value) => apply({ field: "tagIds", value })}
        />
      </TaskProperty>
      <TaskProperty label="Blocked by">
        <BlockerPicker
          task={task}
          onChange={(value) => apply({ field: "blockerIds", value })}
        />
      </TaskProperty>
      <TaskProperty label="Due date">
        <DueDatePicker
          variant="ghost"
          isDone={isDone}
          value={task.dueDate}
          onChange={(value) => apply({ field: "dueDate", value })}
        />
      </TaskProperty>
      <ScheduledProperty task={task} />
      <TaskProperty label="Apps">
        <TaskApps task={task} />
      </TaskProperty>
    </div>
  )
}
