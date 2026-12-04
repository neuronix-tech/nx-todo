import { Link, useLocation } from "react-router"

import { pagePath } from "@/features/navigation/utils/page-paths"
import { useConfirmDeleteView } from "@/features/views/hooks/use-confirm-delete-view"
import { useViews } from "@/features/views/queries/use-views"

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
  const path = pagePath(useLocation().pathname)
  const askToDelete = useConfirmDeleteView()

  if (views.length === 0) return null

  return (
    <SidebarSection title="Saved views">
      {views.map((view) => (
        <SidebarMenuItem key={view.id}>
          <SidebarMenuButton
            size="sm"
            isActive={path === `/views/${view.id}`}
            render={<Link to={`/views/${view.id}`} />}
          >
            <IconStack2 />
            <TruncatedText text={view.name} />
          </SidebarMenuButton>
          <Hint label="Delete view">
            <SidebarMenuAction
              showOnHover
              aria-label="Delete view"
              onClick={() => askToDelete(view)}
            >
              <IconTrash className="size-3.5!" />
            </SidebarMenuAction>
          </Hint>
        </SidebarMenuItem>
      ))}
    </SidebarSection>
  )
}
