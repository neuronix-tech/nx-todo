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
        key: "assignProject",
        label: "Create projects automatically",
        hint: "Each imported task goes in a project named after its repository.",
      },
      {
        key: "pullStatus",
        label: "Update nx-todo from Orca",
        hint: "When you move a worktree in Orca, its task moves in nx-todo.",
      },
      {
        key: "pushStatus",
        label: "Update Orca from nx-todo",
        hint: "When you move a task in nx-todo, its worktree moves in Orca.",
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
    settings: [
      {
        key: "createTasks",
        label: "Import new issues automatically",
        hint: "New issues assigned to you in the teams you chose become tasks.",
      },
      {
        key: "assignProject",
        label: "Create projects automatically",
        hint: "Each imported task goes in a project named after its team.",
      },
      {
        key: "importLabels",
        label: "Import labels",
        hint: "The labels of an issue are added to its task as tags.",
      },
      {
        key: "pullStatus",
        label: "Update nx-todo from Linear",
        hint: "When an issue's status changes in Linear, its task moves in nx-todo.",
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
    settings: [
      {
        key: "createTasks",
        label: "Import new pull requests automatically",
        hint: "New pull requests in the repositories you chose become tasks.",
      },
      {
        key: "assignProject",
        label: "Create projects automatically",
        hint: "Each imported task goes in a project named after its repository.",
      },
      {
        key: "pullStatus",
        label: "Update nx-todo from GitHub",
        hint: "When a pull request is merged or closed, its task moves in nx-todo.",
      },
    ],
  },
  link: {
    codePrefix: "LK",
    label: "Link",
    description: "Any web page, file, folder or chat.",
    itemLabel: "",
    itemsLabel: "links",
    groupLabel: "",
    groupsLabel: "",
    settings: [],
  },
}

export function isProvider(value: string | undefined): value is Provider {
  return value !== undefined && value in INTEGRATION_DETAILS
}
