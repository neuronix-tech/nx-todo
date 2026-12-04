import { useAttachStore } from "@/features/integrations/store/attach-store"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { CommandDialog } from "@/components/ui/command"
import { AttachSteps } from "@/features/integrations/components/attach/attach-steps"

export function AttachDialog() {
  const taskId = useAttachStore((state) => state.taskId)
  const opening = useAttachStore((state) => state.opening)
  const closeAttach = useAttachStore((state) => state.closeAttach)
  const task = useLastPresent(useTask(taskId))

  return (
    <CommandDialog
      open={taskId !== null}
      onOpenChange={closeAttach}
      title="Attach from your apps"
      description={task?.title}
      className="top-[12%] sm:max-w-xl"
    >
      {task && <AttachSteps key={opening} task={task} onDone={closeAttach} />}
    </CommandDialog>
  )
}
