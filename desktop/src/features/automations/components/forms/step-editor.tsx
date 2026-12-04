import type { ValueKind } from "@/features/automations/constants/steps"
import { useValueOptions } from "@/features/automations/hooks/use-value-options"
import type { AutomationStep } from "@/features/automations/types/automation-step"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ValuePicker } from "@/features/automations/components/forms/value-picker"
import { IconX } from "@tabler/icons-react"

interface StepEditorProps {
  details: { kind: string; label: string; valueKind: ValueKind | null }[]
  step: AutomationStep
  onChange: (step: AutomationStep) => void
  onRemove: () => void
}

export function StepEditor({
  details,
  step,
  onChange,
  onRemove,
}: StepEditorProps) {
  const options = useValueOptions()
  const detail = details.find((current) => current.kind === step.kind)

  return (
    <div className="flex items-center gap-1.5 rounded-md border bg-card p-1.5">
      <ValuePicker
        label="Step"
        value={step.kind}
        options={details.map(({ kind, label }) => ({ value: kind, label }))}
        onChange={(kind) => onChange({ ...step, kind, value: "" })}
      />
      {detail?.valueKind === "script" && (
        <Input
          aria-label="Command"
          placeholder="say $NX_TASK_TITLE"
          value={step.value}
          className="font-mono"
          onChange={(event) => onChange({ ...step, value: event.target.value })}
        />
      )}
      {detail?.valueKind && detail.valueKind !== "script" && (
        <ValuePicker
          label="Value"
          value={step.value}
          options={options[detail.valueKind]}
          onChange={(value) => onChange({ ...step, value })}
        />
      )}
      <Hint label="Remove step">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Remove step"
          className="ml-auto"
          onClick={onRemove}
        >
          <IconX />
        </Button>
      </Hint>
    </div>
  )
}
