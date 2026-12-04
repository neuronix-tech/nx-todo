import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"

import { CONDITIONS } from "@/features/automations/constants/steps"
import { automationSchema } from "@/features/automations/schemas/automation-schema"
import { saveAutomation } from "@/features/automations/services/save-automation"
import { useActionDetails } from "@/features/automations/hooks/use-action-details"
import { useAutomationDraftStore } from "@/features/automations/store/automation-draft-store"
import type { AutomationDraft } from "@/features/automations/types/automation-draft"
import { toActionInput } from "@/features/automations/utils/to-action-input"
import { buildDraft } from "@/features/automations/utils/build-draft"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { handleFormKeys } from "@/lib/keyboard/handle-form-keys"
import type { Automation, AutomationInput } from "@/types/bindings/automations"

import { successToast } from "@/components/feedback/form-toast"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { StepList } from "@/features/automations/components/forms/step-list"
import { TriggerEditor } from "@/features/automations/components/forms/trigger-editor"

export function AutomationForm({
  automation,
}: {
  automation: Automation | null
}) {
  const draftId = automation?.id ?? "new"
  const { drafts, keepDraft, forgetDraft } = useAutomationDraftStore()
  const [initial] = useState(() => buildDraft(automation))
  const draft = drafts[draftId] ?? initial
  const setDraft = (next: AutomationDraft) => keepDraft(draftId, next)
  const actionDetails = useActionDetails()
  const [error, setError] = useState<string>()
  const navigate = useNavigate()
  const { mutate, isPending } = useDesktopMutation(
    (input: AutomationInput) => saveAutomation(automation?.id ?? null, input),
    {
      onSuccess: () => {
        forgetDraft(draftId)
        successToast("Automation saved.")
        void navigate("/automations")
      },
    }
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const { name, ...definition } = draft
    const isIncomplete = draft.actions.some((step) => {
      const detail = actionDetails.find(({ kind }) => kind === step.kind)
      return (detail?.valueKind || detail?.options) && !step.value.trim()
    })
    if (isIncomplete) {
      setError("Choose a value for each step.")
      return
    }
    const result = automationSchema.safeParse({
      name,
      isEnabled: automation?.isEnabled ?? true,
      definition: {
        ...definition,
        actions: draft.actions.map(toActionInput),
      },
    })
    if (result.success) mutate(result.data)
    else setError(result.error.issues[0]?.message)
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleFormKeys}
      className="flex flex-col gap-6"
    >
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
          details={actionDetails}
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
          onClick={() => forgetDraft(draftId)}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          Save
          <Kbd className="bg-primary-foreground/15 text-primary-foreground">
            ⌘↵
          </Kbd>
        </Button>
      </div>
    </form>
  )
}
