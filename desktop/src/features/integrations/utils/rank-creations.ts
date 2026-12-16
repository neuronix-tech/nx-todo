import type { Creation } from "@/features/integrations/types/app-choice"
import { attachedChoice } from "@/features/integrations/utils/attached-choice"
import type { ProjectSource } from "@/types/bindings/projects"

export interface RankedCreations {
  ranked: Creation[]
  suggested: Creation[]
}

export function rankCreations(
  choices: Creation[],
  sources: ProjectSource[],
  recent: string[]
): RankedCreations {
  const ofProject = new Set(
    sources.map(({ provider, externalId }) => `${provider} ${externalId}`)
  )

  function rank(choice: Creation): number {
    const { id } = attachedChoice(choice)
    if (ofProject.has(id)) return 0
    const position = recent.indexOf(id)
    return position === -1 ? Number.POSITIVE_INFINITY : position + 1
  }

  const ranked = choices
    .map((choice) => ({ choice, rank: rank(choice) }))
    .sort((first, second) => first.rank - second.rank)
  return {
    ranked: ranked.map(({ choice }) => choice),
    suggested: ranked
      .filter(({ rank }) => Number.isFinite(rank))
      .map(({ choice }) => choice),
  }
}
