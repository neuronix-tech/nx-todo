import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react"

import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import { cn } from "@/lib/utils"

import { StatusIcon } from "@/features/workflow/components/badges/status-icon"

export function TaskMentionView({ node, extension, selected }: NodeViewProps) {
  const { data: tasks } = useTasks()
  const { data: statuses = [] } = useStatuses()
  const taskId = String(node.attrs.taskId)
  const task = tasks?.find(({ id }) => id === taskId)
  const status = statuses.find(({ id }) => id === task?.statusId)
  const isDeleted = tasks !== undefined && !task

  function handleClick() {
    if (task) extension.options.onOpen(taskId)
  }

  return (
    <NodeViewWrapper
      as="span"
      role="link"
      aria-disabled={isDeleted}
      onClick={handleClick}
      className={cn(
        "inline rounded bg-muted box-decoration-clone px-1 py-0.5 font-medium",
        task && "cursor-pointer hover:bg-accent",
        (isDeleted || isFinished(status)) &&
          "text-muted-foreground line-through",
        selected && "ring-2 ring-ring"
      )}
    >
      {task && (
        <StatusIcon status={status} className="mr-1 inline align-[-0.15em]" />
      )}
      {task?.title ?? String(node.attrs.title)}
    </NodeViewWrapper>
  )
}
