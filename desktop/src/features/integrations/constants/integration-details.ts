import type { Provider, SyncSettings } from "@/types/bindings/integrations"

interface SettingDetail {
  key: keyof SyncSettings
  label: string
  hint: string
}

interface IntegrationDetail {
  codePrefix: string
  label: string
  description: string
  itemLabel: string
  itemsLabel: string
  settings: SettingDetail[]
}

export const INTEGRATION_DETAILS: Record<Provider, IntegrationDetail> = {
  orca: {
    codePrefix: "OR",
    label: "Orca",
    description: "Worktrees and their agents.",
    itemLabel: "Orca column",
    itemsLabel: "worktrees",
    settings: [
      {
        key: "createTasks",
        label: "Create tasks",
        hint: "A new worktree on your Orca board becomes a task here.",
      },
      {
        key: "removeTasks",
        label: "Remove tasks",
        hint: "A deleted worktree removes its task. Tasks with notes, subtasks or other links stay.",
      },
      {
        key: "assignProject",
        label: "Set the project",
        hint: "New tasks take the name of their repository as project.",
      },
      {
        key: "pullStatus",
        label: "Orca → nx-todo",
        hint: "Moving a worktree in Orca moves its task.",
      },
      {
        key: "pushStatus",
        label: "nx-todo → Orca",
        hint: "Moving a task moves its worktree in Orca.",
      },
    ],
  },
  linear: {
    codePrefix: "LI",
    label: "Linear",
    description: "Issues, their comments and properties.",
    itemLabel: "Linear status",
    itemsLabel: "issues",
    settings: [
      {
        key: "createTasks",
        label: "Create tasks",
        hint: "An issue assigned to you becomes a task here.",
      },
      {
        key: "assignProject",
        label: "Set the project",
        hint: "New tasks take the name of their Linear team as project.",
      },
      {
        key: "importLabels",
        label: "Import labels",
        hint: "The labels of an issue become tags and follow it. Your own tags stay.",
      },
      {
        key: "pullStatus",
        label: "Linear → nx-todo",
        hint: "Changing an issue's status in Linear moves its task.",
      },
      {
        key: "pushStatus",
        label: "nx-todo → Linear",
        hint: "Moving a task changes its issue's status in Linear, where your team sees it.",
      },
    ],
  },
  github: {
    codePrefix: "GH",
    label: "GitHub",
    description: "Pull requests and their reviews.",
    itemLabel: "pull request status",
    itemsLabel: "pull requests",
    settings: [
      {
        key: "createTasks",
        label: "Create tasks",
        hint: "A pull request that needs your review, or that you opened, becomes a task here.",
      },
      {
        key: "assignProject",
        label: "Set the project",
        hint: "New tasks take the name of their repository as project.",
      },
      {
        key: "pullStatus",
        label: "GitHub → nx-todo",
        hint: "Merging or closing a pull request moves its task.",
      },
    ],
  },
  link: {
    codePrefix: "LK",
    label: "Link",
    description: "Any web page, file, folder or chat.",
    itemLabel: "",
    itemsLabel: "links",
    settings: [],
  },
}

export function isProvider(value: string | undefined): value is Provider {
  return value !== undefined && value in INTEGRATION_DETAILS
}
