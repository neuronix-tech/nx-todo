import { useTaskOptions } from "@/features/tasks/hooks/reading/use-task-options"
import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { sharedValues } from "@/features/tasks/utils/shared-values"
import type { Task } from "@/types/bindings/tasks"

import { OptionList } from "@/components/forms/option-list"

export function BlockerList({ tasks }: { tasks: Task[] }) {
  const { mutate: change } = useChangeTasks()
  const options = useTaskOptions(tasks.map(({ id }) => id))
  const { all, some } = sharedValues(tasks, ({ blockerIds }) => blockerIds)

  function toggle(value: string) {
    const field = all.includes(value) ? "removeBlocker" : "addBlocker"
    change({ tasks, change: { field, value } })
  }

  return (
    <OptionList
      placeholder={
        tasks.length === 1
          ? "Choose the tasks that block this one..."
          : "Choose the tasks that block these..."
      }
      options={options}
      selected={all}
      partial={some}
      onSelect={toggle}
    />
  )
}
