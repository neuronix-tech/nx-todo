import { APP_PAGES } from "@/config/navigation/app-pages"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"

import { Kbd } from "@/components/ui/kbd"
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
import { PageItem } from "@/features/navigation/components/sidebar/page-item"
import { SidebarPages } from "@/features/navigation/components/sidebar/sidebar-pages"
import { SidebarResizer } from "@/features/navigation/components/sidebar/sidebar-resizer"
import { IconSearch } from "@tabler/icons-react"

export function AppSidebar() {
  const setPaletteOpen = useCommandPaletteStore((state) => state.setOpen)
  const isOpen = useSidebarStore((state) => state.isOpen)
  const searchKeys = useShortcutLabel("search")

  return (
    <Sidebar inert={!isOpen} className="transition-[left]">
      <div className="h-10 shrink-0 border-b" />
      <SidebarHeader className="pb-0">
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
              <Kbd>{searchKeys}</Kbd>
            </SidebarMenuButton>
            <CollapseAllButton />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarPages />
      </SidebarContent>
      <SidebarFooter className="border-t">
        <SidebarMenu>
          {APP_PAGES.filter((page) => page.path === "/settings").map((page) => (
            <PageItem key={page.path} page={page} />
          ))}
        </SidebarMenu>
      </SidebarFooter>
      <SidebarResizer />
    </Sidebar>
  )
}
