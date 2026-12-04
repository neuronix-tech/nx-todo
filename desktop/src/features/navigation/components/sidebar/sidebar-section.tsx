import type { ReactNode } from "react"

import type { SidebarGroupTitle } from "@/features/navigation/constants/sidebar-groups"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"
import { cn } from "@/lib/utils"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
} from "@/components/ui/sidebar"
import { IconChevronRight } from "@tabler/icons-react"

interface SidebarSectionProps {
  title: SidebarGroupTitle
  children: ReactNode
}

export function SidebarSection({ title, children }: SidebarSectionProps) {
  const isCollapsed = useSidebarStore((state) =>
    state.collapsedGroups.includes(title)
  )
  const toggleGroup = useSidebarStore((state) => state.toggleGroup)

  return (
    <SidebarGroup>
      <SidebarGroupLabel
        render={
          <button
            type="button"
            aria-expanded={!isCollapsed}
            onClick={() => toggleGroup(title)}
          />
        }
        className="group/label h-7 gap-1 text-[0.6875rem] hover:text-sidebar-foreground"
      >
        {title}
        <IconChevronRight
          className={cn(
            "size-3! opacity-0 transition-transform group-hover/label:opacity-100",
            isCollapsed ? "opacity-100" : "rotate-90"
          )}
        />
      </SidebarGroupLabel>
      {!isCollapsed && <SidebarMenu>{children}</SidebarMenu>}
    </SidebarGroup>
  )
}
