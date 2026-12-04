import type { AutomationDraft } from "@/features/automations/types/automation-draft"
import type { AutomationStep } from "@/features/automations/types/automation-step"
import type {
  Action,
  Automation,
  Condition,
} from "@/types/bindings/automations"

function toStep(step: Action | Condition): AutomationStep {
  return {
    id: crypto.randomUUID(),
    kind: step.kind,
    value: "value" in step ? step.value : "",
  }
}

export function buildDraft(automation: Automation | null): AutomationDraft {
  if (!automation) {
    return {
      name: "",
      trigger: "taskStatusChanged",
      triggerValue: null,
      conditions: [],
      actions: [{ id: crypto.randomUUID(), kind: "notify", value: "" }],
    }
  }
  const { trigger, triggerValue, conditions, actions } = automation.definition
  return {
    name: automation.name,
    trigger,
    triggerValue,
    conditions: conditions.map(toStep),
    actions: actions.map(toStep),
  }
}
