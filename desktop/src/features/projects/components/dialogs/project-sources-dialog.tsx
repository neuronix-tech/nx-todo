import { useChangeSources } from "@/features/projects/hooks/use-change-sources"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useProjectSourcesStore } from "@/features/projects/store/project-sources-store"
import { sourceKey } from "@/features/projects/utils/source-key"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { FollowedDetails } from "@/features/projects/components/list/followed-details"
import { ProjectSourceRow } from "@/features/projects/components/list/project-source-row"
import { SourceSearch } from "@/features/projects/components/selectors/source-search"

export function ProjectSourcesDialog() {
  const { projectId, closeSources } = useProjectSourcesStore()
  const { data: projects = [] } = useProjects()
  const project = useLastPresent(projects.find(({ id }) => id === projectId))
  const { link, unlink, choosePrimary } = useChangeSources()

  return (
    <AppDialog
      isOpen={projectId !== null}
      onOpenChange={closeSources}
      title={`Sources of ${project?.name}`}
      description="Tasks from these sources go in this project. The primary source also gives it its name and icon: when they change there, they change here. Having a primary is optional."
      size="lg"
    >
      {project && (
        <>
          {project.sources.length > 0 && (
            <ul aria-label="Sources" className="max-h-60 overflow-y-auto pb-2">
              {project.sources.map((source) => (
                <ProjectSourceRow
                  key={sourceKey(source)}
                  source={source}
                  onPrimaryChange={(isPrimary) =>
                    choosePrimary(project, isPrimary ? source : null)
                  }
                  onRemove={() => unlink(project, source)}
                />
              ))}
            </ul>
          )}
          <FollowedDetails project={project} />
          <div className="border-t">
            <SourceSearch
              key={`${project.id}-${project.sources.length}`}
              project={project}
              onChoose={(source) => link(project, source)}
            />
          </div>
        </>
      )}
    </AppDialog>
  )
}
