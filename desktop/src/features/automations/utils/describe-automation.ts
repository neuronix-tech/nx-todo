import type {
  ListValueKind,
  ValueKind,
} from "@/features/automations/constants/steps"
import type { StepDetail } from "@/features/automations/types/step-detail"
import { isListValueKind } from "@/features/automations/utils/is-list-value-kind"
import { itemStepKind } from "@/features/automations/utils/item-step"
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
  if (!isListValueKind(kind)) return ` ${value}`
  const option = options[kind].find((current) => current.value === value)
  return ` ${option?.label ?? "unknown"}`
}

export function describeAutomation(
  { definition }: Automation,
  options: ValueOptions,
  actions: StepDetail[]
): string {
  const trigger = triggerDetail(definition.trigger)
  const when =
    trigger.label +
    valueLabel(options, trigger.valueKind, definition.triggerValue)
  const steps = definition.actions.map((action) => {
    if (action.kind === "changeItem") {
      const { provider, key, value } = action.value
      const kind = itemStepKind(provider, key)
      const item = actions.find((current) => current.kind === kind)
      const option = item?.options?.find((current) => current.value === value)
      return [item?.appLabel, item?.label ?? key, option?.label ?? value]
        .filter(Boolean)
        .join(" ")
    }
    const detail = actions.find((current) => current.kind === action.kind)
    const value = "value" in action ? action.value : null
    return `${detail?.label ?? ""}${valueLabel(options, detail?.valueKind, value)}`
  })
  return `${when} → ${steps.join(", ")}`
}
