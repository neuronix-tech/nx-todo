import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { LAYOUTS } from "@/features/views/constants/layouts"
import { usePageView } from "@/features/views/hooks/use-page-view"

import { keepFocus } from "@/lib/pointer/keep-focus"

import { Hint } from "@/components/feedback/hint"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function LayoutToggle() {
  const { layout, change } = usePageView()
  const shortcut = useShortcutLabel("nextLayout")

  return (
    <ToggleGroup size="sm" variant="outline" spacing={0} value={[layout]}>
      {LAYOUTS.map((option) => (
        <Hint key={option.value} label={option.label} shortcut={shortcut}>
          <ToggleGroupItem
            onMouseDown={keepFocus}
            value={option.value}
            aria-label={option.label}
            onClick={() => change({ layout: option.value })}
          >
            <option.icon />
          </ToggleGroupItem>
        </Hint>
      ))}
    </ToggleGroup>
  )
}
