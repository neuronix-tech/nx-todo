import { updateNow } from "@/features/updates/utils/update-now"
import { useUpdateStore } from "@/features/updates/store/update-store"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconDownload } from "@tabler/icons-react"

export function UpdateNotice() {
  const { update, state } = useUpdateStore()

  if (!update) return null

  const dot = toneClasses("blue").dot

  return (
    <div
      data-tauri-drag-region
      className="flex h-full w-64 shrink-0 items-center justify-end gap-3 border-l pr-2 pl-3"
    >
      <span className="pointer-events-none flex min-w-0 items-center gap-2 text-xs">
        <span className="relative flex size-1.5 shrink-0">
          <span
            className={cn(
              "absolute inset-0 animate-ping rounded-full opacity-60",
              dot
            )}
          />
          <span className={cn("relative size-1.5 rounded-full", dot)} />
        </span>
        <span className="font-medium whitespace-nowrap">Update detected</span>
        <span className="text-muted-foreground tabular-nums">
          {update.version}
        </span>
      </span>
      <Hint label={`Install nx-todo ${update.version} and restart`}>
        <Button
          size="sm"
          isLoading={state === "installing"}
          onClick={() => void updateNow()}
        >
          <IconDownload data-icon="inline-start" />
          Install
        </Button>
      </Hint>
    </div>
  )
}
