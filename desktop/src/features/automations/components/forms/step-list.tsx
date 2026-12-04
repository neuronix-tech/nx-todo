import type { ValueKind } from "@/features/automations/constants/steps"
import type { AutomationStep } from "@/features/automations/types/automation-step"

import { Button } from "@/components/ui/button"
import { StepEditor } from "@/features/automations/components/forms/step-editor"
import { IconPlus } from "@tabler/icons-react"

interface StepListProps {
  title: string
  addLabel: string
  details: { kind: string; label: string; valueKind: ValueKind | null }[]
  steps: AutomationStep[]
  onChange: (steps: AutomationStep[]) => void
}

export function StepList({
  title,
  addLabel,
  details,
  steps,
  onChange,
}: StepListProps) {
  function addStep() {
    const kind = details[0]?.kind ?? ""
    onChange([...steps, { id: crypto.randomUUID(), kind, value: "" }])
  }

  return (
    <section className="flex flex-col gap-1.5">
      <header className="flex h-6 items-center justify-between">
        <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
        <Button type="button" variant="ghost" size="sm" onClick={addStep}>
          <IconPlus />
          {addLabel}
        </Button>
      </header>
      {steps.map((step) => (
        <StepEditor
          key={step.id}
          details={details}
          step={step}
          onChange={(next) =>
            onChange(
              steps.map((current) => (current.id === step.id ? next : current))
            )
          }
          onRemove={() =>
            onChange(steps.filter((current) => current.id !== step.id))
          }
        />
      ))}
    </section>
  )
}
