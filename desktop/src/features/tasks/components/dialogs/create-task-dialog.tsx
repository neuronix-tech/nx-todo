import { useNavigate } from "react-router"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useLastPresent } from "@/hooks/dom/use-last-present"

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
  const focusTask = useTaskFocusStore((state) => state.focusTask)
  const navigate = useNavigate()
  const shownDraft = useLastPresent(draft)

  function handleCreated(taskId: string) {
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
        showCloseButton={false}
        className="top-1/4 translate-y-0 gap-0 p-0 sm:max-w-xl"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>New task</DialogTitle>
        </DialogHeader>
        {shownDraft && (
          <CreateTaskForm
            key={opening}
            draft={shownDraft}
            onCreated={handleCreated}
            onDraftChange={keepUnsaved}
            onConnect={handleConnect}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
