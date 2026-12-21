import { useMutation, useQueryClient } from "@tanstack/react-query"

import { saveFinishedLimit } from "@/features/preferences/services/save-finished-limit"
import type { FinishedLimit, Preferences } from "@/types/bindings/preferences"

import { errorToast } from "@/components/feedback/form-toast"

const PREFERENCES_KEY = ["preferences"]

export function useSaveFinishedLimit() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveFinishedLimit,
    onMutate: (finishedLimit: FinishedLimit) => {
      queryClient.setQueryData<Preferences>(
        PREFERENCES_KEY,
        (preferences) => preferences && { ...preferences, finishedLimit }
      )
    },
    onError: (error) => errorToast(error.message),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: PREFERENCES_KEY }),
  })
}
