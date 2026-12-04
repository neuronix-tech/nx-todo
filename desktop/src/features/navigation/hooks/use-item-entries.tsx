import { addDays, nextMonday } from "date-fns"

import { useItemDetails } from "@/features/integrations/queries/use-item-details"
import { useRunItemAction } from "@/features/integrations/queries/use-run-item-action"
import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import { toDateKey } from "@/lib/format/dates"

import { IconCalendar, IconCheck, IconSend } from "@tabler/icons-react"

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
    scope?.action.input === "choice"
  )
  const { mutate } = useRunItemAction(resourceId)
  if (!scope) return []
  const { resource, action } = scope
  const current =
    details?.actions.find((option) => option.key === action.key) ?? action
  const group = `${action.label} of ${resource.title}`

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
