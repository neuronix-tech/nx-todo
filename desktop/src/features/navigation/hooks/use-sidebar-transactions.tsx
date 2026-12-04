import { SIDEBAR_GROUPS } from "@/features/navigation/constants/sidebar-groups"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"

import {
  IconFold,
  IconFoldDown,
  IconFoldUp,
  IconLayoutSidebar,
} from "@tabler/icons-react"

const AREA = "Sidebar"
const COLLAPSE_WORDS = "close hide fold minimize"
const EXPAND_WORDS = "open show unfold"

export function useSidebarTransactions(): GlobalTransaction[] {
  const {
    isOpen,
    collapsedGroups,
    setOpen,
    toggleGroup,
    collapseAll,
    expandAll,
  } = useSidebarStore()

  return [
    {
      code: "SB00",
      title: isOpen ? "Hide sidebar" : "Show sidebar",
      area: AREA,
      keywords: isOpen ? "close collapse" : "open expand",
      icon: <IconLayoutSidebar />,
      run: () => setOpen(!isOpen),
    },
    {
      code: "SB01",
      title: "Collapse all sections",
      area: AREA,
      keywords: COLLAPSE_WORDS,
      icon: <IconFold />,
      run: collapseAll,
    },
    {
      code: "SB02",
      title: "Expand all sections",
      area: AREA,
      keywords: EXPAND_WORDS,
      icon: <IconFoldDown />,
      run: () => {
        setOpen(true)
        expandAll()
      },
    },
    ...SIDEBAR_GROUPS.map(({ title, code }) => {
      const isCollapsed = collapsedGroups.includes(title)
      return {
        code,
        title: `${isCollapsed ? "Expand" : "Collapse"} ${title.toLowerCase()}`,
        area: AREA,
        keywords: isCollapsed ? EXPAND_WORDS : COLLAPSE_WORDS,
        icon: isCollapsed ? <IconFoldDown /> : <IconFoldUp />,
        run: () => {
          if (isCollapsed) setOpen(true)
          toggleGroup(title)
        },
      }
    }),
  ]
}
