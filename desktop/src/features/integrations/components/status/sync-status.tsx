import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { useSyncAll } from "@/features/integrations/hooks/use-sync-all"
import { useSyncStore } from "@/features/integrations/store/sync-store"
import { describeSyncStatus } from "@/features/integrations/utils/describe-sync-status"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useNow } from "@/hooks/dates/use-now"
import { toneClasses } from "@/lib/colors/tones"
import { keepFocus } from "@/lib/pointer/keep-focus"
import { cn } from "@/lib/utils"

import { DotWave } from "@/components/feedback/dot-wave"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconAlertTriangle, IconRefresh } from "@tabler/icons-react"

const REFRESH_MS = 30_000

export function SyncStatus() {
  const { data: integrations = [] } = useIntegrations(REFRESH_MS)
  const now = useNow()
  const isSyncing = useSyncStore((state) => state.isSyncing)
  const syncAll = useSyncAll()
  const keys = useShortcutLabel("syncAll")
  const { state, label, hint } = describeSyncStatus(
    integrations,
    isSyncing,
    now
  )

  if (state === "none") return null

  const isFailed = state === "failed"
  const failedText = toneClasses("red").text

  return (
    <div
      data-tauri-drag-region
      className="flex h-full min-w-0 shrink items-center justify-end pr-2 pl-3"
    >
      <Hint label={hint} shortcut={keys}>
        <Button
          variant="ghost"
          size="sm"
          aria-label={label}
          aria-busy={state === "syncing"}
          className={cn(
            "w-44 justify-start text-muted-foreground",
            isFailed && failedText
          )}
          onMouseDown={keepFocus}
          onClick={() => void syncAll()}
        >
          {isFailed && <IconAlertTriangle data-icon="inline-start" />}
          {isSyncing && (
            <span
              data-icon="inline-start"
              className="flex size-3 shrink-0 items-center justify-center"
            >
              <DotWave className={toneClasses("amber").dot} />
            </span>
          )}
          {!isFailed && !isSyncing && <IconRefresh data-icon="inline-start" />}
          <span className="min-w-0 truncate">{label}</span>
        </Button>
      </Hint>
    </div>
  )
}
