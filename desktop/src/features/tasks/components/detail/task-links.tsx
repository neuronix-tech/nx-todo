import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import { Button } from "@/components/ui/button"
import { WorktreePicker } from "@/features/integrations/components/selectors/worktree-picker"
import { AttachLinkForm } from "@/features/resources/components/forms/attach-link-form"
import { ResourceRow } from "@/features/resources/components/list/resource-row"
import { TaskSection } from "@/features/tasks/components/detail/task-section"

export function TaskLinks({ task }: { task: Task }) {
  const { mutate: openAll, isPending } = useDesktopMutation(openTaskResources)

  return (
    <TaskSection
      title="Links"
      actions={
        <div className="flex items-center gap-1">
          <WorktreePicker taskId={task.id} />
          {task.resources.length > 1 && (
            <Button
              variant="ghost"
              size="sm"
              isLoading={isPending}
              onClick={() => openAll(task.id)}
            >
              Open all
            </Button>
          )}
        </div>
      }
    >
      {task.resources.length > 0 && (
        <ul className="flex flex-col gap-1">
          {task.resources.map((resource) => (
            <ResourceRow key={resource.id} resource={resource} />
          ))}
        </ul>
      )}
      <AttachLinkForm taskId={task.id} />
    </TaskSection>
  )
}
