import { useMutation } from "@tanstack/react-query"

import { deleteWorktrees } from "@/features/tasks/services/delete-worktrees"
import { describeKeptWorktrees } from "@/features/tasks/utils/describe-kept-worktrees"
import { countOf } from "@/lib/format/count-of"

import {
  closeToast,
  errorToast,
  lastingErrorToast,
  loadingToast,
  successToast,
} from "@/components/feedback/form-toast"

export function useDeleteWorktrees() {
  return useMutation({
    mutationFn: deleteWorktrees,
    onMutate: ({ resourceIds }) =>
      loadingToast(`Deleting ${countOf(resourceIds.length, "worktrees")}...`),
    onSuccess: (result) => {
      const { deleted, kept } = result
      if (kept.length > 0) {
        const { title, description } = describeKeptWorktrees(result)
        lastingErrorToast(title, description)
      } else if (deleted.length > 0) {
        successToast(
          `${countOf(deleted.length, "worktrees")} deleted.`,
          deleted.join(", ")
        )
      } else {
        errorToast(
          "Nothing was deleted.",
          "The worktrees or their tasks changed after the question."
        )
      }
    },
    onError: (error) => errorToast(error.message),
    onSettled: (_result, _error, _input, toastId) => {
      if (toastId) closeToast(toastId)
    },
  })
}
