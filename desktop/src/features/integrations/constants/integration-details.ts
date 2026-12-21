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
  groupLabel: string
  groupsLabel: string
  hasProjectIcons: boolean
  settings: SettingDetail[]
}

export const INTEGRATION_DETAILS: Record<Provider, IntegrationDetail> = {
  orca: {
    codePrefix: "OR",
    label: "Orca",
    description: "Worktrees and their agents.",
    itemLabel: "Orca column",
    itemsLabel: "worktrees",
    groupLabel: "project",
    groupsLabel: "projects",
    hasProjectIcons: true,
    settings: [
      {
        key: "createTasks",
        label: "Import new worktrees automatically",
        hint: "New worktrees in the projects you chose become tasks.",
      },
      {
        key: "removeTasks",
        label: "Delete tasks automatically",
        hint: "When a worktree is deleted in Orca, its task is deleted too, unless you added something to it.",
      },
      {
        key: "finishTasks",
        label: "Move finished tasks to Done",
        hint: "A task is finished when all its worktrees are deleted, a pull request is merged and nothing else is open. If you turn this off, the task stays where it is.",
      },
      {
        key: "pullStatus",
        label: "Update nx-todo from Orca",
        hint: "When you move or rename a worktree in Orca, its task does the same in nx-todo.",
      },
      {
        key: "pushStatus",
        label: "Update Orca from nx-todo",
        hint: "When you move or rename a task in nx-todo, its worktree does the same in Orca.",
      },
    ],
  },
  linear: {
    codePrefix: "LI",
    label: "Linear",
    description: "Issues, their comments and properties.",
    itemLabel: "Linear status",
    itemsLabel: "issues",
    groupLabel: "team",
    groupsLabel: "teams",
    hasProjectIcons: false,
    settings: [
      {
        key: "createTasks",
        label: "Import new issues automatically",
        hint: "New issues assigned to you in the teams you chose become tasks.",
      },
      {
        key: "importLabels",
        label: "Import labels",
        hint: "The labels of an issue are added to its task as tags.",
      },
      {
        key: "pullStatus",
        label: "Update nx-todo from Linear",
        hint: "When an issue's status or name changes in Linear, its task takes it in nx-todo.",
      },
      {
        key: "pushStatus",
        label: "Update Linear from nx-todo",
        hint: "When you move a task in nx-todo, its issue's status changes in Linear. Your team will see it.",
      },
    ],
  },
  github: {
    codePrefix: "GH",
    label: "GitHub",
    description: "Pull requests and their reviews.",
    itemLabel: "pull request status",
    itemsLabel: "pull requests",
    groupLabel: "repository",
    groupsLabel: "repositories",
    hasProjectIcons: true,
    settings: [
      {
        key: "createTasks",
        label: "Import new pull requests automatically",
        hint: "New pull requests in the repositories you chose become tasks.",
      },
      {
        key: "pullStatus",
        label: "Update nx-todo from GitHub",
        hint: "When a pull request is merged, closed or renamed, its task follows in nx-todo.",
      },
    ],
  },
  "google-calendar": {
    codePrefix: "GC",
    label: "Google Calendar",
    description: "Time in your calendar for your tasks.",
    itemLabel: "event",
    itemsLabel: "events",
    groupLabel: "",
    groupsLabel: "",
    hasProjectIcons: false,
    settings: [],
  },
  link: {
    codePrefix: "LK",
    label: "Link",
    description: "Any web page, file, folder or chat.",
    itemLabel: "",
    itemsLabel: "links",
    groupLabel: "",
    groupsLabel: "",
    hasProjectIcons: false,
    settings: [],
  },
}

export function isProvider(value: string | undefined): value is Provider {
  return value !== undefined && value in INTEGRATION_DETAILS
}
