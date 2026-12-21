import { useMoveSource } from "@/features/duplicates/hooks/use-move-source"
import { useMoveSourceStore } from "@/features/duplicates/store/move-source-store"
import { useTaskOptions } from "@/features/tasks/hooks/reading/use-task-options"
import { useTask } from "@/features/tasks/hooks/reading/use-task"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { OptionList } from "@/components/forms/option-list"
import { CommandDialog } from "@/components/ui/command"
import { IconPlus } from "@tabler/icons-react"

const OWN_TASK = "own"

export function MoveSourceDialog() {
  const { source, closeMove } = useMoveSourceStore()
  const shown = useLastPresent(source)
  const title = shown?.title ?? ""
  const task = useTask(shown?.taskId ?? null)
  const tasks = useTaskOptions(shown ? [shown.taskId] : [])
  const { mutate: move } = useMoveSource()
  const ownTask = {
    value: OWN_TASK,
    label: "Create a new task for it",
    icon: <IconPlus />,
  }
  const hasOthers = (task?.resources.length ?? 0) > 1

  function handleSelect(value: string) {
    closeMove()
    if (source) move({ source, taskId: value === OWN_TASK ? null : value })
  }

  return (
    <CommandDialog
      open={source !== null}
      onOpenChange={closeMove}
      title={`Move “${title}”`}
      description="Choose where to move it"
    >
      <OptionList
        key={shown?.id}
        placeholder={`Choose a task for “${title}”...`}
        options={hasOthers ? [ownTask, ...tasks] : tasks}
        selected={[]}
        onSelect={handleSelect}
      />
    </CommandDialog>
  )
}
