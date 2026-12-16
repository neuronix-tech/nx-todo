import type { Provider } from "@/types/bindings/integrations"
import type { ProjectIcon } from "@/types/bindings/projects"

export type AppChoice =
  | { kind: "item"; provider: Provider; externalId: string; title: string }
  | {
      kind: "worktree"
      repositoryId: string
      place: string
      icon: ProjectIcon | null
      title: string
    }
  | {
      kind: "issue"
      team: string
      place: string
      icon: ProjectIcon | null
      title: string
    }
  | { kind: "link"; link: string; title: string }

export type Creation = Extract<AppChoice, { kind: "worktree" | "issue" }>

export interface AttachedApp {
  id: string
  provider: string
  externalId: string | null
  title: string
}
