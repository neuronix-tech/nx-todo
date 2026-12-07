import { isTimeToRemind } from "@/features/updates/utils/is-time-to-remind"
import { offerUpdate } from "@/features/updates/utils/offer-update"
import { useUpdateStore } from "@/features/updates/store/update-store"

export function remindUpdate() {
  const { update, offered, closedAt } = useUpdateStore.getState()
  if (!update) return
  const version = update.version
  if (isTimeToRemind({ version, offered, closedAt, now: Date.now() })) {
    offerUpdate(version)
  }
}
