import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import type { DueLevel } from "@/features/tasks/utils/due-level"
import { toneClasses } from "@/lib/colors/tones"
import type { DueFilter } from "@/types/bindings/views"

const LEVELS: Record<DueFilter, DueLevel> = {
  overdue: "late",
  today: "today",
  soon: "soon",
  week: "later",
}

export function DueFilterIcon({ due }: { due: DueFilter }) {
  const { tone, icon: LevelIcon } = DUE_LEVELS[LEVELS[due]]
  return <LevelIcon className={toneClasses(tone).text} />
}
