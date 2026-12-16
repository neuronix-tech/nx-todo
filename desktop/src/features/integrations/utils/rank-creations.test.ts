import { describe, expect, it } from "vitest"

import type { Creation } from "@/features/integrations/types/app-choice"
import { rankCreations } from "@/features/integrations/utils/rank-creations"
import type { ProjectSource } from "@/types/bindings/projects"

function worktree(repositoryId: string): Creation {
  return {
    kind: "worktree",
    repositoryId,
    place: repositoryId,
    icon: null,
    title: `New worktree in ${repositoryId}`,
  }
}

const team: Creation = {
  kind: "issue",
  team: "ENG",
  place: "Engineering",
  icon: null,
  title: "New issue in Engineering",
}

const site: ProjectSource = {
  provider: "orca",
  externalId: "site",
  kind: "repository",
  name: "Website",
  repository: null,
  isPrimary: true,
}

const choices = [worktree("app"), worktree("site"), worktree("docs"), team]

function places({ ranked, suggested }: ReturnType<typeof rankCreations>) {
  return {
    ranked: ranked.map(({ place }) => place),
    suggested: suggested.map(({ place }) => place),
  }
}

describe("rankCreations", () => {
  it("puts the repository of the project first, then the recent ones", () => {
    expect(
      places(rankCreations(choices, [site], ["linear ENG", "orca docs"]))
    ).toEqual({
      ranked: ["site", "Engineering", "docs", "app"],
      suggested: ["site", "Engineering", "docs"],
    })
  })

  it("suggests nothing before anything was used", () => {
    expect(places(rankCreations(choices, [], []))).toEqual({
      ranked: ["app", "site", "docs", "Engineering"],
      suggested: [],
    })
  })
})
