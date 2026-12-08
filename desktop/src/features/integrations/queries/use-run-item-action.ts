import { useMutation, useQueryClient } from "@tanstack/react-query"

import { itemDetailsKey } from "@/features/integrations/queries/use-item-details"
import { runItemAction } from "@/features/integrations/services/run-item-action"
import type { ItemAction, ItemDetails } from "@/types/bindings/integrations"

import { errorToast } from "@/components/feedback/form-toast"

interface RunVariables {
  action: ItemAction
  value: string
}

export function useRunItemAction(resourceId: string) {
  const queryClient = useQueryClient()
  const queryKey = itemDetailsKey(resourceId)

  return useMutation({
    mutationFn: ({ action, value }: RunVariables) =>
      runItemAction({ resourceId, key: action.key, value }),
    onMutate: async ({ action, value }) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<ItemDetails>(queryKey)
      if (action.input !== "text" && action.input !== "nothing") {
        queryClient.setQueryData<ItemDetails>(
          queryKey,
          (details) =>
            details && {
              ...details,
              actions: details.actions.map((current) =>
                current.key === action.key ? { ...current, value } : current
              ),
            }
        )
      }
      return previous
    },
    onError: (error, _variables, previous) => {
      queryClient.setQueryData(queryKey, previous)
      errorToast(error.message)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
}
