import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import type { DueFilterOption } from "@/features/views/constants/due-filters"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { toneClasses } from "@/lib/colors/tones"
import { keepFocus } from "@/lib/pointer/keep-focus"
import { cn } from "@/lib/utils"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"

interface DueCountProps {
  due: DueFilterOption
  count: number
}

export function DueCount({ due, count }: DueCountProps) {
  const { filters, toggleFilter } = usePageView()
  const isActive = filters.due.includes(due.value)
  const { tone, icon: LevelIcon } = DUE_LEVELS[due.level]

  if (count === 0 && !isActive) return null

  return (
    <Hint label={isActive ? "Show all" : `Show ${due.label.toLowerCase()}`}>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`${due.label}: ${count}`}
        aria-pressed={isActive}
        className={cn(
          "px-1.5 font-normal tabular-nums",
          toneClasses(tone).text,
          isActive && "bg-accent dark:bg-accent"
        )}
        onMouseDown={keepFocus}
        onClick={() => toggleFilter("due", due.value)}
      >
        <LevelIcon />
        {count}
        <span className="hidden xl:inline">{due.label.toLowerCase()}</span>
      </Button>
    </Hint>
  )
}
