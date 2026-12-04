import { ACTIONS } from "@/features/automations/constants/steps"
import type {
  ListValueKind,
  ValueKind,
} from "@/features/automations/constants/steps"
import { triggerDetail } from "@/features/automations/constants/triggers"
import type { Automation } from "@/types/bindings/automations"

import type { PickerOption } from "@/components/forms/option-list"

type ValueOptions = Record<ListValueKind, PickerOption[]>

function valueLabel(
  options: ValueOptions,
  kind: ValueKind | null | undefined,
  value: string | null
): string {
  if (!kind) return ""
  if (value === null) return kind === "priority" ? " anything" : " any status"
  if (kind === "script") return ` ${value}`
  const option = options[kind].find((current) => current.value === value)
  return ` ${option?.label ?? "unknown"}`
}

export function describeAutomation(
  { definition }: Automation,
  options: ValueOptions
): string {
  const trigger = triggerDetail(definition.trigger)
  const when =
    trigger.label +
    valueLabel(options, trigger.valueKind, definition.triggerValue)
  const steps = definition.actions.map((action) => {
    const detail = ACTIONS.find((current) => current.kind === action.kind)
    const value = "value" in action ? action.value : null
    return `${detail?.label ?? ""}${valueLabel(options, detail?.valueKind, value)}`
  })
  return `${when} → ${steps.join(", ")}`
}
