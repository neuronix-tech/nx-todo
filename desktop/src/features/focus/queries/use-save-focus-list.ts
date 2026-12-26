import { useMutation, useQueryClient } from "@tanstack/react-query"

import { saveFocusList } from "@/features/focus/services/save-focus-list"

import { errorToast } from "@/components/feedback/form-toast"

const FOCUS_LIST_KEY = ["focus-list"]

export function useSaveFocusList() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveFocusList,
    scope: { id: "focus-list" },
    onMutate: async (text: string) => {
      await queryClient.cancelQueries({ queryKey: FOCUS_LIST_KEY })
      queryClient.setQueryData<string>(FOCUS_LIST_KEY, text)
    },
    onError: (error) => errorToast(error.message),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: FOCUS_LIST_KEY }),
  })
}
