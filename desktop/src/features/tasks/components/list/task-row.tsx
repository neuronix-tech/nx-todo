import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { taskCode } from "@/features/tasks/utils/task-code"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { ResourceChip } from "@/features/resources/components/badges/resource-chip"
import { TagBadge } from "@/features/tags/components/badges/tag-badge"
import { BlockedBadge } from "@/features/tasks/components/badges/blocked-badge"
import { DueDateBadge } from "@/features/tasks/components/badges/due-date-badge"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import { TaskContextMenu } from "@/features/tasks/components/menus/task-context-menu"

const VISIBLE_RESOURCES = 2

interface TaskRowProps {
  task: Task
  isDone: boolean
}

export function TaskRow({ task, isDone }: TaskRowProps) {
  const { data: tags = [] } = useTags()
  const { data: projects = [] } = useProjects()
  const isFocused = useTaskFocusStore(
    (state) => state.focusedTaskId === task.id
  )
  const focusTask = useTaskFocusStore((state) => state.focusTask)
  const openTask = useTaskDialogStore((state) => state.openTask)
  const project = projects.find((current) => current.id === task.projectId)

  return (
    <TaskContextMenu task={task}>
      <div
        role="button"
        aria-label={task.title}
        data-task-id={task.id}
        onClick={() => openTask(task.id)}
        onPointerMove={() => focusTask(task.id)}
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
          className={cn("font-medium", isDone && "text-muted-foreground")}
        />
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {task.blockerIds.length > 0 && <BlockedBadge task={task} />}
          {tags
            .filter((tag) => task.tagIds.includes(tag.id))
            .map((tag) => (
              <TagBadge key={tag.id} tag={tag} />
            ))}
          {task.resources.slice(0, VISIBLE_RESOURCES).map((resource) => (
            <div key={resource.id} className="max-w-40">
              <ResourceChip resource={resource} taskTitle={task.title} />
            </div>
          ))}
          <div className="flex w-28 text-muted-foreground">
            {project && <TruncatedText text={project.name} />}
          </div>
          <div className="w-16">
            {task.dueDate && (
              <DueDateBadge dueDate={task.dueDate} isDone={isDone} />
            )}
          </div>
        </div>
      </div>
    </TaskContextMenu>
  )
}
