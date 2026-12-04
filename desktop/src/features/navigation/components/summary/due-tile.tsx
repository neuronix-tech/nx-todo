import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import type { DueFilterOption } from "@/features/views/constants/due-filters"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { toneClasses } from "@/lib/colors/tones"
import { keepFocus } from "@/lib/pointer/keep-focus"
import { cn } from "@/lib/utils"

interface DueTileProps {
  due: DueFilterOption
  count: number
}

export function DueTile({ due, count }: DueTileProps) {
  const { filters, toggleFilter } = usePageView()
  const isActive = filters.due.includes(due.value)
  const { tone, icon: LevelIcon } = DUE_LEVELS[due.level]

  return (
    <button
      type="button"
      onMouseDown={keepFocus}
      aria-label={`${due.label}: ${count}`}
      aria-pressed={isActive}
      onClick={() => toggleFilter("due", due.value)}
      className={cn(
        "flex h-12 min-w-0 items-center gap-2.5 rounded-lg border px-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
        count > 0
          ? cn("border-current/40", toneClasses(tone).badge)
          : "text-muted-foreground",
        isActive && "border-current ring-2 ring-current"
      )}
    >
      <LevelIcon className="size-5 shrink-0" />
      <span className="text-2xl font-bold tabular-nums">{count}</span>
      <span className="truncate text-sm font-medium">{due.label}</span>
    </button>
  )
}
