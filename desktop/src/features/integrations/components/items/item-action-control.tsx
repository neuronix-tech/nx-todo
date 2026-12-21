import { useRunItemAction } from "@/features/integrations/queries/use-run-item-action"
import { dueLabel } from "@/features/tasks/utils/due-label"
import { useToday } from "@/hooks/dates/use-today"
import type { ItemAction } from "@/types/bindings/integrations"
import type { Resource } from "@/types/bindings/resources"

import { DatePicker } from "@/components/forms/date-picker"
import { OptionPicker } from "@/components/forms/option-picker"
import { Button } from "@/components/ui/button"
import { IconCalendar } from "@tabler/icons-react"

interface ItemActionControlProps {
  resource: Resource
  action: ItemAction
}

export function ItemActionControl({
  resource,
  action,
}: ItemActionControlProps) {
  const { mutate, isPending } = useRunItemAction(resource.id)
  const today = useToday()
  const label = `${action.label} of ${resource.title}`
  const selected = action.options.find(
    (option) => option.value === action.value
  )

  function run(value: string) {
    mutate({ action, value })
  }

  if (action.input === "choice") {
    return (
      <OptionPicker
        label={label}
        placeholder={`Set ${action.label.toLowerCase()}...`}
        options={action.options}
        selected={action.value ? [action.value] : []}
        onChange={([value]) => value && run(value)}
      >
        <span className="text-muted-foreground">{action.label}</span>
        <span className="truncate">{selected?.label ?? action.value}</span>
      </OptionPicker>
    )
  }
  if (action.input === "date") {
    return (
      <DatePicker
        label={label}
        value={action.value}
        noneLabel="No date"
        onChange={(value) => run(value ?? "")}
      >
        <IconCalendar />
        {action.value ? dueLabel(action.value, today, true) : action.label}
      </DatePicker>
    )
  }
  return (
    <Button
      variant="outline"
      size="sm"
      isLoading={isPending}
      onClick={() => run("")}
    >
      {action.label}
    </Button>
  )
}
