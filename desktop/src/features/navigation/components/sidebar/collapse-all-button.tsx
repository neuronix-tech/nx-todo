import {
  isAllCollapsed,
  useSidebarStore,
} from "@/features/navigation/store/sidebar-store"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { keepFocus } from "@/lib/pointer/keep-focus"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconFold, IconFoldDown } from "@tabler/icons-react"

export function CollapseAllButton() {
  const { collapsedGroups, toggleAll } = useSidebarStore()
  const shortcut = useShortcutLabel("toggleSections")
  const isCollapsed = isAllCollapsed(collapsedGroups)
  const label = isCollapsed ? "Expand all sections" : "Collapse all sections"

  return (
    <Hint label={label} shortcut={shortcut}>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        className="text-muted-foreground"
        onMouseDown={keepFocus}
        onClick={toggleAll}
      >
        {isCollapsed ? <IconFoldDown /> : <IconFold />}
      </Button>
    </Hint>
  )
}
