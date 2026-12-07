import { useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { getIntegrations } from "@/features/integrations/services/get-integrations"
import { syncNow } from "@/features/integrations/services/sync-now"
import { useSyncStore } from "@/features/integrations/store/sync-store"
import {
  connectedApps,
  describeFailures,
  failureTitle,
} from "@/features/integrations/utils/describe-sync-status"

import { errorToast, successToast } from "@/components/feedback/form-toast"

const MIN_SYNC_MS = 600

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function useSyncAll(): () => Promise<void> {
  const queryClient = useQueryClient()

  return useCallback(async () => {
    const store = useSyncStore.getState()
    if (store.isSyncing) return
    store.setSyncing(true)
    const startedAt = Date.now()
    try {
      await syncNow()
      await queryClient.invalidateQueries()
      const integrations = await queryClient.fetchQuery({
        queryKey: ["integrations"],
        queryFn: getIntegrations,
      })
      const apps = connectedApps(integrations)
      const failed = apps.filter(({ lastError }) => lastError !== null)
      if (apps.length === 0) {
        successToast(
          "Your tasks were reloaded.",
          "No app is connected, so there was nothing to sync. Connect one in Integrations."
        )
      } else if (failed.length > 0) {
        errorToast(`${failureTitle(failed)}.`, describeFailures(failed))
      }
    } catch (error) {
      errorToast(
        "nx-todo could not sync your apps.",
        error instanceof Error ? error.message : undefined
      )
    } finally {
      await wait(MIN_SYNC_MS - (Date.now() - startedAt))
      store.setSyncing(false)
    }
  }, [queryClient])
}
