import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { followProjectIcon } from "@/features/projects/services/follow-project-icon"
import { followProjectName } from "@/features/projects/services/follow-project-name"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Project } from "@/types/bindings/projects"

import { Button } from "@/components/ui/button"

export function FollowedDetails({ project }: { project: Project }) {
  const { mutate: followName } = useDesktopMutation(followProjectName)
  const { mutate: followIcon } = useDesktopMutation(followProjectIcon)
  const primary = project.sources.find(({ isPrimary }) => isPrimary)
  if (!primary) return null

  const { label, hasProjectIcons } = INTEGRATION_DETAILS[primary.provider]
  const hasOtherName = primary.name !== project.name
  const canFollowIcon = project.hasOwnIcon && hasProjectIcons
  if (!hasOtherName && !canFollowIcon) return null

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pb-2 text-xs text-muted-foreground">
      {hasOtherName && !project.hasOwnName && (
        <p>
          Another project is already named “{primary.name}”, so this one keeps
          its name.
        </p>
      )}
      {hasOtherName && project.hasOwnName && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => followName(project.id)}
        >
          Use the name “{primary.name}”
        </Button>
      )}
      {canFollowIcon && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => followIcon(project.id)}
        >
          Use the icon from {label}
        </Button>
      )}
    </div>
  )
}
