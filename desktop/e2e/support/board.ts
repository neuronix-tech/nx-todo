import type { SavedView, ViewConfig } from "@/types/bindings/views"
import type { NewTask, Task, TaskText } from "@/types/bindings/tasks"

interface Board {
  tasks: Task[]
  texts: Record<string, TaskText>
  opened: string[]
  commands: string[]
}

interface CommandArgs {
  id: string
  statusId: string
  nextTaskId: string | null
  input: NewTask
  name: string
  config: ViewConfig
  change: { field: string; value: unknown }
  event: string
  handler: number
}

type EventCallback = (event: {
  event: string
  id: number
  payload: null
}) => void

export function seedTask(values: Partial<Task>): Task {
  return {
    id: "task",
    number: 1,
    title: "Task",
    statusId: "todo",
    priority: "none",
    projectId: null,
    dueDate: null,
    position: 1,
    source: "manual",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    tagIds: [],
    blockerIds: [],
    subtasks: [],
    resources: [],
    ...values,
  }
}

export function installBackend(tasks: Task[]) {
  const callbacks: EventCallback[] = []
  const listeners: number[] = []
  const board: Board = { tasks, texts: {}, opened: [], commands: [] }
  const statuses = [
    ["todo", "To do", "slate", "open"],
    ["in-progress", "In progress", "amber", "active"],
    ["needs-review", "Needs review", "violet", "active"],
    ["waiting", "Waiting", "sky", "active"],
    ["done", "Done", "emerald", "done"],
    ["archived", "Archived", "zinc", "archived"],
  ].map(([id, name, color, category], position) => ({
    id,
    name,
    color,
    category,
    position,
  }))
  const views: SavedView[] = []
  const projects = [
    { id: "client", name: "Client" },
    { id: "internal", name: "Internal" },
  ]
  const integrations = ["orca", "linear", "github"].map((provider) => ({
    provider,
    isEnabled: provider === "orca",
    settings: {
      createTasks: true,
      removeTasks: true,
      assignProject: true,
      importLabels: true,
      pullStatus: true,
      pushStatus: provider === "orca",
    },
    mappings: [
      { externalStatus: "todo", label: "", examples: "", statusId: "todo" },
      {
        externalStatus: "status-5",
        label: "",
        examples: "Website and 2 more",
        statusId: null,
      },
    ],
    lastSyncedAt: "2026-01-01T00:00:00.000Z",
    lastError: null,
  }))

  function readText(id: string) {
    const text = board.texts[id] ?? {
      description: "",
      notes: "",
      otherDescription: null,
    }
    board.texts[id] = text
    return text
  }

  function find(id: unknown) {
    const task = board.tasks.find((current) => current.id === id)
    if (!task) throw new Error("The task does not exist.")
    return task
  }

  const handlers: Record<string, (args: CommandArgs) => unknown> = {
    list_tasks: () => board.tasks,
    get_task_text: ({ id }) => readText(id),
    list_statuses: () => statuses,
    list_projects: () => projects,
    list_views: () => views,
    save_view: ({ id, name, config }) => {
      const view = { id: id ?? "view", name, config }
      views.splice(0, views.length, view)
      return view.id
    },
    list_tags: () => [{ id: "sales", name: "sales", color: "violet" }],
    list_integrations: () => integrations,
    list_available_items: () => [
      {
        provider: "orca",
        externalId: "repo::login",
        title: "Login worktree",
        detail: "Website",
      },
    ],
    list_worktree_repositories: () => [{ id: "site", displayName: "Website" }],
    list_activity: () => [],
    get_preferences: () => ({ captureShortcut: "CmdOrCtrl+Shift+Space" }),
    get_notification_access: () => "notAsked",
    create_task: ({ input }) => {
      const id = `created-${board.tasks.length}`
      const number = board.tasks.length + 1
      board.tasks = [
        {
          position: 0,
          source: "manual",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
          blockerIds: [],
          subtasks: [],
          resources: [],
          ...input,
          id,
          number,
        },
        ...board.tasks,
      ]
      return id
    },
    change_task: ({ id, change: { field, value } }) => {
      if (field === "description" || field === "notes") {
        Object.assign(readText(id), { [field]: value })
        return
      }
      Object.assign(find(id), { [field]: value })
    },
    move_task: ({ id, statusId, nextTaskId }) => {
      const task = find(id)
      const others = board.tasks.filter((current) => current !== task)
      const next = others.findIndex((current) => current.id === nextTaskId)
      others.splice(next === -1 ? others.length : next, 0, task)
      task.statusId = statusId
      board.tasks = others
    },
    delete_task: ({ id }) => {
      board.tasks = board.tasks.filter((task) => task.id !== id)
    },
    open_resource: ({ id }) => {
      board.opened.push(id)
    },
  }

  Object.assign(window, {
    board,
    __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => undefined },
    __TAURI_INTERNALS__: {
      transformCallback: (callback: EventCallback) =>
        callbacks.push(callback) - 1,
      invoke: async (command: string, args: CommandArgs) => {
        board.commands.push(command)
        if (command === "plugin:event|listen") {
          if (args.event === "data-changed") listeners.push(args.handler)
          return args.handler
        }
        const handler = handlers[command]
        const reply = handler
          ? handler(args)
          : command.startsWith("list_")
            ? []
            : null
        if (handler && !/^(list|get)_/.test(command)) {
          setTimeout(() => {
            for (const id of listeners) {
              callbacks[id]?.({ event: "data-changed", id, payload: null })
            }
          })
        }
        return structuredClone(reply ?? null)
      },
    },
  })
}
