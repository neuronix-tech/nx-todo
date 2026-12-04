export const SIDEBAR_GROUPS = [
  { title: "Views", code: "SB12" },
  { title: "Projects", code: "SB16" },
] as const

export type SidebarGroupTitle = (typeof SIDEBAR_GROUPS)[number]["title"]
