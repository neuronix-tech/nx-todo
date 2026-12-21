import type { TaskTab } from "@/features/views/types/task-tab"
import { pageTab } from "@/features/views/utils/page-tabs"

export function viewKey(path: string, tabs: Record<string, TaskTab>): string {
  const tab = pageTab(path, tabs)
  return tab === null ? path : `${path}#${tab}`
}
