import { Link, useLocation } from "react-router"

import { APP_PAGES } from "@/config/navigation/app-pages"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"

import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { CollapseAllButton } from "@/features/navigation/components/sidebar/collapse-all-button"
import { FilterSections } from "@/features/navigation/components/sidebar/filter-sections"
import { SidebarResizer } from "@/features/navigation/components/sidebar/sidebar-resizer"
import { IconSearch } from "@tabler/icons-react"

export function AppSidebar() {
  const setPaletteOpen = useCommandPaletteStore((state) => state.setOpen)
  const { pathname } = useLocation()
  const isOpen = useSidebarStore((state) => state.isOpen)

  return (
    <Sidebar inert={!isOpen} className="transition-[left]">
      <div
        data-tauri-drag-region
        className="flex h-10 shrink-0 items-center justify-end gap-1.5 px-3"
      >
        <img src="/logo.png" alt="" className="pointer-events-none size-5" />
        <span className="pointer-events-none text-sm font-semibold tracking-tight">
          nx-todo
        </span>
      </div>
      <SidebarHeader className="pt-0.5 pb-1">
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-1">
            <SidebarMenuButton
              onClick={() => setPaletteOpen(true)}
              className="justify-between border text-muted-foreground"
            >
              <span className="flex items-center gap-2">
                <IconSearch />
                Search
              </span>
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            </SidebarMenuButton>
            <CollapseAllButton />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <FilterSections />
      </SidebarContent>
      <SidebarFooter className="border-t">
        <SidebarMenu>
          {APP_PAGES.filter((page) => page.path !== "/").map((page) => (
            <SidebarMenuItem key={page.path}>
              <SidebarMenuButton
                size="sm"
                isActive={pathname === page.path}
                render={<Link to={page.path} />}
              >
                <page.icon />
                <span>{page.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarFooter>
      <SidebarResizer />
    </Sidebar>
  )
}
