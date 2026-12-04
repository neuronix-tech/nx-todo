import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"

import {
  IconBolt,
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
}

export const APP_PAGES: AppPage[] = [
  { title: "Tasks", path: "/", icon: IconChecklist, shortcut: "goToTasks" },
  {
    title: "Projects",
    path: "/projects",
    icon: IconFolder,
    shortcut: "goToProjects",
  },
  { title: "Views", path: "/views", icon: IconStack2, shortcut: "goToViews" },
  {
    title: "Automations",
    path: "/automations",
    icon: IconBolt,
    shortcut: "goToAutomations",
  },
  {
    title: "Integrations",
    path: "/integrations",
    icon: IconPlugConnected,
    shortcut: "goToIntegrations",
  },
  {
    title: "Settings",
    path: "/settings",
    icon: IconSettings,
    shortcut: "goToSettings",
  },
]
