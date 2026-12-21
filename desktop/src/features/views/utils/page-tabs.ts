import { DEFAULT_TAB, TASK_TABS } from "@/features/views/constants/task-tabs"
import type { TaskTab } from "@/features/views/types/task-tab"
import type { StatusCategory } from "@/types/bindings/workflow"

const PAGES_WITH_TABS = /^\/(?:(?:projects|tags|priority|apps)\/[^/]+)?$/

export function hasTabs(path: string): boolean {
  return PAGES_WITH_TABS.test(path)
}

export function pageTab(
  path: string,
  tabs: Record<string, TaskTab>
): TaskTab | null {
  return hasTabs(path) ? (tabs[path] ?? DEFAULT_TAB) : null
}

export function isInTab(
  category: StatusCategory | undefined,
  tab: TaskTab | null
): boolean {
  if (tab === null || category === undefined) return true
  return TASK_TABS.some(
    ({ value, categories }) => value === tab && categories.includes(category)
  )
}
