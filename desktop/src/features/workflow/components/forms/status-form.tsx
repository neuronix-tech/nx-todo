import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { STATUS_CATEGORIES } from "@/features/workflow/constants/status-categories"
import { statusSchema } from "@/features/workflow/schemas/status-schema"
import { createStatus } from "@/features/workflow/services/create-status"
import { updateStatus } from "@/features/workflow/services/update-status"
import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Status, StatusInput } from "@/types/bindings/workflow"

import { AppDialogFooter } from "@/components/dialogs/app-dialog"
import { FormTextInput } from "@/components/forms/form-text-input"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ColorPicker } from "@/features/workflow/components/forms/color-picker"

export function StatusForm({ status }: { status: Status | null }) {
  const closeForm = useStatusDialogStore((state) => state.closeForm)
  const { control, handleSubmit } = useForm<StatusInput>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      name: status?.name ?? "",
      color: status?.color ?? "blue",
      category: status?.category ?? "active",
    },
  })
  const { mutate, isPending } = useDesktopMutation(
    (input: StatusInput) =>
      status ? updateStatus(status.id, input) : createStatus(input),
    { onSuccess: closeForm }
  )

  return (
    <form onSubmit={handleSubmit((input) => mutate(input))}>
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
              <FieldLabel>Meaning</FieldLabel>
              <ToggleGroup
                variant="outline"
                spacing={0}
                value={[field.value]}
                onValueChange={([value]) => value && field.onChange(value)}
              >
                {STATUS_CATEGORIES.map((category) => (
                  <ToggleGroupItem key={category.value} value={category.value}>
                    {category.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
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
        </Button>
      </AppDialogFooter>
    </form>
  )
}
