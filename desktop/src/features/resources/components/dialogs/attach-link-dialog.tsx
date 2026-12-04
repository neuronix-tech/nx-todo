import { useAttachLinkStore } from "@/features/resources/store/attach-link-store"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { AttachLinkForm } from "@/features/resources/components/forms/attach-link-form"

export function AttachLinkDialog() {
  const taskId = useAttachLinkStore((state) => state.taskId)
  const closeAttach = useAttachLinkStore((state) => state.closeAttach)
  const task = useLastPresent(useTask(taskId))

  return (
    <AppDialog
      isOpen={taskId !== null}
      onOpenChange={closeAttach}
      title="Attach a link"
      description={task?.title}
    >
      {task && (
        <div className="px-4 pb-4">
          <AttachLinkForm autoFocus taskId={task.id} onAttached={closeAttach} />
        </div>
      )}
    </AppDialog>
  )
}
