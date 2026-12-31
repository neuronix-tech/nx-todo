import { useMutation } from "@tanstack/react-query"

import { errorToast } from "@/components/feedback/form-toast"

interface DesktopMutationOptions<TData, TVariables> {
  onSuccess?: (data: TData, variables: TVariables) => unknown
}

export function useDesktopMutation<TData, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  { onSuccess }: DesktopMutationOptions<TData, TVariables> = {}
) {
  return useMutation({
    mutationFn,
    onSuccess,
    onError: (error) => errorToast(error.message),
  })
}
