import { runItemAction } from "@/features/integrations/services/run-item-action"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import type { ItemAction } from "@/types/bindings/integrations"
import type { Resource } from "@/types/bindings/resources"

import { errorToast, successToast } from "@/components/feedback/form-toast"

interface RunVariables {
  resources: Resource[]
  action: ItemAction
  value: string
}

interface Failure {
  title: string
  reason: string
}

export function useRunItemActions() {
  return useDesktopMutation(
    async ({ resources, action, value }: RunVariables) => {
      const failures: Failure[] = []
      for (const { id, title } of resources) {
        try {
          await runItemAction({ resourceId: id, key: action.key, value })
        } catch (error) {
          const reason = error instanceof Error ? error.message : ""
          failures.push({ title, reason })
        }
      }
      return failures
    },
    {
      onSuccess: (failures, { resources, action }) => {
        for (const { title, reason } of failures) {
          errorToast(`“${title}” didn't change.`, reason)
        }
        const changed = resources.length - failures.length
        if (resources.length > 1 && changed > 0) {
          successToast(`${action.label}: ${countOf(changed, "items")} changed.`)
        }
      },
    }
  )
}
