import { useAttachLinkStore } from "@/features/resources/store/attach-link-store"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { CommandDialog } from "@/components/ui/command"
import { AttachLinkList } from "@/features/resources/components/forms/attach-link-list"

export function AttachLinkDialog() {
  const taskId = useAttachLinkStore((state) => state.taskId)
  const closeAttach = useAttachLinkStore((state) => state.closeAttach)
  const task = useLastPresent(useTask(taskId))

  return (
    <CommandDialog
      open={taskId !== null}
      onOpenChange={closeAttach}
      title="Attach a link"
      description={task?.title}
      className="sm:max-w-xl"
    >
      {task && <AttachLinkList task={task} onAttached={closeAttach} />}
    </CommandDialog>
  )
}
