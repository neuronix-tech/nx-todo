import { useState } from "react"

import { useViews } from "@/features/views/queries/use-views"
import { deleteView } from "@/features/views/services/delete-view"
import { saveView } from "@/features/views/services/save-view"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import type { SavedView } from "@/types/bindings/views"

import {
  EditableList,
  EditableListItem,
} from "@/components/data-display/editable-list"
import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { NameDialog } from "@/components/dialogs/name-dialog"
import { DataLoading } from "@/components/feedback/data-loading"
import { PageContainer } from "@/components/layout/page-container"
import { PageContent } from "@/components/layout/page-section"
import { IconStack2 } from "@tabler/icons-react"

export function ViewsPage() {
  const { data: views = [], isLoading } = useViews()
  const [editing, setEditing] = useState<SavedView | null>(null)
  const edited = useLastPresent(editing)
  const { mutate: remove } = useDesktopMutation(deleteView)
  const { mutate: rename, isPending } = useDesktopMutation(
    async (name: string) =>
      edited && (await saveView(edited.id, name, edited.config)),
    { onSuccess: () => setEditing(null) }
  )

  return (
    <PageContainer title="Views">
      <DataLoading isLoading={isLoading}>
        {views.length === 0 ? (
          <NoDataEmptyState
            icon={<IconStack2 />}
            title="No views yet"
            description="Filter your tasks and choose “Save view” to keep that list here."
          />
        ) : (
          <PageContent>
            <EditableList>
              {views.map((view) => (
                <EditableListItem
                  key={view.id}
                  icon={<IconStack2 />}
                  name={view.name}
                  href={`/views/${view.id}`}
                  itemLabel="view"
                  onEdit={() => setEditing(view)}
                  onDelete={() => remove(view.id)}
                />
              ))}
            </EditableList>
          </PageContent>
        )}
      </DataLoading>
      <NameDialog
        isOpen={editing !== null}
        onOpenChange={() => setEditing(null)}
        title="Rename view"
        initialName={edited?.name ?? ""}
        isPending={isPending}
        onSave={rename}
      />
    </PageContainer>
  )
}
