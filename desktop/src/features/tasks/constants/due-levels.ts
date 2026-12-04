import type { DueLevel } from "@/features/tasks/utils/due-level"
import type { Tone } from "@/lib/colors/tones"

import {
  IconAlertTriangle,
  IconCalendar,
  IconClock,
  IconClockExclamation,
  type Icon,
} from "@tabler/icons-react"

export const DUE_LEVELS: Record<DueLevel, { tone: Tone; icon: Icon }> = {
  late: { tone: "red", icon: IconAlertTriangle },
  today: { tone: "orange", icon: IconClockExclamation },
  soon: { tone: "yellow", icon: IconClock },
  later: { tone: "zinc", icon: IconCalendar },
}
