import { useMoveSource } from "@/features/duplicates/hooks/use-move-source"
import { useMoveSourceStore } from "@/features/duplicates/store/move-source-store"
import { useTaskOptions } from "@/features/tasks/hooks/use-task-options"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { OptionList } from "@/components/forms/option-list"
import { CommandDialog } from "@/components/ui/command"
import { IconPlus } from "@tabler/icons-react"

const OWN_TASK = "own"

export function MoveSourceDialog() {
  const { source, closeMove } = useMoveSourceStore()
  const shown = useLastPresent(source)
  const task = useTask(shown?.taskId ?? null)
  const tasks = useTaskOptions(shown?.taskId ?? null)
  const { mutate: move } = useMoveSource()
  const ownTask = {
    value: OWN_TASK,
    label: "A task of its own",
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
      title={`Move ${shown?.title}`}
      description="Choose its task"
    >
      <OptionList
        key={shown?.id}
        placeholder={`Move ${shown?.title} to...`}
        options={hasOthers ? [ownTask, ...tasks] : tasks}
        selected={[]}
        onSelect={handleSelect}
      />
    </CommandDialog>
  )
}
