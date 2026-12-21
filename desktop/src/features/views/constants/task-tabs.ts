import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import type { TaskTab } from "@/features/views/types/task-tab"
import type { StatusCategory } from "@/types/bindings/workflow"

interface TaskTabDefinition {
  value: TaskTab
  label: string
  code: string
  action: string
  keywords: string
  shortcut: ShortcutAction
  categories: StatusCategory[]
}

export const DEFAULT_TAB: TaskTab = "active"

export const TASK_TABS: TaskTabDefinition[] = [
  {
    value: "active",
    label: "Active",
    code: "VI40",
    action: "Show active tasks",
    keywords: "tab not started in progress",
    shortcut: "showActive",
    categories: ["open", "active"],
  },
  {
    value: "backlog",
    label: "Backlog",
    code: "VI41",
    action: "Show the backlog",
    keywords: "tab later someday",
    shortcut: "showBacklog",
    categories: ["backlog"],
  },
  {
    value: "all",
    label: "All tasks",
    code: "VI42",
    action: "Show all tasks",
    keywords: "tab every everything done canceled",
    shortcut: "showAll",
    categories: ["backlog", "open", "active", "done", "canceled"],
  },
]
