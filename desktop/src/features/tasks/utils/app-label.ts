import { resourceProvider } from "@/features/resources/constants/providers"
import { NO_APP } from "@/features/tasks/utils/task-apps"

export function appLabel(app: string): string {
  return app === NO_APP ? "No app" : resourceProvider(app).label
}
