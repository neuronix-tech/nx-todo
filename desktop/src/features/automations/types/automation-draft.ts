import type { AutomationStep } from "@/features/automations/types/automation-step"
import type { TriggerKind } from "@/types/bindings/automations"

export interface AutomationDraft {
  name: string
  trigger: TriggerKind
  triggerValue: string | null
  conditions: AutomationStep[]
  actions: AutomationStep[]
}
