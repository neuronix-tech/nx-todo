import { useMutation, useQueryClient } from "@tanstack/react-query"

import { reorderStatuses } from "@/features/workflow/services/reorder-statuses"
import type { Status } from "@/types/bindings/workflow"

import { errorToast } from "@/components/feedback/form-toast"

export function useReorderStatuses() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (statuses: Status[]) =>
      reorderStatuses(statuses.map((status) => status.id)),
    onMutate: (statuses) => {
      queryClient.setQueryData(["statuses"], statuses)
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["statuses"] }),
  })
}
