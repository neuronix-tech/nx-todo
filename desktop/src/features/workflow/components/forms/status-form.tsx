import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"

import {
  STATUS_CATEGORIES,
  statusCategory,
} from "@/features/workflow/constants/status-categories"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { statusSchema } from "@/features/workflow/schemas/status-schema"
import { createStatus } from "@/features/workflow/services/create-status"
import { updateStatus } from "@/features/workflow/services/update-status"
import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import { lastStatusReason } from "@/features/workflow/utils/last-status-reason"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { handleFormKeys } from "@/lib/keyboard/handle-form-keys"
import type {
  Status,
  StatusCategory,
  StatusInput,
} from "@/types/bindings/workflow"

import { AppDialogFooter } from "@/components/dialogs/app-dialog"
import { FormTextInput } from "@/components/forms/form-text-input"
import { OptionPicker } from "@/components/forms/option-picker"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Kbd } from "@/components/ui/kbd"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"
import { ColorPicker } from "@/components/forms/color-picker"

const CATEGORY_OPTIONS = STATUS_CATEGORIES.map(({ value, label, color }) => ({
  value,
  label,
  icon: <StatusIcon status={{ category: value, color }} />,
}))

interface StatusFormProps {
  status: Status | null
  category: StatusCategory
}

export function StatusForm({ status, category }: StatusFormProps) {
  const { data: statuses = [] } = useStatuses()
  const closeForm = useStatusDialogStore((state) => state.closeForm)
  const { control, handleSubmit } = useForm<StatusInput>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      name: status?.name ?? "",
      color: status?.color ?? statusCategory(category)?.color ?? "blue",
      category,
    },
  })
  const { mutate, isPending } = useDesktopMutation(
    (input: StatusInput) =>
      status ? updateStatus(status.id, input) : createStatus(input),
    { onSuccess: closeForm }
  )

  const shownColor = useWatch({ control, name: "color" })
  const isLast =
    status !== null &&
    statuses.filter((other) => other.category === status.category).length === 1

  return (
    <form
      onSubmit={handleSubmit((input) => mutate(input))}
      onKeyDown={handleFormKeys}
    >
      <div className="flex flex-col gap-4 px-4 py-2">
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <FormTextInput
              autoFocus
              id="status-name"
              label="Name"
              field={field}
              error={fieldState.error}
            />
          )}
        />
        <Controller
          name="category"
          control={control}
          render={({ field }) => (
            <Field className="gap-1">
              <FieldLabel>Category</FieldLabel>
              <div>
                {isLast ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    disabled
                  >
                    <StatusIcon
                      status={{ category: field.value, color: shownColor }}
                    />
                    {statusCategory(field.value)?.label}
                  </Button>
                ) : (
                  <OptionPicker
                    label="Category"
                    className="w-full"
                    placeholder="Choose a category..."
                    options={CATEGORY_OPTIONS}
                    selected={[field.value]}
                    onChange={([value]) => value && field.onChange(value)}
                  >
                    <StatusIcon
                      status={{ category: field.value, color: shownColor }}
                    />
                    {statusCategory(field.value)?.label}
                  </OptionPicker>
                )}
              </div>
              {isLast && (
                <FieldDescription>
                  {lastStatusReason(category)}
                </FieldDescription>
              )}
            </Field>
          )}
        />
        <Controller
          name="color"
          control={control}
          render={({ field }) => (
            <Field className="gap-1">
              <FieldLabel>Color</FieldLabel>
              <ColorPicker value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
      </div>
      <AppDialogFooter>
        <Button type="button" variant="ghost" onClick={closeForm}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          Save
          <Kbd>⌘↵</Kbd>
        </Button>
      </AppDialogFooter>
    </form>
  )
}
