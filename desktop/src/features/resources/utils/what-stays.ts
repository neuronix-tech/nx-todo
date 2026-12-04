import { resourceProvider } from "@/features/resources/constants/providers"

const WHAT_STAYS: Record<string, string> = {
  orca: "The worktree, its branch and its files stay in Orca.",
  linear: "The issue stays in Linear.",
  github: "The pull request stays in GitHub.",
  folder: "The folder and its files stay on your Mac.",
  file: "The file stays on your Mac.",
  app: "Only the link is removed.",
  web: "Only the link is removed.",
}

export function whatStays(provider: string): string {
  return (
    WHAT_STAYS[provider] ?? `It stays in ${resourceProvider(provider).label}.`
  )
}
