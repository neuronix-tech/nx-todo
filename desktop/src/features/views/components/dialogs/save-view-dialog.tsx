import { useNavigate } from "react-router"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { saveView } from "@/features/views/services/save-view"
import { useSaveViewStore } from "@/features/views/store/save-view-store"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { NameDialog } from "@/components/dialogs/name-dialog"
import { successToast } from "@/components/feedback/form-toast"

export function SaveViewDialog() {
  const isOpen = useSaveViewStore((state) => state.isOpen)
  const closeSave = useSaveViewStore((state) => state.closeSave)
  const { config, clearFilters } = usePageView()
  const { project } = useTaskListPage()
  const navigate = useNavigate()
  const filters = project
    ? { ...config.filters, projectIds: [project.id] }
    : config.filters
  const { mutate, isPending } = useDesktopMutation(
    (name: string) => saveView(null, name, { ...config, filters }),
    {
      onSuccess: (viewId) => {
        clearFilters()
        closeSave()
        void navigate(`/views/${viewId}`)
        successToast("View saved.")
      },
    }
  )

  return (
    <NameDialog
      isOpen={isOpen}
      onOpenChange={closeSave}
      title="Save view"
      initialName=""
      isPending={isPending}
      onSave={mutate}
    />
  )
}
