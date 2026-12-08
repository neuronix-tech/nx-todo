import { addDays, differenceInMinutes, nextMonday } from "date-fns"

import { useEventTimes } from "@/features/integrations/hooks/use-event-times"
import { useItemDetails } from "@/features/integrations/queries/use-item-details"
import { fromInterval } from "@/features/integrations/utils/calendar/event-interval"
import { useRunItemAction } from "@/features/integrations/queries/use-run-item-action"
import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import { toDateKey } from "@/lib/format/dates"

import {
  IconCalendar,
  IconCalendarPlus,
  IconCheck,
  IconSend,
} from "@tabler/icons-react"

type ItemScope = Extract<PaletteScope, { kind: "item" }>

function dateOptions() {
  const today = new Date()
  return [
    { label: "Today", value: toDateKey(today) },
    { label: "Tomorrow", value: toDateKey(addDays(today, 1)) },
    { label: "Next week", value: toDateKey(nextMonday(today)) },
    { label: "No due date", value: "" },
  ]
}

export function useItemEntries(
  scope: ItemScope | null,
  search: string,
  onDone: () => void
): PaletteEntry[] {
  const resourceId = scope?.resource.id ?? ""
  const { data: details } = useItemDetails(
    resourceId,
    scope?.action.input === "choice" || scope?.action.input === "time"
  )
  const { mutate } = useRunItemAction(resourceId)
  const { suggest } = useEventTimes()
  if (!scope) return []
  const { resource, action } = scope
  const current =
    details?.actions.find((option) => option.key === action.key) ?? action
  const group = `${resource.title}: ${action.label}`

  function run(value: string) {
    mutate({ action, value })
    onDone()
  }

  if (action.input === "text") {
    const text = search.trim()
    return text
      ? [
          {
            id: "send",
            group,
            icon: <IconSend />,
            title: text,
            select: () => run(text),
          },
        ]
      : []
  }
  if (action.input === "time") {
    const time = current.value ? fromInterval(current.value) : null
    const minutes =
      time && !time.isAllDay
        ? differenceInMinutes(time.end, time.start)
        : undefined
    return suggest(search, null, minutes).map((option) => ({
      id: `time ${option.value}`,
      group,
      icon: <IconCalendarPlus />,
      title: option.label,
      context: option.detail,
      select: () => run(option.value),
    }))
  }
  const options = action.input === "date" ? dateOptions() : current.options
  return options.map((option) => ({
    id: `option ${option.value}`,
    group,
    icon:
      action.input === "date" ? (
        <IconCalendar />
      ) : (
        <IconCheck
          className={option.value === current.value ? undefined : "opacity-0"}
        />
      ),
    title: option.label,
    select: () => run(option.value),
  }))
}
