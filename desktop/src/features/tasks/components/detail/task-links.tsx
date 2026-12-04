import { useAttachLinkStore } from "@/features/resources/store/attach-link-store"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { IssuePicker } from "@/features/integrations/components/selectors/issue-picker"
import { WorktreePicker } from "@/features/integrations/components/selectors/worktree-picker"
import { ResourceRow } from "@/features/resources/components/list/resource-row"
import { TaskSection } from "@/features/tasks/components/detail/task-section"
import { IconLink } from "@tabler/icons-react"

export function TaskLinks({ task }: { task: Task }) {
  const { mutate: openAll, isPending } = useDesktopMutation(openTaskResources)
  const openAttach = useAttachLinkStore((state) => state.openAttach)
  const shortcut = useShortcutLabel("attachLink")

  return (
    <TaskSection
      title="Links"
      actions={
        <div className="flex items-center gap-1">
          <IssuePicker taskId={task.id} />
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
      <Button
        variant="outline"
        className="w-full justify-start text-muted-foreground"
        onClick={() => openAttach(task.id)}
      >
        <IconLink />
        Attach link
        <Kbd className="ml-auto">{shortcut}</Kbd>
      </Button>
    </TaskSection>
  )
}
