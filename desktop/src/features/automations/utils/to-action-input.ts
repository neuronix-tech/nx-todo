import type { AutomationStep } from "@/features/automations/types/automation-step"
import { readItemStep } from "@/features/automations/utils/item-step"

export function toActionInput({ kind, value }: AutomationStep) {
  const change = readItemStep(kind, value)
  return change ? { kind: "changeItem", value: change } : { kind, value }
}
