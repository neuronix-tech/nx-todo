import { Link, useLocation } from "react-router"

import { APP_PAGES } from "@/config/navigation/app-pages"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"

import {
  shortcutKeys,
  useShortcutStore,
} from "@/features/shortcuts/store/shortcut-store"
import { keySymbols } from "@/features/shortcuts/utils/key-symbols"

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
import { PageSections } from "@/features/navigation/components/sidebar/page-sections"
import { SidebarResizer } from "@/features/navigation/components/sidebar/sidebar-resizer"
import { IconSearch } from "@tabler/icons-react"

export function AppSidebar() {
  const setPaletteOpen = useCommandPaletteStore((state) => state.setOpen)
  const { pathname } = useLocation()
  const isOpen = useSidebarStore((state) => state.isOpen)
  const custom = useShortcutStore((state) => state.custom)
  const searchKeys = keySymbols(shortcutKeys(custom, "search"))

  return (
    <Sidebar inert={!isOpen} className="transition-[left]">
      <div className="h-10 shrink-0 border-b" />
      <SidebarHeader className="pb-1">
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
                {searchKeys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </KbdGroup>
            </SidebarMenuButton>
            <CollapseAllButton />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <PageSections />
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
