import { useLocation, useNavigate } from "react-router"

import { deleteView } from "@/features/views/services/delete-view"
import { useViews } from "@/features/views/queries/use-views"
import { useViewStore } from "@/features/views/store/view-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { SavedView } from "@/types/bindings/views"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import {
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { SidebarSection } from "@/features/navigation/components/sidebar/sidebar-section"
import { IconStack2, IconTrash } from "@tabler/icons-react"

export function ViewsSection() {
  const { data: views = [] } = useViews()
  const viewId = useViewStore((state) => state.viewId)
  const openView = useViewStore((state) => state.openView)
  const clearFilters = useViewStore((state) => state.clearFilters)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { mutate: remove } = useDesktopMutation(deleteView, {
    onSuccess: (_, id) => {
      if (id === viewId) clearFilters()
    },
  })

  function handleOpen(view: SavedView) {
    void navigate("/")
    openView(view)
  }

  if (views.length === 0) return null

  return (
    <SidebarSection title="Saved views">
      {views.map((view) => (
        <SidebarMenuItem key={view.id}>
          <SidebarMenuButton
            size="sm"
            isActive={view.id === viewId && pathname === "/"}
            onClick={() => handleOpen(view)}
          >
            <IconStack2 />
            <TruncatedText text={view.name} />
          </SidebarMenuButton>
          <Hint label="Delete view">
            <SidebarMenuAction
              showOnHover
              aria-label="Delete view"
              onClick={() => remove(view.id)}
            >
              <IconTrash className="size-3.5!" />
            </SidebarMenuAction>
          </Hint>
        </SidebarMenuItem>
      ))}
    </SidebarSection>
  )
}
