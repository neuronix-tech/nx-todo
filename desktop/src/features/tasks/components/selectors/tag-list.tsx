import { useTagOptions } from "@/features/tags/hooks/use-tag-options"
import { createTag } from "@/features/tags/services/create-tag"
import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { sharedValues } from "@/features/tasks/utils/shared-values"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import { OptionList } from "@/components/forms/option-list"

export function TagList({ tasks }: { tasks: Task[] }) {
  const { mutate: change } = useChangeTasks()
  const options = useTagOptions()
  const { all, some } = sharedValues(tasks, ({ tagIds }) => tagIds)
  const { mutate: addTag } = useDesktopMutation(createTag, {
    onSuccess: ({ id }) =>
      change({ tasks, change: { field: "addTag", value: id } }),
  })

  function toggle(value: string) {
    const field = all.includes(value) ? "removeTag" : "addTag"
    change({ tasks, change: { field, value } })
  }

  return (
    <OptionList
      placeholder="Add tags..."
      createLabel="Create tag"
      options={options}
      selected={all}
      partial={some}
      onSelect={toggle}
      onCreate={addTag}
    />
  )
}
