import { useTagOptions } from "@/features/tags/hooks/use-tag-options"
import { createTag } from "@/features/tags/services/create-tag"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { cn } from "@/lib/utils"

import { OptionPicker } from "@/components/forms/option-picker"
import { IconTag } from "@tabler/icons-react"

interface TagPickerProps {
  value: string[]
  variant?: "outline" | "ghost"
  onChange: (tagIds: string[]) => void
}

export function TagPicker({ value, variant, onChange }: TagPickerProps) {
  const options = useTagOptions()
  const selected = options.filter((option) => value.includes(option.value))
  const { mutate: create } = useDesktopMutation(createTag, {
    onSuccess: (tag) => onChange([...value, tag.id]),
  })

  const emptyLabel = variant === "ghost" ? "Add tags" : "Tags"

  return (
    <OptionPicker
      isMultiple
      label="Tags"
      placeholder="Add tags..."
      createLabel="Create tag"
      variant={variant}
      className={cn(value.length === 0 && "text-muted-foreground")}
      options={options}
      selected={value}
      onChange={onChange}
      onCreate={create}
    >
      <IconTag />
      <span className="truncate">
        {selected.map((option) => option.label).join(", ") || emptyLabel}
      </span>
    </OptionPicker>
  )
}
