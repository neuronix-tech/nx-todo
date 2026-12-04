import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { saveView } from "@/features/views/services/save-view"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { successToast } from "@/components/feedback/form-toast"

export function useUpdateView() {
  const { view } = useTaskListPage()
  const { config } = usePageView()
  const { mutate, isPending } = useDesktopMutation(
    () => saveView(view?.id ?? null, view?.name ?? "", config),
    { onSuccess: () => successToast("View saved.") }
  )

  return { updateView: () => mutate(), isPending }
}
