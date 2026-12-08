import { useNavigate } from "react-router"

import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useResizeAnimation } from "@/features/tasks/hooks/use-resize-animation"
import { useCreateTaskStore } from "@/features/tasks/store/create-task-store"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import { cn } from "@/lib/utils"

import { successToast } from "@/components/feedback/form-toast"
import { CreateTaskForm } from "@/features/tasks/components/forms/create-task-form"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function CreateTaskDialog() {
  const draft = useTaskDialogStore((state) => state.draft)
  const opening = useTaskDialogStore((state) => state.opening)
  const closeCreate = useTaskDialogStore((state) => state.closeCreate)
  const keepUnsaved = useTaskDialogStore((state) => state.keepUnsaved)
  const isExpanded = useCreateTaskStore((state) => state.isExpanded)
  const focusTask = useTaskFocusStore((state) => state.focusTask)
  const { openTask } = useOpenTask()
  const navigate = useNavigate()
  const shownDraft = useLastPresent(draft)
  const content = useResizeAnimation(isExpanded)

  function handleCreated(taskId: string, keepOpen: boolean) {
    if (keepOpen) {
      successToast("Task created.", undefined, {
        label: "Open",
        onClick: () => {
          closeCreate()
          openTask(taskId)
        },
      })
      return
    }
    keepUnsaved({})
    closeCreate()
    focusTask(taskId)
  }

  function handleConnect() {
    closeCreate()
    void navigate("/integrations")
  }

  return (
    <Dialog open={draft !== null} onOpenChange={closeCreate}>
      <DialogContent
        ref={content}
        showCloseButton={false}
        className={cn(
          "translate-y-0 gap-0 overflow-hidden p-0 transition-none",
          isExpanded
            ? "top-[8vh] flex h-[84vh] flex-col sm:max-w-4xl"
            : "top-[18vh] sm:max-w-2xl"
        )}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>New task</DialogTitle>
        </DialogHeader>
        {shownDraft && (
          <CreateTaskForm
            key={opening}
            draft={shownDraft}
            canExpand
            onCreated={handleCreated}
            onDraftChange={keepUnsaved}
            onClose={closeCreate}
            onConnect={handleConnect}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
