export const SIDEBAR_GROUPS = [
  { title: "Views", code: "SB10" },
  { title: "Due", code: "SB11" },
  { title: "Saved views", code: "SB12" },
  { title: "Priority", code: "SB13" },
  { title: "Tags", code: "SB14" },
  { title: "Sources", code: "SB15" },
  { title: "Projects", code: "SB16" },
] as const

export type SidebarGroupTitle = (typeof SIDEBAR_GROUPS)[number]["title"]
