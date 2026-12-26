import { useEffect, useState } from "react"
import { listen } from "@tauri-apps/api/event"

import { useClickableHeight } from "@/features/capture/hooks/use-clickable-height"
import { useCloseOnEscape } from "@/features/capture/hooks/use-close-on-escape"
import { closeCapture } from "@/features/capture/services/close-capture"
import { returnToField } from "@/features/capture/utils/return-to-field"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useStatuses } from "@/features/workflow/queries/use-statuses"

import { CreateTaskForm } from "@/features/tasks/components/forms/create-task-form"

const CAPTURE_OPENED_EVENT = "capture-opened"

export function CapturePage() {
  const { data: statuses } = useStatuses()
  const card = useClickableHeight(statuses !== undefined)
  const [form, setForm] = useState(0)
  const unsaved = useTaskDialogStore((state) => state.unsaved)
  const keepUnsaved = useTaskDialogStore((state) => state.keepUnsaved)

  useCloseOnEscape()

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
          onClose={() => void closeCapture()}
          onCreated={(_taskId, keepOpen) => {
            if (keepOpen) return
            keepUnsaved(null)
            setForm((current) => current + 1)
            void closeCapture()
          }}
        />
      </div>
    </main>
  )
}
