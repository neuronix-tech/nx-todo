import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useAlarmDialogStore } from "@/features/alarms/store/alarm-dialog-store"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { useTask } from "@/features/tasks/hooks/reading/use-task"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { AlarmForm } from "@/features/alarms/components/forms/alarm-form"

export function AlarmDialog() {
  const editing = useAlarmDialogStore((state) => state.editing)
  const opening = useAlarmDialogStore((state) => state.opening)
  const close = useAlarmDialogStore((state) => state.closeEditor)
  const task = useTask(editing?.taskId ?? null)
  const { save, remove, isSaving } = useAlarmActions()
  const alarm = editing?.alarm ?? null
  const isEditing = editing !== null && task !== null

  function saveToTask(plan: AlarmPlan) {
    if (editing) save({ id: alarm?.id ?? null, taskId: editing.taskId, plan })
    close()
  }

  function deleteAlarm() {
    if (alarm) remove([alarm])
  }

  return (
    <AppDialog
      isOpen={isEditing}
      onOpenChange={(isOpen) => !isOpen && close()}
      title={alarm ? "Edit alarm" : "New alarm"}
      description={task?.title}
      size="2xl"
      contentClassName="top-[18vh] translate-y-0"
    >
      {isEditing && (
        <AlarmForm
          key={opening}
          start={alarm}
          submitLabel={alarm ? "Save" : "Set alarm"}
          isSaving={isSaving}
          onSave={saveToTask}
          onDelete={alarm ? deleteAlarm : undefined}
          onClose={close}
        />
      )}
    </AppDialog>
  )
}
