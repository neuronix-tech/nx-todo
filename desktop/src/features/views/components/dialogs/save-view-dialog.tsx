import { saveView } from "@/features/views/services/save-view"
import { useSaveViewStore } from "@/features/views/store/save-view-store"
import { useViewStore } from "@/features/views/store/view-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { NameDialog } from "@/components/dialogs/name-dialog"
import { successToast } from "@/components/feedback/form-toast"

export function SaveViewDialog() {
  const isOpen = useSaveViewStore((state) => state.isOpen)
  const closeSave = useSaveViewStore((state) => state.closeSave)
  const { filters, layout, sort, setViewId } = useViewStore()
  const { mutate, isPending } = useDesktopMutation(
    (name: string) => saveView(null, name, { filters, layout, sort }),
    {
      onSuccess: (viewId) => {
        setViewId(viewId)
        closeSave()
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
