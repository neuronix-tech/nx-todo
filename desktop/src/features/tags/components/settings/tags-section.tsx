import { useTagDialogStore } from "@/features/tags/store/tag-dialog-store"

import { PageSection } from "@/components/layout/page-section"
import { Button } from "@/components/ui/button"
import { TagsCard } from "@/features/tags/components/settings/tags-card"
import { IconPlus } from "@tabler/icons-react"

export function TagsSection() {
  const openCreate = useTagDialogStore((state) => state.openCreate)

  return (
    <PageSection
      title="Tags"
      description="A tag created while you edit a task gets a color of its own. Change it here."
      actions={
        <Button variant="outline" size="sm" onClick={openCreate}>
          <IconPlus />
          New tag
        </Button>
      }
    >
      <TagsCard />
    </PageSection>
  )
}
