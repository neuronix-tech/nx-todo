import { useProjects } from "@/features/projects/queries/use-projects"
import { appResources } from "@/features/resources/utils/app-resources"
import { useTags } from "@/features/tags/queries/use-tags"
import { priorityDefinition } from "@/features/tasks/constants/priorities"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import type { Task } from "@/types/bindings/tasks"

import { AlarmBadge } from "@/features/alarms/components/badges/alarm-badge"
import { ScheduledBadge } from "@/features/integrations/components/badges/scheduled-badge"
import { ResourceChip } from "@/features/resources/components/badges/resource-chip"
import { TagBadge } from "@/features/tags/components/badges/tag-badge"
import { BlockedBadge } from "@/features/tasks/components/badges/blocked-badge"
import { DueDateBadge } from "@/features/tasks/components/badges/due-date-badge"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import { SubtaskProgress } from "@/features/tasks/components/badges/subtask-progress"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"

export function QuickViewProperties({ task }: { task: Task }) {
  const { data: statuses = [] } = useStatuses()
  const { data: projects = [] } = useProjects()
  const { data: tags = [] } = useTags()
  const status = statuses.find(({ id }) => id === task.statusId)
  const project = projects.find(({ id }) => id === task.projectId)
  const apps = appResources(task.resources)

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
      <span className="flex items-center gap-1.5">
        <StatusIcon status={status} />
        {status?.name}
      </span>
      {task.priority !== "none" && (
        <span className="flex items-center gap-1.5">
          <PriorityIcon priority={task.priority} />
          {priorityDefinition(task.priority).label}
        </span>
      )}
      {project && <span className="text-muted-foreground">{project.name}</span>}
      {task.dueDate && (
        <DueDateBadge dueDate={task.dueDate} isDone={isFinished(status)} />
      )}
      <ScheduledBadge task={task} />
      <AlarmBadge taskId={task.id} />
      {task.blockerIds.length > 0 && <BlockedBadge task={task} />}
      {task.subtasks.length > 0 && <SubtaskProgress subtasks={task.subtasks} />}
      {tags
        .filter(({ id }) => task.tagIds.includes(id))
        .map((tag) => (
          <TagBadge key={tag.id} tag={tag} />
        ))}
      {apps.length > 0 && (
        <div className="flex w-full flex-wrap gap-1">
          {apps.map((resource) => (
            <ResourceChip
              key={resource.id}
              resource={resource}
              taskTitle={task.title}
            />
          ))}
        </div>
      )}
    </div>
  )
}
