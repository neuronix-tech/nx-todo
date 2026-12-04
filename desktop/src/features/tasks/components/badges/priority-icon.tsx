import { priorityDefinition } from "@/features/tasks/constants/priorities"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"
import type { Priority } from "@/types/bindings/tasks"

import {
  IconAlertSquareRoundedFilled,
  IconAntennaBars3,
  IconAntennaBars4,
  IconAntennaBars5,
  IconMinus,
  type Icon,
} from "@tabler/icons-react"

const ICONS: Record<Priority, Icon> = {
  urgent: IconAlertSquareRoundedFilled,
  high: IconAntennaBars5,
  medium: IconAntennaBars4,
  low: IconAntennaBars3,
  none: IconMinus,
}

interface PriorityIconProps {
  priority: Priority
  className?: string
}

export function PriorityIcon({ priority, className }: PriorityIconProps) {
  const PriorityGlyph = ICONS[priority]
  return (
    <PriorityGlyph
      aria-label={priorityDefinition(priority).label}
      className={cn(
        "size-3.5 shrink-0",
        toneClasses(priorityDefinition(priority).tone).text,
        className
      )}
    />
  )
}
