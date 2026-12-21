import { useMergeTasks } from "@/features/duplicates/hooks/use-merge-tasks"
import { useTaskOptions } from "@/features/tasks/hooks/reading/use-task-options"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import type { Task } from "@/types/bindings/tasks"

import { OptionList } from "@/components/forms/option-list"

interface MergeListProps {
  task: Task
  onDone: () => void
}

export function MergeList({ task, onDone }: MergeListProps) {
  const { data: tasks = [] } = useTasks()
  const options = useTaskOptions([task.id])
  const askToMerge = useMergeTasks()

  function handleSelect(otherId: string) {
    const other = tasks.find(({ id }) => id === otherId)
    onDone()
    if (other) askToMerge(task, other)
  }

  return (
    <OptionList
      placeholder="Choose the task to merge into this one..."
      options={options}
      selected={[]}
      onSelect={handleSelect}
    />
  )
}
