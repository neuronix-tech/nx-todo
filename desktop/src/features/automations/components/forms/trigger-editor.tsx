import {
  isTriggerKind,
  triggerDetail,
  TRIGGERS,
} from "@/features/automations/constants/triggers"
import { useValueOptions } from "@/features/automations/hooks/use-value-options"
import type { TriggerKind } from "@/types/bindings/automations"

import { ValuePicker } from "@/features/automations/components/forms/value-picker"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconChecklist } from "@tabler/icons-react"

const ANY = "any"

interface TriggerEditorProps {
  trigger: TriggerKind
  triggerValue: string | null
  onChange: (trigger: TriggerKind, triggerValue: string | null) => void
}

export function TriggerEditor({
  trigger,
  triggerValue,
  onChange,
}: TriggerEditorProps) {
  const options = useValueOptions()
  const { valueKind } = triggerDetail(trigger)

  function handleTrigger(value: string) {
    if (isTriggerKind(value)) onChange(value, null)
  }

  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="flex h-6 items-center text-xs font-medium text-muted-foreground">
        When
      </h3>
      <div className="flex items-center gap-1.5 rounded-md border bg-card p-1.5">
        <ValuePicker
          label="Trigger"
          value={trigger}
          options={TRIGGERS.map((option) => ({
            value: option.value,
            label: option.label,
            icon:
              option.provider === "nx-todo" ? (
                <IconChecklist />
              ) : (
                <ResourceIcon provider={option.provider} />
              ),
          }))}
          onChange={handleTrigger}
        />
        {valueKind && (
          <ValuePicker
            label="Trigger value"
            value={triggerValue ?? ANY}
            options={[
              {
                value: ANY,
                label: valueKind === "priority" ? "Anything" : "Any status",
              },
              ...options[valueKind],
            ]}
            onChange={(value) =>
              onChange(trigger, value === ANY ? null : value)
            }
          />
        )}
      </div>
    </section>
  )
}
