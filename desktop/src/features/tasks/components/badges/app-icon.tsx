import { NO_APP } from "@/features/tasks/utils/task-apps"

import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconPlugConnectedX } from "@tabler/icons-react"

export function AppIcon({ app }: { app: string }) {
  if (app === NO_APP) {
    return <IconPlugConnectedX className="text-muted-foreground" />
  }
  return <ResourceIcon provider={app} />
}
