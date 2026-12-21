import { describe, expect, it } from "vitest"

import { describeSyncStatus } from "@/features/integrations/utils/describe-sync-status"
import type { IntegrationOverview } from "@/types/bindings/integrations"

const NOW = new Date().toISOString()
const OLD = new Date(Date.now() - 5 * 60_000).toISOString()

function app(overrides: Partial<IntegrationOverview>): IntegrationOverview {
  return {
    provider: "orca",
    kinds: ["items"],
    isEnabled: true,
    isBuiltIn: false,
    newItems: 0,
    chosenGroups: [],
    settings: {
      createTasks: true,
      removeTasks: true,
      importLabels: true,
      pullStatus: true,
      pushStatus: false,
      finishTasks: true,
    },
    mappings: [],
    lastSyncedAt: NOW,
    lastError: null,
    ...overrides,
  }
}

describe("describeSyncStatus", () => {
  it("shows nothing when no app is connected", () => {
    const link = app({ provider: "link", isBuiltIn: true })
    const off = app({ provider: "linear", isEnabled: false })
    expect(describeSyncStatus([link, off], false).state).toBe("none")
  })

  it("says when the oldest app synced", () => {
    const status = describeSyncStatus(
      [app({}), app({ provider: "github", lastSyncedAt: OLD })],
      false
    )
    expect(status.label).toBe("Synced 5 minutes ago")
  })

  it("says just now for a fresh sync", () => {
    expect(describeSyncStatus([app({})], false).label).toBe("Synced just now")
  })

  it("is syncing while a sync runs or before the first one ends", () => {
    expect(describeSyncStatus([app({})], true).state).toBe("syncing")
    expect(describeSyncStatus([app({ lastSyncedAt: null })], false).state).toBe(
      "syncing"
    )
  })

  it("names the app that failed and shows its error", () => {
    const status = describeSyncStatus(
      [app({}), app({ provider: "linear", lastError: "Open Orca." })],
      false
    )
    expect(status.label).toBe("Linear could not sync")
    expect(status.hint).toBe(
      "Linear could not sync. Open Orca. Sync again to retry."
    )
  })

  it("counts the apps when several fail", () => {
    const status = describeSyncStatus(
      [
        app({ lastError: "Open Orca." }),
        app({ provider: "github", lastError: "Sign in to gh." }),
      ],
      false
    )
    expect(status.label).toBe("2 apps could not sync")
    expect(status.hint).toBe(
      "2 apps could not sync. Orca: Open Orca. GitHub: Sign in to gh. Sync again to retry."
    )
  })
})
