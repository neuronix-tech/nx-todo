import { useState } from "react"

import { useViews } from "@/features/views/queries/use-views"
import { useConfirmDeleteView } from "@/features/views/hooks/use-confirm-delete-view"
import { saveView } from "@/features/views/services/save-view"
import { useListSearch } from "@/hooks/data/use-list-search"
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
import { Page } from "@/components/layout/page"
import { PageContent } from "@/components/layout/page-section"
import { IconStack2 } from "@tabler/icons-react"

export function ViewsPage() {
  const { data: views = [], isLoading } = useViews()
  const { search, matches } = useListSearch("Search views...")
  const [editing, setEditing] = useState<SavedView | null>(null)
  const edited = useLastPresent(editing)
  const askToDelete = useConfirmDeleteView()
  const { mutate: rename, isPending } = useDesktopMutation(
    async (name: string) =>
      edited && (await saveView(edited.id, name, edited.config)),
    { onSuccess: () => setEditing(null) }
  )

  return (
    <Page name="Views" search={search}>
      <DataLoading isLoading={isLoading}>
        {views.length === 0 ? (
          <NoDataEmptyState
            icon={<IconStack2 />}
            title="No views yet"
            description="Filter your tasks and click “Save view” to find that list here."
          />
        ) : (
          <PageContent>
            <EditableList>
              {views
                .filter(({ name }) => matches(name))
                .map((view) => (
                  <EditableListItem
                    key={view.id}
                    icon={<IconStack2 />}
                    name={view.name}
                    href={`/views/${view.id}`}
                    itemLabel="view"
                    onRename={() => setEditing(view)}
                    onDelete={() => askToDelete(view)}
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
    </Page>
  )
}
