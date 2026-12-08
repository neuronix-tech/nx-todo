import { useProjects } from "@/features/projects/queries/use-projects"
import { appResources } from "@/features/resources/utils/app-resources"
import { useTags } from "@/features/tags/queries/use-tags"
import { taskCode } from "@/features/tasks/utils/task-code"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { ScheduledBadge } from "@/features/integrations/components/badges/scheduled-badge"
import { ResourceChip } from "@/features/resources/components/badges/resource-chip"
import { TagBadge } from "@/features/tags/components/badges/tag-badge"
import { AlarmBadge } from "@/features/alarms/components/badges/alarm-badge"
import { BlockedBadge } from "@/features/tasks/components/badges/blocked-badge"
import { DueDateBadge } from "@/features/tasks/components/badges/due-date-badge"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"

const VISIBLE_RESOURCES = 2

interface TaskRowProps {
  task: Task
  isDone: boolean
  isFocused: boolean
}

export function TaskRow({ task, isDone, isFocused }: TaskRowProps) {
  const { data: tags = [] } = useTags()
  const { data: projects = [] } = useProjects()
  const project = projects.find((current) => current.id === task.projectId)

  return (
    <div
      className={cn(
        "flex h-9 items-center gap-3 border-b border-border/50 px-4 text-xs",
        isFocused && "bg-muted/60"
      )}
    >
      <PriorityIcon priority={task.priority} />
      <span className="w-14 shrink-0 font-mono text-[0.6875rem] text-muted-foreground">
        {taskCode(task)}
      </span>
      <TruncatedText
        text={task.title}
        className={cn(
          "min-w-32 font-medium",
          isDone && "text-muted-foreground"
        )}
      />
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <AlarmBadge taskId={task.id} />
        {task.blockerIds.length > 0 && <BlockedBadge task={task} />}
        <div className="flex items-center gap-2 max-[1200px]:hidden">
          {tags
            .filter((tag) => task.tagIds.includes(tag.id))
            .map((tag) => (
              <TagBadge key={tag.id} tag={tag} />
            ))}
        </div>
        <div className="max-[1000px]:hidden">
          <ScheduledBadge task={task} />
        </div>
        {appResources(task.resources)
          .slice(0, VISIBLE_RESOURCES)
          .map((resource, index) => (
            <div
              key={resource.id}
              className={cn(
                "max-w-40 max-[1000px]:hidden",
                index > 0 && "max-[1200px]:hidden"
              )}
            >
              <ResourceChip resource={resource} taskTitle={task.title} />
            </div>
          ))}
        <div className="flex w-28 items-center gap-1.5 text-muted-foreground">
          <TaskProjectIcon task={task} />
          {project && <TruncatedText text={project.name} />}
        </div>
        <div className="w-24">
          {task.dueDate && (
            <DueDateBadge dueDate={task.dueDate} isDone={isDone} />
          )}
        </div>
      </div>
    </div>
  )
}
