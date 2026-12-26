import { FocusButton } from "@/features/focus/components/layout/focus-button"
import { SyncStatus } from "@/features/integrations/components/status/sync-status"
import { FinishedReviewNotice } from "@/features/tasks/components/review/finished-review-notice"
import { UpdateNotice } from "@/features/updates/components/update-notice"

export function TopBarActions() {
  return (
    <div
      data-tauri-drag-region
      className="flex min-w-0 items-center gap-2 border-l px-2"
    >
      <SyncStatus />
      <FocusButton />
      <FinishedReviewNotice />
      <UpdateNotice />
    </div>
  )
}
