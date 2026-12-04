import { resourceProvider } from "@/features/resources/constants/providers"

const WHAT_STAYS: Record<string, string> = {
  orca: "The worktree will not be deleted from Orca.",
  linear: "The issue will not be deleted from Linear.",
  github: "The pull request will not be deleted from GitHub.",
  folder: "The folder will not be deleted from your Mac.",
  file: "The file will not be deleted from your Mac.",
  app: "Only the link will be deleted.",
  web: "Only the link will be deleted.",
}

export function whatStays(provider: string): string {
  return (
    WHAT_STAYS[provider] ??
    `It will not be deleted from ${resourceProvider(provider).label}.`
  )
}
