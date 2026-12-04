import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { countUnchanged } from "@/features/integrations/services/count-unchanged"
import { removeImported } from "@/features/integrations/services/remove-imported"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import { useConfirmStore } from "@/store/confirm/confirm-store"

import { successToast } from "@/components/feedback/form-toast"

export function useRemoveImported() {
  const confirm = useConfirmStore((state) => state.confirm)
  const { mutate: remove, isPending } = useDesktopMutation(removeImported, {
    onSuccess: (_, provider) =>
      successToast(
        "Tasks removed.",
        `Nothing changed in ${INTEGRATION_DETAILS[provider].label}.`
      ),
  })
  const { mutate: ask } = useDesktopMutation(countUnchanged, {
    onSuccess: (count, provider) => {
      const { label, itemsLabel } = INTEGRATION_DETAILS[provider]
      if (count === 0) {
        successToast(`No unchanged tasks from ${label}.`)
        return
      }
      const tasks = countOf(count, "tasks")
      confirm({
        title: `Remove ${tasks} from ${label}?`,
        description: `Your ${itemsLabel} stay in ${label}. Tasks you moved, planned or wrote in stay here. A backup is saved first.`,
        confirmLabel: `Remove ${tasks}`,
        onConfirm: () => remove(provider),
      })
    },
  })

  return { askToRemove: ask, isPending }
}
