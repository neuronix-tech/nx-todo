import {
  IconBolt,
  IconPlugConnected,
  IconSettings,
  type Icon,
} from "@tabler/icons-react"

interface AppPage {
  title: string
  path: string
  icon: Icon
}

export const APP_PAGES: AppPage[] = [
  { title: "Automations", path: "/automations", icon: IconBolt },
  { title: "Integrations", path: "/integrations", icon: IconPlugConnected },
  { title: "Settings", path: "/settings", icon: IconSettings },
]
