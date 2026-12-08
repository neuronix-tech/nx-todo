import { useAttachStore } from "@/features/integrations/store/attach-store"
import { appResources } from "@/features/resources/utils/app-resources"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { TaskDuplicates } from "@/features/duplicates/components/list/task-duplicates"
import { IssuePicker } from "@/features/integrations/components/selectors/issue-picker"
import { WorktreePicker } from "@/features/integrations/components/selectors/worktree-picker"
import { ResourceRow } from "@/features/resources/components/list/resource-row"
import { TaskSection } from "@/features/tasks/components/detail/task-section"
import { IconPlugConnected } from "@tabler/icons-react"

export function TaskLinks({ task }: { task: Task }) {
  const apps = appResources(task.resources)
  const { mutate: openAll, isPending } = useDesktopMutation(openTaskResources)
  const openAttach = useAttachStore((state) => state.openAttach)
  const shortcut = useShortcutLabel("attachLink")

  return (
    <TaskSection
      title="Apps"
      actions={
        <div className="flex items-center gap-1">
          <IssuePicker taskId={task.id} />
          <WorktreePicker taskId={task.id} />
          {apps.length > 1 && (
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
      <TaskDuplicates task={task} />
      {apps.length > 0 && (
        <ul className="flex flex-col gap-1">
          {apps.map((resource) => (
            <ResourceRow key={resource.id} resource={resource} />
          ))}
        </ul>
      )}
      <Button
        variant="outline"
        className="w-full justify-start text-muted-foreground"
        onClick={() => openAttach(task.id)}
      >
        <IconPlugConnected />
        Link to an app
        <Kbd className="ml-auto">{shortcut}</Kbd>
      </Button>
    </TaskSection>
  )
}
