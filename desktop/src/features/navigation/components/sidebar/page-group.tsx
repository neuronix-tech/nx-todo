import type { ReactNode } from "react"
import { Link, useLocation } from "react-router"

import type { APP_PAGES } from "@/config/navigation/app-pages"
import type { SidebarGroupTitle } from "@/features/navigation/constants/sidebar-groups"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"
import { pagePath } from "@/features/navigation/utils/page-paths"
import { cn } from "@/lib/utils"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import {
  SidebarMenuAction,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { PageItem } from "@/features/navigation/components/sidebar/page-item"
import { IconChevronRight } from "@tabler/icons-react"

interface SubPage {
  path: string
  name: string
  badge?: ReactNode
}

interface PageGroupProps {
  page: (typeof APP_PAGES)[number]
  title: SidebarGroupTitle
  pages: SubPage[]
}

export function PageGroup({ page, title, pages }: PageGroupProps) {
  const path = pagePath(useLocation().pathname)
  const toggleGroup = useSidebarStore((state) => state.toggleGroup)
  const isCollapsed = useSidebarStore((state) =>
    state.collapsedGroups.includes(title)
  )
  const label = `${isCollapsed ? "Expand" : "Collapse"} ${title.toLowerCase()}`

  if (pages.length === 0) return <PageItem page={page} />

  return (
    <PageItem page={page}>
      <Hint label={label}>
        <SidebarMenuAction
          aria-label={label}
          aria-expanded={!isCollapsed}
          onClick={() => toggleGroup(title)}
        >
          <IconChevronRight
            className={cn("transition-transform", !isCollapsed && "rotate-90")}
          />
        </SidebarMenuAction>
      </Hint>
      {!isCollapsed && (
        <SidebarMenuSub className="mr-0 pr-0">
          {pages.map((subPage) => (
            <SidebarMenuSubItem key={subPage.path}>
              <SidebarMenuSubButton
                isActive={path === subPage.path}
                render={<Link to={subPage.path} />}
              >
                <TruncatedText text={subPage.name} className="flex-1" />
                {subPage.badge}
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      )}
    </PageItem>
  )
}
