import { useTaskTags } from "@/features/tags/hooks/use-task-tags"
import { useTagOptions } from "@/features/tags/hooks/use-tag-options"
import { createTag } from "@/features/tags/services/create-tag"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { cn } from "@/lib/utils"

import { OptionPicker } from "@/components/forms/option-picker"
import { TagList } from "@/features/tags/components/badges/tag-list"
import { TagSummary } from "@/features/tags/components/badges/tag-summary"

interface NewTag {
  name: string
  picked: string[]
}

interface TagPickerProps {
  value: string[]
  variant?: "outline" | "ghost"
  onChange: (tagIds: string[]) => void
}

export function TagPicker({ value, variant, onChange }: TagPickerProps) {
  const options = useTagOptions()
  const tags = useTaskTags(value)
  const { mutate: create } = useDesktopMutation(
    ({ name }: NewTag) => createTag(name),
    { onSuccess: (tag, { picked }) => onChange([...picked, tag.id]) }
  )
  const isGhost = variant === "ghost"
  const hasPills = isGhost && tags.length > 0

  return (
    <OptionPicker
      isMultiple
      label="Tags"
      placeholder="Add tags..."
      createLabel="Create tag"
      variant={variant}
      className={cn(
        value.length === 0 && "text-muted-foreground",
        hasPills && "h-auto min-h-6 py-px"
      )}
      options={options}
      selected={value}
      onChange={onChange}
      onCreate={(name) => create({ name, picked: value })}
    >
      {hasPills ? (
        <TagList tags={tags} />
      ) : (
        <TagSummary tags={tags} emptyLabel={isGhost ? "Add tags" : "Tags"} />
      )}
    </OptionPicker>
  )
}
