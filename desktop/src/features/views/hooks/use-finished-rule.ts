import { useMemo } from "react"

import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { finishedSince } from "@/features/views/utils/finished-since"
import type { FinishedRule } from "@/features/views/utils/is-older-task"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"
import type { FinishedLimit } from "@/types/bindings/preferences"

const DEFAULT_LIMIT: FinishedLimit = "week"

export function useFinishedRule(): FinishedRule {
  const { data: preferences } = usePreferences()
  const { data: statuses } = useStatuses()
  const today = useToday()
  const limit = preferences?.finishedLimit ?? DEFAULT_LIMIT

  return useMemo(
    () => ({
      finishedIds: finishedStatusIds(statuses ?? []),
      since: finishedSince(limit, today),
    }),
    [statuses, limit, today]
  )
}
