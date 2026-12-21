import { useTaskAlarms } from "@/features/alarms/hooks/use-task-alarms"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import type { Task } from "@/types/bindings/tasks"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { AlarmList } from "@/features/alarms/components/list/alarm-list"
import { AlarmRow } from "@/features/alarms/components/list/alarm-row"
import { TaskSection } from "@/features/tasks/components/detail/task-section"
import { IconAlarmPlus } from "@tabler/icons-react"

export function TaskAlarms({ task }: { task: Task }) {
  const alarms = useTaskAlarms(task.id)
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)
  const shortcut = useShortcutLabel("setAlarm")

  return (
    <TaskSection title="Alarms">
      {alarms.length > 0 && (
        <AlarmList>
          {alarms.map((alarm) => (
            <AlarmRow key={alarm.id} alarm={alarm} />
          ))}
        </AlarmList>
      )}
      <Button
        variant="outline"
        className="w-full justify-start text-muted-foreground"
        onClick={() => openQuickPicker([task.id], "alarm")}
      >
        <IconAlarmPlus />
        {alarms.length > 0 ? "Add alarm" : "Set alarm"}
        <Kbd className="ml-auto">{shortcut}</Kbd>
      </Button>
    </TaskSection>
  )
}
