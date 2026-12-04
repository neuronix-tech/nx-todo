import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"

import { ACTIONS, CONDITIONS } from "@/features/automations/constants/steps"
import { automationSchema } from "@/features/automations/schemas/automation-schema"
import { saveAutomation } from "@/features/automations/services/save-automation"
import { buildDraft } from "@/features/automations/utils/build-draft"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Automation, AutomationInput } from "@/types/bindings/automations"

import { successToast } from "@/components/feedback/form-toast"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { StepList } from "@/features/automations/components/forms/step-list"
import { TriggerEditor } from "@/features/automations/components/forms/trigger-editor"

export function AutomationForm({
  automation,
}: {
  automation: Automation | null
}) {
  const [draft, setDraft] = useState(() => buildDraft(automation))
  const [error, setError] = useState<string>()
  const navigate = useNavigate()
  const { mutate, isPending } = useDesktopMutation(
    (input: AutomationInput) => saveAutomation(automation?.id ?? null, input),
    {
      onSuccess: () => {
        successToast("Automation saved.")
        void navigate("/automations")
      },
    }
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const { name, ...definition } = draft
    const result = automationSchema.safeParse({
      name,
      isEnabled: automation?.isEnabled ?? true,
      definition,
    })
    if (result.success) mutate(result.data)
    else setError(result.error.issues[0]?.message)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <Field className="gap-1">
          <FieldLabel htmlFor="automation-name">Name</FieldLabel>
          <Input
            id="automation-name"
            autoFocus
            autoComplete="off"
            placeholder="Notify me about urgent tasks"
            value={draft.name}
            onChange={(event) =>
              setDraft({ ...draft, name: event.target.value })
            }
          />
        </Field>
        <TriggerEditor
          trigger={draft.trigger}
          triggerValue={draft.triggerValue}
          onChange={(trigger, triggerValue) =>
            setDraft({ ...draft, trigger, triggerValue })
          }
        />
        <StepList
          title="Only if"
          addLabel="Condition"
          details={CONDITIONS}
          steps={draft.conditions}
          onChange={(conditions) => setDraft({ ...draft, conditions })}
        />
        <StepList
          title="Then"
          addLabel="Action"
          details={ACTIONS}
          steps={draft.actions}
          onChange={(actions) => setDraft({ ...draft, actions })}
        />
        {error && <FieldError>{error}</FieldError>}
      </div>
      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link to="/automations" />}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          Save
        </Button>
      </div>
    </form>
  )
}
