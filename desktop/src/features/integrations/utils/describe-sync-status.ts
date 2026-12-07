import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { formatRelativeTime } from "@/lib/format/dates"
import type { IntegrationOverview } from "@/types/bindings/integrations"

type SyncState = "none" | "syncing" | "failed" | "synced"

interface SyncStatus {
  state: SyncState
  label: string
  hint: string
}

const SYNC_HINT = "Sync your apps now"

export function connectedApps(
  integrations: IntegrationOverview[]
): IntegrationOverview[] {
  return integrations.filter(
    ({ isEnabled, isBuiltIn }) => isEnabled && !isBuiltIn
  )
}

export function describeFailures(failed: IntegrationOverview[]): string {
  return failed
    .map(({ provider, lastError }) =>
      failed.length === 1
        ? (lastError ?? "")
        : `${INTEGRATION_DETAILS[provider].label}: ${lastError ?? ""}`
    )
    .join(" ")
}

export function failureTitle(failed: IntegrationOverview[]): string {
  const [only] = failed
  if (failed.length === 1 && only) {
    return `${INTEGRATION_DETAILS[only.provider].label} could not sync`
  }
  return `${failed.length} apps could not sync`
}

function oldestSync(apps: IntegrationOverview[]): string | null {
  const times = apps.map(({ lastSyncedAt }) => lastSyncedAt)
  if (times.some((time) => time === null)) return null
  return times.filter((time) => time !== null).sort()[0] ?? null
}

export function describeSyncStatus(
  integrations: IntegrationOverview[],
  isSyncing: boolean,
  now: Date = new Date()
): SyncStatus {
  const apps = connectedApps(integrations)
  if (apps.length === 0) {
    return { state: "none", label: "", hint: "" }
  }
  if (isSyncing) {
    return { state: "syncing", label: "Syncing...", hint: "Syncing your apps" }
  }
  const failed = apps.filter(({ lastError }) => lastError !== null)
  if (failed.length > 0) {
    return {
      state: "failed",
      label: failureTitle(failed),
      hint: `${failureTitle(failed)}. ${describeFailures(failed)} Sync again to retry.`,
    }
  }
  const oldest = oldestSync(apps)
  if (!oldest) {
    return { state: "syncing", label: "Syncing...", hint: SYNC_HINT }
  }
  return {
    state: "synced",
    label: `Synced ${formatRelativeTime(oldest, now)}`,
    hint: SYNC_HINT,
  }
}
