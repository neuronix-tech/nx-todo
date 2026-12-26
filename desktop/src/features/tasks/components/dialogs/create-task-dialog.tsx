import { useNavigate } from "react-router"

import { useOpenTask } from "@/features/tasks/hooks/actions/use-open-task"
import { useResizeAnimation } from "@/features/tasks/hooks/layout/use-resize-animation"
import { useCreateTaskStore } from "@/features/tasks/store/create-task-store"
import { usePlaceMarkStore } from "@/features/tasks/store/place-mark-store"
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
  const defaults = useTaskDialogStore((state) => state.defaults)
  const unsaved = useTaskDialogStore((state) => state.unsaved)
  const opening = useTaskDialogStore((state) => state.opening)
  const closeCreate = useTaskDialogStore((state) => state.closeCreate)
  const keepUnsaved = useTaskDialogStore((state) => state.keepUnsaved)
  const isExpanded = useCreateTaskStore((state) => state.isExpanded)
  const focusTask = useTaskFocusStore((state) => state.focusInPlace)
  const markPlace = usePlaceMarkStore((state) => state.mark)
  const { openTask } = useOpenTask()
  const navigate = useNavigate()
  const shownDefaults = useLastPresent(defaults)
  const content = useResizeAnimation(isExpanded)

  function handleCreated(taskId: string, keepOpen: boolean) {
    markPlace([taskId])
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
    keepUnsaved(null)
    closeCreate()
    focusTask(taskId)
  }

  function handleConnect() {
    closeCreate()
    void navigate("/integrations")
  }

  return (
    <Dialog open={defaults !== null} onOpenChange={closeCreate}>
      <DialogContent
        ref={content}
        showCloseButton={false}
        className={cn(
          "flex translate-y-0 flex-col gap-0 overflow-hidden p-0 transition-none",
          isExpanded
            ? "top-[8vh] h-[84vh] sm:max-w-4xl"
            : "top-[18vh] max-h-[78vh] sm:max-w-2xl"
        )}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>New task</DialogTitle>
        </DialogHeader>
        {shownDefaults && (
          <CreateTaskForm
            key={opening}
            defaults={shownDefaults}
            draft={unsaved}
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
