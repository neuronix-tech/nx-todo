import type { Provider, SyncSettings } from "@/types/bindings/integrations"

interface SettingDetail {
  key: keyof SyncSettings
  label: string
  hint: string
}

interface IntegrationDetail {
  label: string
  description: string
  itemLabel: string
  settings: SettingDetail[]
}

export const INTEGRATION_DETAILS: Record<Provider, IntegrationDetail> = {
  orca: {
    label: "Orca",
    description: "Worktrees, agents and board columns.",
    itemLabel: "Orca column",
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
    label: "Linear",
    description: "Issues assigned to you.",
    itemLabel: "Linear status",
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
}

export const INTEGRATION_PROVIDERS: Provider[] = ["orca", "linear"]

export function isProvider(value: string | undefined): value is Provider {
  return value !== undefined && value in INTEGRATION_DETAILS
}
