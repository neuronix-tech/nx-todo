import { isListValueKind } from "@/features/automations/utils/is-list-value-kind"
import { useValueOptions } from "@/features/automations/hooks/use-value-options"
import type { StepDetail } from "@/features/automations/types/step-detail"
import type { AutomationStep } from "@/features/automations/types/automation-step"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ValuePicker } from "@/features/automations/components/forms/value-picker"
import { IconX } from "@tabler/icons-react"

interface StepEditorProps {
  details: StepDetail[]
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

  const listKind =
    detail?.valueKind && isListValueKind(detail.valueKind)
      ? detail.valueKind
      : null

  return (
    <div className="flex items-center gap-1.5 rounded-md border bg-card p-1.5">
      <ValuePicker
        label="Step"
        value={step.kind}
        options={details.map(({ kind, label, appLabel, icon }) => ({
          value: kind,
          label,
          detail: appLabel,
          icon,
        }))}
        onChange={(kind) => onChange({ ...step, kind, value: "" })}
      />
      {detail?.options && (
        <ValuePicker
          label="Value"
          value={step.value}
          options={detail.options}
          onChange={(value) => onChange({ ...step, value })}
        />
      )}
      {detail?.valueKind === "text" && (
        <Input
          aria-label={detail.label}
          placeholder="Write the text..."
          value={step.value}
          onChange={(event) => onChange({ ...step, value: event.target.value })}
        />
      )}
      {detail?.valueKind === "script" && (
        <Input
          aria-label="Command"
          placeholder="say $NX_TASK_TITLE"
          value={step.value}
          className="font-mono"
          onChange={(event) => onChange({ ...step, value: event.target.value })}
        />
      )}
      {listKind && (
        <ValuePicker
          label="Value"
          value={step.value}
          options={options[listKind]}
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
