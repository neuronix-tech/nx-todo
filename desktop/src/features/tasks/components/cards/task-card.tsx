import { memo } from "react"

import { useProjects } from "@/features/projects/queries/use-projects"
import { useTaskAlarms } from "@/features/alarms/hooks/use-task-alarms"
import { useTags } from "@/features/tags/queries/use-tags"
import { appResources } from "@/features/resources/utils/app-resources"
import { taskCode } from "@/features/tasks/utils/task-code"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { ScheduledBadge } from "@/features/integrations/components/badges/scheduled-badge"
import { ResourceChip } from "@/features/resources/components/badges/resource-chip"
import { ProjectIcon } from "@/features/projects/components/badges/project-icon"
import { TagBadge } from "@/features/tags/components/badges/tag-badge"
import { AlarmBadge } from "@/features/alarms/components/badges/alarm-badge"
import { BlockedBadge } from "@/features/tasks/components/badges/blocked-badge"
import { DueDateBadge } from "@/features/tasks/components/badges/due-date-badge"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import { SubtaskProgress } from "@/features/tasks/components/badges/subtask-progress"

const VISIBLE_RESOURCES = 3

interface TaskCardProps {
  task: Task
  isDone: boolean
  isFocused?: boolean
  isDragging?: boolean
}

export const TaskCard = memo(function TaskCard({
  task,
  isDone,
  isFocused = false,
  isDragging = false,
}: TaskCardProps) {
  const { data: tags = [] } = useTags()
  const { data: projects = [] } = useProjects()
  const project = projects.find((current) => current.id === task.projectId)
  const taskTags = tags.filter((tag) => task.tagIds.includes(tag.id))
  const apps = appResources(task.resources)
  const hiddenResources = apps.length - VISIBLE_RESOURCES
  const isScheduled = apps.length < task.resources.length
  const hasAlarm = useTaskAlarms(task.id).some((alarm) => alarm.isOn)

  return (
    <article
      className={cn(
        "flex flex-col gap-2 rounded-lg border bg-card p-2.5 shadow-xs transition-colors",
        isFocused && "border-ring ring-1 ring-ring/40",
        isDragging && "shadow-lg"
      )}
    >
      <div className="flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground">
        <span className="shrink-0 font-mono">{taskCode(task)}</span>
        {project && (
          <>
            <ProjectIcon icon={project.icon} className="size-4.5" />
            <TruncatedText text={project.name} />
          </>
        )}
        {task.priority !== "none" && (
          <PriorityIcon priority={task.priority} className="ml-auto" />
        )}
      </div>
      <TruncatedText
        text={task.title}
        className={cn(
          "line-clamp-2 text-xs/relaxed font-medium whitespace-normal",
          isDone && "text-muted-foreground"
        )}
      />
      {taskTags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {taskTags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </div>
      )}
      {apps.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {apps.slice(0, VISIBLE_RESOURCES).map((resource) => (
            <ResourceChip
              key={resource.id}
              resource={resource}
              taskTitle={task.title}
            />
          ))}
          {hiddenResources > 0 && (
            <span className="px-1 text-[0.6875rem] text-muted-foreground">
              +{hiddenResources}
            </span>
          )}
        </div>
      )}
      {(task.dueDate ||
        isScheduled ||
        task.subtasks.length > 0 ||
        task.blockerIds.length > 0 ||
        hasAlarm) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {task.blockerIds.length > 0 && <BlockedBadge task={task} />}
          {task.dueDate && (
            <DueDateBadge dueDate={task.dueDate} isDone={isDone} />
          )}
          <ScheduledBadge task={task} />
          {task.subtasks.length > 0 && (
            <SubtaskProgress subtasks={task.subtasks} />
          )}
          <AlarmBadge taskId={task.id} />
        </div>
      )}
    </article>
  )
})
