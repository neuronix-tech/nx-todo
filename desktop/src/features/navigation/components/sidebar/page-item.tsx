import type { ReactNode } from "react"
import { Link, useLocation } from "react-router"

import type { APP_PAGES } from "@/config/navigation/app-pages"
import { pagePath } from "@/features/navigation/utils/page-paths"

import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

interface PageItemProps {
  page: (typeof APP_PAGES)[number]
  badge?: ReactNode
  children?: ReactNode
}

export function PageItem({ page, badge, children }: PageItemProps) {
  const path = pagePath(useLocation().pathname)

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={path === page.path}
        render={<Link to={page.path} />}
      >
        <page.icon />
        <span className="flex-1 truncate">{page.title}</span>
        {badge}
      </SidebarMenuButton>
      {children}
    </SidebarMenuItem>
  )
}
