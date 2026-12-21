import { useMutation, useQueryClient } from "@tanstack/react-query"

import { reorderStatuses } from "@/features/workflow/services/reorder-statuses"
import type { Status } from "@/types/bindings/workflow"

import { errorToast } from "@/components/feedback/form-toast"

const STATUSES_KEY = ["statuses"]

export function useReorderStatuses() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (statuses: Status[]) =>
      reorderStatuses(statuses.map((status) => status.id)),
    onMutate: (ordered) => {
      const moved = new Set(ordered.map(({ id }) => id))
      queryClient.setQueryData<Status[]>(STATUSES_KEY, (statuses) => {
        const next = [...ordered]
        return statuses?.map((status) =>
          moved.has(status.id) ? (next.shift() ?? status) : status
        )
      })
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: STATUSES_KEY }),
  })
}
