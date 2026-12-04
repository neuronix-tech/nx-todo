import { useQueryClient } from "@tanstack/react-query"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { importItems } from "@/features/integrations/services/import-items"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import type { Provider } from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"

export function useImportItems(provider: Provider) {
  const queryClient = useQueryClient()

  return useDesktopMutation(
    async (externalIds: string[]) => {
      await importItems(provider, externalIds)
      await queryClient.invalidateQueries({
        queryKey: ["external", "new-items", provider],
      })
    },
    {
      onSuccess: (_, externalIds) =>
        successToast(
          `${countOf(externalIds.length, INTEGRATION_DETAILS[provider].itemsLabel)} imported.`
        ),
    }
  )
}
