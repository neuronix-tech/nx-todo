import { TASK_TABS } from "@/features/views/constants/task-tabs"
import { usePageTab } from "@/features/views/hooks/use-page-tab"
import { useShortcutLabels } from "@/features/shortcuts/hooks/use-shortcut-labels"
import { keepFocus } from "@/lib/pointer/keep-focus"

import { Hint } from "@/components/feedback/hint"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function TaskTabs() {
  const { tab, setTab } = usePageTab()
  const labelOf = useShortcutLabels()

  if (tab === null) return null

  return (
    <ToggleGroup
      aria-label="Tasks shown"
      size="sm"
      spacing={1}
      value={[tab]}
      className="shrink-0"
    >
      {TASK_TABS.map((option) => (
        <Hint
          key={option.value}
          label={option.action}
          shortcut={labelOf(option.shortcut)}
        >
          <ToggleGroupItem
            value={option.value}
            onMouseDown={keepFocus}
            onClick={() => setTab(option.value)}
            className="text-muted-foreground aria-pressed:text-foreground"
          >
            {option.label}
          </ToggleGroupItem>
        </Hint>
      ))}
    </ToggleGroup>
  )
}
