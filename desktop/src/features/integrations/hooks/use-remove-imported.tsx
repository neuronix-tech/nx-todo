import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { previewRemoval } from "@/features/integrations/services/preview-removal"
import { removeImported } from "@/features/integrations/services/remove-imported"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import { useConfirmStore } from "@/store/confirm/confirm-store"
import type { Provider } from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"
import { IconFolder } from "@tabler/icons-react"

interface RemovalRequest {
  provider: Provider
  group: string | null
}

export function useRemoveImported() {
  const confirm = useConfirmStore((state) => state.confirm)
  const { mutate: remove, isPending } = useDesktopMutation(
    ({ provider, group }: RemovalRequest) => removeImported(provider, group),
    {
      onSuccess: (_, { provider }) =>
        successToast(
          "Tasks removed.",
          `Nothing changed in ${INTEGRATION_DETAILS[provider].label}.`
        ),
    }
  )
  const { mutate: askToRemove } = useDesktopMutation(
    ({ provider, group }: RemovalRequest) => previewRemoval(provider, group),
    {
      onSuccess: ({ tasks: count, projects }, request) => {
        const { label, itemsLabel } = INTEGRATION_DETAILS[request.provider]
        const source = request.group ?? label
        if (count === 0) {
          successToast(`No unchanged tasks from ${source}.`)
          return
        }
        const tasks = countOf(count, "tasks")
        confirm({
          title: `Remove ${tasks} from ${source}?`,
          description: `Your ${itemsLabel} stay in ${label}. Tasks you moved, planned or wrote in stay here. A backup is saved first.`,
          consequences:
            projects.length > 0
              ? [
                  {
                    id: "projects",
                    icon: <IconFolder className="size-4 shrink-0" />,
                    title: `${countOf(projects.length, "projects")} left empty`,
                    text: `Deleted here too: ${projects.join(", ")}.`,
                  },
                ]
              : [],
          confirmLabel: `Remove ${tasks}`,
          onConfirm: () => remove(request),
        })
      },
    }
  )

  return { askToRemove, isPending }
}
