import { useEffect, useState } from "react"
import { listen } from "@tauri-apps/api/event"

import { returnToField } from "@/features/capture/utils/return-to-field"
import { useMessageSender } from "@/features/messages/hooks/use-message-sender"
import { useClickableHeight } from "@/features/panels/hooks/use-clickable-height"
import { useCloseOnEscape } from "@/features/panels/hooks/use-close-on-escape"
import { closePanel } from "@/features/panels/services/close-panel"
import { openTaskFromPanel } from "@/features/panels/services/open-task-from-panel"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useStatuses } from "@/features/workflow/queries/use-statuses"

import { successToast } from "@/components/feedback/form-toast"
import { CreateTaskForm } from "@/features/tasks/components/forms/create-task-form"

const CAPTURE_OPENED_EVENT = "capture-opened"

export function CapturePage() {
  const { data: statuses } = useStatuses()
  const card = useClickableHeight(statuses !== undefined)
  const [form, setForm] = useState(0)
  const { mutate: openTask } = useDesktopMutation(openTaskFromPanel)
  const unsaved = useTaskDialogStore((state) => state.unsaved)
  const keepUnsaved = useTaskDialogStore((state) => state.keepUnsaved)

  useCloseOnEscape()
  useMessageSender()

  useEffect(() => {
    document.documentElement.dataset.window = "capture"
    const subscription = listen(CAPTURE_OPENED_EVENT, () => {
      if (useTaskDialogStore.getState().unsaved) returnToField()
      else setForm((current) => current + 1)
    })
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [])

  function handleCreated(taskId: string, keepOpen: boolean) {
    successToast("Task created.", undefined, {
      label: "Open",
      onClick: () => openTask(taskId),
    })
    if (keepOpen) return
    keepUnsaved(null)
    setForm((current) => current + 1)
    void closePanel()
  }

  if (!statuses) return null

  return (
    <main className="p-3">
      <div
        ref={card}
        className="flex max-h-[calc(100vh-1.5rem)] flex-col rounded-xl border bg-popover text-popover-foreground shadow-lg"
      >
        <CreateTaskForm
          key={form}
          draft={unsaved}
          onDraftChange={keepUnsaved}
          onClose={() => void closePanel()}
          onCreated={handleCreated}
        />
      </div>
    </main>
  )
}
