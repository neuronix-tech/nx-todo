import { useQueryClient } from "@tanstack/react-query"
import { format, parseISO } from "date-fns"

import { deleteAlarms } from "@/features/alarms/services/delete-alarms"
import { restoreAlarms } from "@/features/alarms/services/restore-alarms"
import { saveAlarm } from "@/features/alarms/services/save-alarm"
import { setAlarmOn } from "@/features/alarms/services/set-alarm-on"
import { snoozeAlarm } from "@/features/alarms/services/snooze-alarm"
import { stopAlarm } from "@/features/alarms/services/stop-alarm"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { describePlan } from "@/features/alarms/utils/describe-plan"
import { timeLeft } from "@/features/alarms/utils/time-left"
import { offerUndo } from "@/features/tasks/utils/offer-undo"
import { pairedEntry } from "@/features/tasks/utils/paired-entry"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import type { Alarm } from "@/types/bindings/alarms"
import type { Task } from "@/types/bindings/tasks"

import { successToast } from "@/components/feedback/form-toast"

interface SaveVariables {
  id: string | null
  taskId: string
  plan: AlarmPlan
}

interface SaveForTasksVariables {
  tasks: Task[]
  plan: AlarmPlan
}

const ALARMS_KEY = ["alarms"]

function whenItRings(alarm: Alarm): string {
  const now = new Date()
  const when = describePlan(alarm, now)
  return alarm.ringsAt
    ? `${when}, ${timeLeft(parseISO(alarm.ringsAt), now)}`
    : when
}

export function useAlarmActions({ isQuiet = false } = {}) {
  const queryClient = useQueryClient()

  function patch(alarm: Alarm) {
    queryClient.setQueryData<Alarm[]>(ALARMS_KEY, (alarms) =>
      alarms?.some(({ id }) => id === alarm.id)
        ? alarms.map((current) => (current.id === alarm.id ? alarm : current))
        : [...(alarms ?? []), alarm]
    )
  }

  const {
    mutate: save,
    mutateAsync: saveNow,
    isPending: isSaving,
  } = useDesktopMutation(
    ({ id, taskId, plan }: SaveVariables) => saveAlarm(id, { ...plan, taskId }),
    {
      onSuccess: (alarm, { id }) => {
        patch(alarm)
        if (id) {
          successToast("Alarm saved.", whenItRings(alarm))
          return
        }
        offerUndo(
          "Alarm set.",
          pairedEntry(
            whenItRings(alarm),
            () => deleteAlarms([alarm.id]),
            () => restoreAlarms([alarm])
          )
        )
      },
    }
  )

  const { mutate: saveForTasks } = useDesktopMutation(
    async ({ tasks, plan }: SaveForTasksVariables) => {
      const saved: Alarm[] = []
      for (const { id } of tasks) {
        saved.push(await saveAlarm(null, { ...plan, taskId: id }))
      }
      return saved
    },
    {
      onSuccess: (alarms) => {
        for (const alarm of alarms) patch(alarm)
        const [first] = alarms
        if (!first) return
        offerUndo(
          alarms.length === 1
            ? "Alarm set."
            : `${countOf(alarms.length, "alarms")} set.`,
          pairedEntry(
            whenItRings(first),
            () => deleteAlarms(alarms.map(({ id }) => id)),
            () => restoreAlarms(alarms)
          )
        )
      },
    }
  )

  const { mutate: turn } = useDesktopMutation(
    ({ alarm, isOn }: { alarm: Alarm; isOn: boolean }) =>
      setAlarmOn(alarm.id, isOn),
    { onSuccess: patch }
  )

  const { mutate: stop } = useDesktopMutation(
    (alarm: Alarm) => stopAlarm(alarm.id),
    { onSuccess: patch }
  )

  const { mutate: snooze } = useDesktopMutation(
    ({ alarm, until }: { alarm: Alarm; until: Date }) =>
      snoozeAlarm(alarm.id, until),
    {
      onSuccess: (alarm) => {
        patch(alarm)
        if (alarm.ringsAt && !isQuiet) {
          successToast(
            `Snoozed until ${format(parseISO(alarm.ringsAt), "h:mm a")}.`
          )
        }
      },
    }
  )

  const { mutate: remove } = useDesktopMutation(
    (alarms: Alarm[]) => deleteAlarms(alarms.map(({ id }) => id)),
    {
      onSuccess: (deleted) => {
        const ids = new Set(deleted.map(({ id }) => id))
        queryClient.setQueryData<Alarm[]>(ALARMS_KEY, (alarms) =>
          alarms?.filter(({ id }) => !ids.has(id))
        )
        offerUndo(
          deleted.length === 1
            ? "Alarm deleted."
            : `${countOf(deleted.length, "alarms")} deleted.`,
          pairedEntry(
            deleted.length === 1 && deleted[0] ? whenItRings(deleted[0]) : "",
            () => restoreAlarms(deleted),
            () => deleteAlarms(deleted.map(({ id }) => id))
          )
        )
      },
    }
  )

  function toggle(alarm: Alarm, isOn: boolean) {
    patch({ ...alarm, isOn, isSnoozed: false, ringingSince: null })
    turn({ alarm, isOn })
  }

  return { save, saveNow, isSaving, saveForTasks, toggle, stop, snooze, remove }
}
