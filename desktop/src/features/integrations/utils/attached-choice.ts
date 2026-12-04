import type {
  AppChoice,
  AttachedApp,
} from "@/features/integrations/types/app-choice"

export function attachedChoice(choice: AppChoice): AttachedApp {
  switch (choice.kind) {
    case "item":
      return {
        id: `${choice.provider} ${choice.externalId}`,
        provider: choice.provider,
        externalId: choice.externalId,
        title: choice.title,
      }
    case "worktree":
      return {
        id: `orca ${choice.repositoryId}`,
        provider: "orca",
        externalId: null,
        title: choice.title,
      }
    case "issue":
      return {
        id: `linear ${choice.team}`,
        provider: "linear",
        externalId: null,
        title: choice.title,
      }
    case "link":
      return {
        id: `link ${choice.link}`,
        provider: "web",
        externalId: null,
        title: choice.title,
      }
  }
}
