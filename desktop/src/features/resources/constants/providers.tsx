import type { ComponentType } from "react"

import type { Tone } from "@/lib/colors/tones"

import { GoogleCalendarIcon } from "@/features/integrations/components/icons/google-calendar-icon"
import { LinearIcon } from "@/features/integrations/components/icons/linear-icon"
import { OrcaIcon } from "@/features/integrations/components/icons/orca-icon"
import {
  IconApps,
  IconBrandDiscord,
  IconBrandFigma,
  IconBrandGithub,
  IconBrandGmail,
  IconBrandGoogleDrive,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandSlack,
  IconBrandTelegram,
  IconBrandTrello,
  IconBrandWhatsapp,
  IconFile,
  IconFileText,
  IconFolder,
  IconMail,
  IconPresentation,
  IconSparkles,
  IconTable,
  IconVideo,
  IconWorld,
} from "@tabler/icons-react"

interface ResourceProvider {
  label: string
  icon: ComponentType<{ className?: string }>
  tone: Tone
}

const WEB: ResourceProvider = { label: "Web", icon: IconWorld, tone: "slate" }

const PROVIDERS: Record<string, ResourceProvider> = {
  orca: { label: "Orca", icon: OrcaIcon, tone: "zinc" },
  linear: { label: "Linear", icon: LinearIcon, tone: "indigo" },
  github: { label: "GitHub", icon: IconBrandGithub, tone: "zinc" },
  whatsapp: { label: "WhatsApp", icon: IconBrandWhatsapp, tone: "emerald" },
  gmail: { label: "Gmail", icon: IconBrandGmail, tone: "red" },
  email: { label: "Email", icon: IconMail, tone: "red" },
  slack: { label: "Slack", icon: IconBrandSlack, tone: "violet" },
  notion: { label: "Notion", icon: IconBrandNotion, tone: "zinc" },
  figma: { label: "Figma", icon: IconBrandFigma, tone: "orange" },
  discord: { label: "Discord", icon: IconBrandDiscord, tone: "indigo" },
  telegram: { label: "Telegram", icon: IconBrandTelegram, tone: "sky" },
  trello: { label: "Trello", icon: IconBrandTrello, tone: "blue" },
  chatgpt: { label: "ChatGPT", icon: IconBrandOpenai, tone: "zinc" },
  claude: { label: "Claude", icon: IconSparkles, tone: "orange" },
  "google-docs": { label: "Google Docs", icon: IconFileText, tone: "blue" },
  "google-sheets": { label: "Google Sheets", icon: IconTable, tone: "emerald" },
  "google-slides": {
    label: "Google Slides",
    icon: IconPresentation,
    tone: "amber",
  },
  "google-drive": {
    label: "Google Drive",
    icon: IconBrandGoogleDrive,
    tone: "emerald",
  },
  "google-calendar": {
    label: "Google Calendar",
    icon: GoogleCalendarIcon,
    tone: "blue",
  },
  "google-meet": { label: "Google Meet", icon: IconVideo, tone: "emerald" },
  folder: { label: "Folder", icon: IconFolder, tone: "amber" },
  file: { label: "File", icon: IconFile, tone: "slate" },
  app: { label: "App", icon: IconApps, tone: "violet" },
  web: WEB,
}

export function resourceProvider(key: string): ResourceProvider {
  return PROVIDERS[key] ?? WEB
}
