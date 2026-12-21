import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { tagSchema, type TagInput } from "@/features/tags/schemas/tag-schema"
import { createTag } from "@/features/tags/services/create-tag"
import { updateTag } from "@/features/tags/services/update-tag"
import { useTagDialogStore } from "@/features/tags/store/tag-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { handleFormKeys } from "@/lib/keyboard/handle-form-keys"
import type { Tag } from "@/types/bindings/tags"

import { AppDialogFooter } from "@/components/dialogs/app-dialog"
import { ColorPicker } from "@/components/forms/color-picker"
import { FormTextInput } from "@/components/forms/form-text-input"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Kbd } from "@/components/ui/kbd"

const FIRST_COLOR = "violet"

export function TagForm({ tag }: { tag: Tag | null }) {
  const close = useTagDialogStore((state) => state.close)
  const { control, handleSubmit } = useForm<TagInput>({
    resolver: zodResolver(tagSchema),
    defaultValues: { name: tag?.name ?? "", color: tag?.color ?? FIRST_COLOR },
  })
  const { mutate, isPending } = useDesktopMutation(
    async ({ name, color }: TagInput) => {
      if (tag) await updateTag(tag.id, name, color)
      else await createTag(name, color)
    },
    { onSuccess: close }
  )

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
              id="tag-name"
              label="Name"
              field={field}
              error={fieldState.error}
            />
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
        <Button type="button" variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {tag ? "Save" : "Create tag"}
          <Kbd>⌘↵</Kbd>
        </Button>
      </AppDialogFooter>
    </form>
  )
}
