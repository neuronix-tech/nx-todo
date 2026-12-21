import { useState } from "react"

import { useTags } from "@/features/tags/queries/use-tags"
import { deleteTag } from "@/features/tags/services/delete-tag"
import { useTagDialogStore } from "@/features/tags/store/tag-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import type { Tag } from "@/types/bindings/tags"

import {
  EditableList,
  EditableListItem,
} from "@/components/data-display/editable-list"
import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { ToneDot } from "@/components/data-display/tone-dot"
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { IconTag } from "@tabler/icons-react"

export function TagsCard() {
  const { data: tags = [] } = useTags()
  const openEdit = useTagDialogStore((state) => state.openEdit)
  const [deleting, setDeleting] = useState<Tag | null>(null)
  const deleted = useLastPresent(deleting)
  const { mutate: remove } = useDesktopMutation(deleteTag, {
    onSuccess: () => setDeleting(null),
  })

  if (tags.length === 0) {
    return (
      <NoDataEmptyState
        icon={<IconTag />}
        title="No tags yet"
        description="Create one here, or while you edit a task."
      />
    )
  }

  return (
    <EditableList>
      {tags.map((tag) => (
        <EditableListItem
          key={tag.id}
          icon={<ToneDot color={tag.color} />}
          name={tag.name}
          itemLabel="tag"
          onEdit={() => openEdit(tag)}
          onDelete={() => setDeleting(tag)}
        />
      ))}
      <ConfirmDialog
        isOpen={deleting !== null}
        onOpenChange={() => setDeleting(null)}
        title={`Delete the tag “${deleted?.name}”?`}
        description="It will be removed from all your tasks."
        confirmLabel="Delete tag"
        onConfirm={() => deleted && remove(deleted.id)}
      />
    </EditableList>
  )
}
