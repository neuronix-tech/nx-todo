import type { Provider } from "@/types/bindings/integrations"

export type AppChoice =
  | { kind: "item"; provider: Provider; externalId: string; title: string }
  | { kind: "worktree"; repositoryId: string; title: string }
  | { kind: "issue"; team: string; title: string }
  | { kind: "link"; link: string; title: string }

export interface AttachedApp {
  id: string
  provider: string
  externalId: string | null
  title: string
}
