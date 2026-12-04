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
          "Tasks deleted.",
          `Nothing was deleted in ${INTEGRATION_DETAILS[provider].label}.`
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
          successToast(`There are no tasks to delete from ${source}.`)
          return
        }
        const tasks = countOf(count, "tasks")
        confirm({
          title: `Delete the ${tasks} imported from ${source}?`,
          description: `Your ${itemsLabel} will stay in ${label}, and the tasks you edited will be kept. A backup is saved first.`,
          consequences:
            projects.length > 0
              ? [
                  {
                    id: "projects",
                    icon: <IconFolder className="size-4 shrink-0" />,
                    title: `${countOf(projects.length, "empty projects")} will be deleted too`,
                    text: projects.join(", "),
                  },
                ]
              : [],
          confirmLabel: `Delete ${tasks}`,
          onConfirm: () => remove(request),
        })
      },
    }
  )

  return { askToRemove, isPending }
}
