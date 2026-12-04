import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { priorityDefinition } from "@/features/tasks/constants/priorities"
import { taskCode } from "@/features/tasks/utils/task-code"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import type { Task } from "@/types/bindings/tasks"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TruncatedText } from "@/components/data-display/truncated-text"
import { TagBadge } from "@/features/tags/components/badges/tag-badge"
import { DueDateBadge } from "@/features/tasks/components/badges/due-date-badge"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"

interface TaskCellProps {
  task: Task
  columnId: string
}

export function TaskCell({ task, columnId }: TaskCellProps) {
  const { data: statuses = [] } = useStatuses()
  const { data: projects = [] } = useProjects()
  const { data: tags = [] } = useTags()
  const status = statuses.find((current) => current.id === task.statusId)
  const project = projects.find((current) => current.id === task.projectId)
  const isDone = isFinished(status)

  switch (columnId) {
    case "title":
      return (
        <>
          <span className="w-12 shrink-0 font-mono text-[0.6875rem] text-muted-foreground">
            {taskCode(task)}
          </span>
          <TruncatedText text={task.title} className="font-medium" />
        </>
      )
    case "status":
      return (
        <>
          <ToneDot color={status?.color ?? "zinc"} />
          <TruncatedText text={status?.name ?? ""} />
        </>
      )
    case "priority":
      return (
        <>
          <PriorityIcon priority={task.priority} />
          {task.priority !== "none" && priorityDefinition(task.priority).label}
        </>
      )
    case "project":
      return (
        <>
          <TaskProjectIcon task={task} />
          <TruncatedText text={project?.name ?? ""} />
        </>
      )
    case "tags":
      return tags
        .filter((tag) => task.tagIds.includes(tag.id))
        .map((tag) => <TagBadge key={tag.id} tag={tag} />)
    default:
      return (
        task.dueDate && <DueDateBadge dueDate={task.dueDate} isDone={isDone} />
      )
  }
}
