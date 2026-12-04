import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import type { DueLevel } from "@/features/tasks/utils/due-level"
import { toneClasses } from "@/lib/colors/tones"

export function DueLevelIcon({ level }: { level: DueLevel }) {
  const { tone, icon: LevelIcon } = DUE_LEVELS[level]
  return <LevelIcon className={toneClasses(tone).text} />
}
