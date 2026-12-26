import { differenceInMinutes } from "date-fns"

import { useEventTimes } from "@/features/integrations/hooks/use-event-times"
import { useRunItemActions } from "@/features/integrations/hooks/use-run-item-actions"
import { useItemDetails } from "@/features/integrations/queries/use-item-details"
import { fromInterval } from "@/features/integrations/utils/calendar/event-interval"
import { useRunItemAction } from "@/features/integrations/queries/use-run-item-action"
import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import { countOf } from "@/lib/format/count-of"
import { datePresets } from "@/lib/dates/date-presets"
import { formatDay } from "@/lib/format/dates"

import {
  IconCalendar,
  IconCalendarPlus,
  IconCheck,
  IconSend,
} from "@tabler/icons-react"

type ItemScope = Extract<PaletteScope, { kind: "items" }>

interface ItemOption {
  label: string
  value: string
  detail?: string
  keywords?: string
}

function dateOptions(): ItemOption[] {
  const presets = datePresets(new Date()).map((preset) => ({
    ...preset,
    detail: formatDay(preset.value),
  }))
  return [...presets, { label: "No due date", value: "" }]
}

export function useItemEntries(
  scope: ItemScope | null,
  search: string,
  onDone: () => void
): PaletteEntry[] {
  const resources = scope?.resources ?? []
  const [only] = resources.length === 1 ? resources : []
  const resourceId = only?.id ?? ""
  const { data: details } = useItemDetails(
    resourceId,
    only !== undefined &&
      (scope?.action.input === "choice" || scope?.action.input === "time")
  )
  const { mutate } = useRunItemAction(resourceId)
  const { mutate: runActions } = useRunItemActions()
  const { suggest } = useEventTimes()
  if (!scope) return []
  const { action } = scope
  const current =
    details?.actions.find((option) => option.key === action.key) ?? action
  const group = `${only?.title ?? countOf(resources.length, "items")}: ${action.label}`

  function run(value: string) {
    if (only) mutate({ action, value })
    else runActions({ resources, action, value })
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
  const options: ItemOption[] =
    action.input === "date" ? dateOptions() : current.options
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
    context: option.detail,
    keywords: option.keywords,
    select: () => run(option.value),
  }))
}
