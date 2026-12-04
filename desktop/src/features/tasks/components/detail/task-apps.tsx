import { useAttachStore } from "@/features/integrations/store/attach-store"
import { appLabel } from "@/features/tasks/utils/app-label"
import { NO_APP, taskApps } from "@/features/tasks/utils/task-apps"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { Button } from "@/components/ui/button"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconPlugConnected } from "@tabler/icons-react"

export function TaskApps({ task }: { task: Task }) {
  const openAttach = useAttachStore((state) => state.openAttach)
  const apps = taskApps(task).filter((app) => app !== NO_APP)

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label="Apps"
      className={cn(
        "max-w-full min-w-0",
        apps.length === 0 && "text-muted-foreground"
      )}
      onClick={() => openAttach(task.id)}
    >
      {apps.length === 0 && <IconPlugConnected />}
      {apps.map((app) => (
        <ResourceIcon key={app} provider={app} />
      ))}
      <span className="truncate">
        {apps.map(appLabel).join(", ") || "Add app"}
      </span>
    </Button>
  )
}
