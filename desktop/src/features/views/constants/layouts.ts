import type { ViewLayout } from "@/types/bindings/views"

import {
  IconCalendar,
  IconLayoutKanban,
  IconList,
  IconTable,
  type Icon,
} from "@tabler/icons-react"

export const LAYOUTS: { value: ViewLayout; label: string; icon: Icon }[] = [
  { value: "board", label: "Board", icon: IconLayoutKanban },
  { value: "list", label: "List", icon: IconList },
  { value: "table", label: "Table", icon: IconTable },
  { value: "calendar", label: "Calendar", icon: IconCalendar },
]
