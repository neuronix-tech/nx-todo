import { useAlarms } from "@/features/alarms/queries/use-alarms"
import { sortAlarms } from "@/features/alarms/utils/sort-alarms"
import type { Alarm } from "@/types/bindings/alarms"

const NONE: Alarm[] = []

export function useTaskAlarms(taskId: string | null): Alarm[] {
  const { data = NONE } = useAlarms()
  if (!taskId) return NONE
  return sortAlarms(data.filter((alarm) => alarm.taskId === taskId))
}
