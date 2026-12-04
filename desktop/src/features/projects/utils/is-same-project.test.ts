import { expect, test } from "vitest"

import { isSameProject } from "@/features/projects/utils/is-same-project"
import type { Project, ProjectSource } from "@/types/bindings/projects"

const SOURCE: ProjectSource = {
  provider: "orca",
  externalId: "1",
  kind: "repository",
  name: "Platform",
  repository: "acme/app",
  isPrimary: true,
}

const PROJECT: Project = {
  id: "p",
  name: "Client",
  icon: null,
  hasOwnName: false,
  hasOwnIcon: false,
  sources: [SOURCE],
}

test("finds the same repository in another application", () => {
  const other = { ...SOURCE, provider: "github" as const, name: "app" }
  expect(isSameProject(PROJECT, other)).toBe(true)
})

test("finds the same name", () => {
  const other = { ...SOURCE, repository: null, name: "client" }
  expect(isSameProject(PROJECT, other)).toBe(true)
})

test("does not relate sources without a repository", () => {
  const project = { ...PROJECT, sources: [{ ...SOURCE, repository: null }] }
  const other = { ...SOURCE, repository: null, name: "Other" }
  expect(isSameProject(project, other)).toBe(false)
})
