import { useState } from "react"
import { useNavigate } from "react-router"

import { useProjects } from "@/features/projects/queries/use-projects"
import { createProject } from "@/features/projects/services/create-project"
import { useListSearch } from "@/hooks/data/use-list-search"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { NameDialog } from "@/components/dialogs/name-dialog"
import { DataLoading } from "@/components/feedback/data-loading"
import { Page } from "@/components/layout/page"
import { PageContent } from "@/components/layout/page-section"
import { Button } from "@/components/ui/button"
import { ProjectList } from "@/features/projects/components/list/project-list"
import { IconPlus } from "@tabler/icons-react"

export function ProjectsPage() {
  const { isLoading } = useProjects()
  const { search, matches } = useListSearch("Search projects...")
  const [isCreating, setCreating] = useState(false)
  const navigate = useNavigate()
  const { mutate, isPending } = useDesktopMutation(createProject, {
    onSuccess: (project) => void navigate(`/projects/${project.id}`),
  })

  return (
    <Page
      name="Projects"
      search={search}
      actions={
        <Button size="sm" onClick={() => setCreating(true)}>
          <IconPlus />
          Project
        </Button>
      }
    >
      <DataLoading isLoading={isLoading}>
        <PageContent>
          <ProjectList matches={matches} />
        </PageContent>
      </DataLoading>
      <NameDialog
        isOpen={isCreating}
        onOpenChange={setCreating}
        title="New project"
        initialName=""
        isPending={isPending}
        onSave={mutate}
      />
    </Page>
  )
}
