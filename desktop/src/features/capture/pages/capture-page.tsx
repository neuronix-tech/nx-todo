import { useEffect, useState } from "react"
import { listen } from "@tauri-apps/api/event"

import { closeCapture } from "@/features/capture/services/close-capture"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { NewTask } from "@/types/bindings/tasks"

import { CreateTaskForm } from "@/features/tasks/components/forms/create-task-form"

const CAPTURE_OPENED_EVENT = "capture-opened"

export function CapturePage() {
  const { data: statuses } = useStatuses()
  const [session, setSession] = useState(0)
  const [unsaved, setUnsaved] = useState<Partial<NewTask>>({})

  useEffect(() => {
    document.documentElement.dataset.window = "capture"
    const subscription = listen(CAPTURE_OPENED_EVENT, () =>
      setSession((current) => current + 1)
    )
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) void closeCapture()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [])

  if (!statuses) return null

  return (
    <main
      className="h-full p-3"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) void closeCapture()
      }}
    >
      <div className="rounded-xl border bg-popover text-popover-foreground shadow-lg">
        <CreateTaskForm
          key={session}
          draft={unsaved}
          onDraftChange={setUnsaved}
          onClose={() => void closeCapture()}
          onCreated={(_taskId, keepOpen) => {
            if (keepOpen) return
            setUnsaved({})
            void closeCapture()
          }}
        />
      </div>
    </main>
  )
}
