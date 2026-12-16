import type { Creation } from "@/features/integrations/types/app-choice"
import { attachedChoice } from "@/features/integrations/utils/attached-choice"

import { ProjectIcon } from "@/features/projects/components/badges/project-icon"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

export function CreationIcon({ choice }: { choice: Creation }) {
  if (choice.icon) return <ProjectIcon icon={choice.icon} />
  return <ResourceIcon provider={attachedChoice(choice).provider} />
}
