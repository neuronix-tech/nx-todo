import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"

import {
  IconBolt,
  IconCalendarDue,
  IconChecklist,
  IconFolder,
  IconPlugConnected,
  IconSettings,
  IconStack2,
  type Icon,
} from "@tabler/icons-react"

interface AppPage {
  title: string
  path: string
  icon: Icon
  shortcut: ShortcutAction
  code: string
}

export const APP_PAGES: AppPage[] = [
  {
    title: "Tasks",
    path: "/",
    icon: IconChecklist,
    shortcut: "goToTasks",
    code: "TA00",
  },
  {
    title: "Due",
    path: "/due",
    icon: IconCalendarDue,
    shortcut: "goToDue",
    code: "DU00",
  },
  {
    title: "Projects",
    path: "/projects",
    icon: IconFolder,
    shortcut: "goToProjects",
    code: "PR00",
  },
  {
    title: "Views",
    path: "/views",
    icon: IconStack2,
    shortcut: "goToViews",
    code: "VI00",
  },
  {
    title: "Automations",
    path: "/automations",
    icon: IconBolt,
    shortcut: "goToAutomations",
    code: "AU00",
  },
  {
    title: "Integrations",
    path: "/integrations",
    icon: IconPlugConnected,
    shortcut: "goToIntegrations",
    code: "IN00",
  },
  {
    title: "Settings",
    path: "/settings",
    icon: IconSettings,
    shortcut: "goToSettings",
    code: "SE00",
  },
]
