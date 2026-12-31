import type { Alarm, AlarmInput, AlarmSound } from "@/types/bindings/alarms"
import type { Status, StatusInput } from "@/types/bindings/workflow"
import type { Resource } from "@/types/bindings/resources"
import type { Tag } from "@/types/bindings/tags"
import type { SavedView, ViewConfig } from "@/types/bindings/views"
import type {
  ItemAction,
  ItemCheck,
  ItemDetails,
  NewItem,
  Provider,
} from "@/types/bindings/integrations"
import type {
  Project,
  ProjectIcon,
  ProjectSource,
} from "@/types/bindings/projects"
import type {
  FinishedLimit,
  GlobalShortcut,
  Preferences,
} from "@/types/bindings/preferences"
import type {
  ChangeRecord,
  Neighbor,
  NewTask,
  PreviousValue,
  Task,
  TaskChange,
  TaskText,
} from "@/types/bindings/tasks"

interface Board {
  tasks: Task[]
  texts: Record<string, TaskText>
  automation: unknown
  opened: string[]
  commands: string[]
  sent: SentEvent[]
  renames: string[]
  tell: (event: string, payload: unknown) => void
  alarms: Alarm[]
  sound: AlarmSound
  previews: { tone: string; volume: number }[]
  pressGlobalShortcut: (keys: string) => void
  finishTask: (id: string) => void
  askWorktrees: (taskIds: string[]) => void
  deletedWorktrees: string[][]
  askedByAlarm: string[][]
  worktreeCheck: "normal" | "slow" | "fails"
}

interface SentEvent {
  target: { label: string }
  event: string
  payload: unknown
}

declare global {
  interface Window {
    clickableHeight?: number
    closings?: number
    openCapture?: () => void
    openDailyPriorities?: () => void
    openFocus?: () => void
  }
}

interface CommandArgs {
  text: string
  link: string
  height: number
  taskId: string
  provider: Provider
  externalId: string
  externalIds: string[]
  isEnabled: boolean
  icon: ProjectIcon
  keptId: string
  joinedId: string
  resourceId: string
  taskIds: string[]
  resourceIds: string[]
  settings: string
  sources: ProjectSource[]
  isChosen: boolean
  query: string
  key: string
  value: string
  source: ProjectSource | null
  projects: Project[]
  id: string
  statusId: string
  neighbor: Neighbor
  priority: Task["priority"]
  dueDate: string | null
  replacementId: string
  input: NewTask & AlarmInput & StatusInput
  ids: string[]
  alarms: Alarm[]
  until: string
  isOn: boolean
  sound: AlarmSound
  tone: string
  volume: number
  name: string
  color: string
  config: ViewConfig
  change: TaskChange
  record: ChangeRecord
  limit: FinishedLimit
  event: string
  handler: number
  shortcut: GlobalShortcut
  keys: string
  target: SentEvent["target"]
  payload: unknown
}

type EventCallback = (event: {
  event: string
  id: number
  payload: unknown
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
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    completedAt: null,
    finishedWork: null,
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
  const handlersOf: Record<string, number[]> = {}
  const openers: number[] = []
  const dailyPriorityOpeners: number[] = []
  const focusOpeners: number[] = []
  const shortcutListeners: number[] = []
  const finishListeners: number[] = []
  const worktreeListeners: number[] = []
  const preferences: Preferences = {
    captureShortcut: "CmdOrCtrl+Shift+Space",
    openShortcut: "Alt+Shift+Space",
    focusShortcut: "Ctrl+Shift+Space",
    joiningRules: ["issue", "branch"],
    finishedLimit: "week",
    hasFinishedReview: localStorage.getItem("finishedReview") !== null,
  }
  const board: Board = {
    tasks,
    texts: {},
    automation: null,
    opened: [],
    commands: [],
    sent: [],
    renames: [],
    tell: (event, payload) => {
      for (const id of handlersOf[event] ?? []) {
        callbacks[id]?.({ event, id, payload })
      }
    },
    alarms: JSON.parse(localStorage.getItem("alarms") ?? "[]") as Alarm[],
    sound: { tone: "ringtone/Radar", volume: 50, startsQuietly: true },
    previews: [],
    pressGlobalShortcut: (keys) => {
      for (const id of shortcutListeners) {
        callbacks[id]?.({ event: "global-shortcut-pressed", id, payload: keys })
      }
    },
    finishTask: (id) => {
      const task = find(id)
      const record = { previous: [placeOf(task, null)] }
      putInStatus(task, "done")
      const payload = { title: task.title, status: "Done", record }
      for (const id of finishListeners) {
        callbacks[id]?.({ event: "task-finished", id, payload })
      }
      tellDataChanged()
    },
    askWorktrees: (taskIds) => {
      for (const id of worktreeListeners) {
        callbacks[id]?.({ event: "worktrees-asked", id, payload: taskIds })
      }
    },
    deletedWorktrees: [],
    askedByAlarm: [],
    worktreeCheck: "normal",
  }
  const statuses: Status[] = (
    [
      ["inactive", "Inactive", "zinc", "inactive"],
      ["backlog", "Backlog", "zinc", "backlog"],
      ["todo", "To do", "slate", "open"],
      ["in-progress", "In progress", "amber", "active"],
      ["needs-review", "Needs review", "violet", "active"],
      ["waiting", "Waiting", "sky", "active"],
      ["done", "Done", "emerald", "done"],
      ["canceled", "Canceled", "zinc", "canceled"],
    ] as const
  ).map(([id, name, color, category], position) => ({
    id,
    name,
    color,
    category,
    position,
  }))
  let deleted: Task[] = []
  const views: SavedView[] = []
  function newProject(id: string, name: string): Project {
    return {
      id,
      name,
      icon: null,
      hasOwnName: false,
      hasOwnIcon: false,
      sources: [],
    }
  }
  function newSource(
    provider: Provider,
    externalId: string,
    name: string
  ): ProjectSource {
    return {
      provider,
      externalId,
      kind: provider === "linear" ? "team" : "repository",
      name,
      repository: null,
      isPrimary: false,
    }
  }
  function unlinkSource(provider: string, externalId: string) {
    for (const project of projects) {
      project.sources = project.sources.filter(
        (source) =>
          source.provider !== provider || source.externalId !== externalId
      )
    }
  }
  const projects = [
    newProject("client", "Client"),
    newProject("internal", "Internal"),
  ]
  const integrations = [
    "orca",
    "linear",
    "github",
    "google-calendar",
    "link",
  ].map((provider) => ({
    provider,
    kinds: [provider === "google-calendar" ? "property" : "items"],
    isEnabled: !["github", "google-calendar"].includes(provider),
    isBuiltIn: provider === "link",
    newItems: 0,
    chosenGroups: new Array<string>(),
    settings: {
      createTasks: false,
      removeTasks: true,
      importLabels: true,
      pullStatus: true,
      pushStatus: provider === "orca",
      finishTasks: false,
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
    lastError: null as string | null,
  }))

  const item: ItemDetails = {
    title: "Fix login",
    facts: [{ label: "Team", value: "Engineering" }],
    comments: [],
    actions: [
      {
        key: "status",
        code: "LI04",
        label: "Status",
        input: "choice",
        value: "Todo",
        options: [
          { value: "Todo", label: "Todo" },
          { value: "In Review", label: "In Review" },
        ],
      },
      {
        key: "due-date",
        code: "LI06",
        label: "Due date",
        input: "date",
        value: null,
        options: [],
      },
      {
        key: "comment",
        code: "LI07",
        label: "Comment",
        input: "text",
        value: null,
        options: [],
      },
    ],
  }
  let newItems: NewItem[] = ["Add export", "Fix totals"].map(
    (title, index) => ({
      externalId: `acme/app#${index}`,
      title,
      detail: `acme/app#${index}`,
      statusId: "todo",
      group: index === 0 ? "app" : "site",
      joins: null,
    })
  )
  const emptyMetadata = {
    containers: [],
    name: null,
    repository: null,
    remote: null,
    branch: null,
    linkedIssue: null,
    path: null,
    agentState: null,
    agentTitle: null,
    agentMessage: null,
    comment: null,
    statusLabel: null,
    statusKind: null,
    checks: null,
    review: null,
    hasConflicts: false,
    scope: null,
    priority: null,
    dueDate: null,
    labels: [],
    timeRange: null,
  }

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

  function isFinished(statusId: string) {
    const status = statuses.find(({ id }) => id === statusId)
    return status?.category === "done" || status?.category === "canceled"
  }

  function putInStatus(task: Task, statusId: string) {
    const wasFinished = isFinished(task.statusId)
    task.statusId = statusId
    if (!isFinished(statusId)) task.completedAt = null
    else if (!wasFinished) task.completedAt = new Date().toISOString()
  }

  board.tasks.forEach((task, index) => {
    task.position = index
  })

  function insert(tasks: Task[], neighbor: Neighbor | null) {
    const index = board.tasks.findIndex(({ id }) => id === neighbor?.taskId)
    const place = neighbor?.edge === "after" ? index + 1 : Math.max(index, 0)
    const next = board.tasks[place]?.position
    const previous = board.tasks[place - 1]?.position ?? (next ?? 0) - 2
    const step = ((next ?? previous + 2) - previous) / (tasks.length + 1)
    tasks.forEach((task, order) => {
      task.position = previous + step * (order + 1)
    })
    board.tasks.splice(place, 0, ...tasks)
  }

  function findPlace({
    statusId,
    priority,
    dueDate,
  }: Pick<Task, "statusId" | "priority" | "dueDate">): Neighbor | null {
    const ranks = ["urgent", "high", "medium", "low", "none"]
    const rankOf = (task: Pick<Task, "priority" | "dueDate">) =>
      `${ranks.indexOf(task.priority)} ${task.dueDate ?? "9999"}`
    const own = board.tasks.filter((task) => task.statusId === statusId)
    const rank = rankOf({ priority, dueDate })
    const below = own.find((task) => rankOf(task) >= rank)
    const last = own.at(-1)
    if (below) return { taskId: below.id, edge: "before" }
    return last ? { taskId: last.id, edge: "after" } : null
  }

  function neighborOf(task: Task): Neighbor | null {
    const index = board.tasks.indexOf(task)
    const above = board.tasks[index - 1]
    if (above) return { taskId: above.id, edge: "after" }
    const below = board.tasks[index + 1]
    return below ? { taskId: below.id, edge: "before" } : null
  }

  function placeOf(task: Task, neighbor: Neighbor | null): PreviousValue {
    const { id: taskId, statusId, completedAt } = task
    return {
      taskId,
      value: { kind: "place", value: { statusId, neighbor, completedAt } },
    }
  }

  function moveBeside(task: Task, neighbor: Neighbor) {
    board.tasks = board.tasks.filter((other) => other !== task)
    insert([task], neighbor)
  }

  function previousValue(task: Task, change: TaskChange): PreviousValue | null {
    const keep = (value: TaskChange): PreviousValue => ({
      taskId: task.id,
      value: { kind: "change", value },
    })
    switch (change.field) {
      case "statusId":
        return task.statusId === change.value ? null : placeOf(task, null)
      case "description":
      case "notes":
        return keep({
          field: change.field,
          value: readText(task.id)[change.field],
        })
      case "addTag":
      case "removeTag":
        return keep({ field: "tagIds", value: [...task.tagIds] })
      case "addBlocker":
      case "removeBlocker":
        return keep({ field: "blockerIds", value: [...task.blockerIds] })
      default:
        return keep({
          field: change.field,
          value: structuredClone(task[change.field]),
        } as TaskChange)
    }
  }

  function applyChange(task: Task, { field, value }: TaskChange) {
    switch (field) {
      case "statusId":
        putInStatus(task, value)
        break
      case "description":
      case "notes":
        Object.assign(readText(task.id), { [field]: value })
        break
      case "addTag":
        task.tagIds = [...new Set([...task.tagIds, value])]
        break
      case "removeTag":
        task.tagIds = task.tagIds.filter((id) => id !== value)
        break
      case "addBlocker":
        task.blockerIds = [...new Set([...task.blockerIds, value])]
        break
      case "removeBlocker":
        task.blockerIds = task.blockerIds.filter((id) => id !== value)
        break
      default:
        Object.assign(task, { [field]: value })
    }
  }

  function tellDataChanged() {
    for (const id of listeners) {
      callbacks[id]?.({ event: "data-changed", id, payload: null })
    }
  }

  window.openCapture = () => {
    for (const id of openers) {
      callbacks[id]?.({ event: "capture-opened", id, payload: null })
    }
  }

  window.openDailyPriorities = () => {
    for (const id of dailyPriorityOpeners) {
      callbacks[id]?.({ event: "open-daily-priorities", id, payload: null })
    }
  }

  window.openFocus = () => {
    for (const id of focusOpeners) {
      callbacks[id]?.({ event: "focus-opened", id, payload: null })
    }
  }

  function nextRingAt(time: string, date: string | null, repeatDays: number) {
    const [hours = 0, minutes = 0] = time.split(":").map(Number)
    const ring = date ? new Date(`${date}T00:00:00`) : new Date()
    ring.setHours(hours, minutes, 0, 0)
    if (date && repeatDays === 0 && ring <= new Date()) {
      throw {
        code: "invalid",
        message: "This time has already passed. Choose a later one.",
      }
    }
    while (ring <= new Date()) ring.setDate(ring.getDate() + 1)
    return ring.toISOString()
  }

  function findAlarm(id: string) {
    const alarm = board.alarms.find((current) => current.id === id)
    if (!alarm) throw new Error("The alarm does not exist.")
    return alarm
  }

  function finishRing(alarm: Alarm) {
    alarm.ringingSince = null
    alarm.isSnoozed = false
    if (alarm.repeatDays === 0) {
      alarm.isOn = false
      alarm.ringsAt = null
    } else {
      alarm.ringsAt = nextRingAt(alarm.time, null, alarm.repeatDays)
    }
    return alarm
  }

  const CHECK_DELAY = 300
  let tags: Tag[] = [{ id: "sales", name: "sales", color: "violet" }]
  let linearKey: string | null = null
  const CLOSED = ["Done", "Canceled"]
  const handlers: Record<string, (args: CommandArgs) => unknown> = {
    "plugin:app|version": () => "0.1.0",
    "plugin:updater|check": () =>
      localStorage.getItem("update") && {
        rid: 1,
        currentVersion: "0.1.0",
        version: localStorage.getItem("update"),
        rawJson: {},
      },
    list_tasks: () =>
      board.tasks.map((task) => ({
        ...task,
        finishedWork: isFinished(task.statusId) ? null : task.finishedWork,
      })),
    list_alarms: () => board.alarms,
    close_panel: () => {
      window.closings = (window.closings ?? 0) + 1
    },
    set_clickable_height: ({ height }) => {
      window.clickableHeight = height
    },
    get_alarm_sound: () => board.sound,
    save_alarm_sound: ({ sound }) => {
      board.sound = sound
    },
    list_alarm_tones: () => [
      { id: "ringtone/Radar", name: "Radar", group: "Alarm tones" },
      { id: "ringtone/Chimes", name: "Chimes", group: "Alarm tones" },
      { id: "sound/Glass", name: "Glass", group: "Mac sounds" },
    ],
    preview_alarm_tone: ({ tone, volume }) => {
      board.previews.push({ tone, volume })
    },
    save_alarm: ({ id, input }) => {
      const ringsAt = nextRingAt(input.time, input.date, input.repeatDays)
      const alarm: Alarm = {
        id: id ?? `alarm-${board.alarms.length + 1}`,
        taskId: input.taskId,
        time: input.time,
        date: input.repeatDays === 0 ? input.date : null,
        repeatDays: input.repeatDays,
        isOn: true,
        ringsAt,
        isSnoozed: false,
        ringingSince: null,
        createdAt: new Date().toISOString(),
      }
      board.alarms = [
        ...board.alarms.filter((current) => current.id !== alarm.id),
        alarm,
      ]
      return alarm
    },
    set_alarm_on: ({ id, isOn }) => {
      const alarm = findAlarm(id)
      alarm.isOn = isOn
      alarm.isSnoozed = false
      alarm.ringingSince = null
      alarm.ringsAt = isOn
        ? nextRingAt(alarm.time, null, alarm.repeatDays)
        : null
      return alarm
    },
    snooze_alarm: ({ id, until }) => {
      const alarm = findAlarm(id)
      alarm.isOn = true
      alarm.isSnoozed = true
      alarm.ringingSince = null
      alarm.ringsAt = until
      return alarm
    },
    stop_alarm: ({ id }) => finishRing(findAlarm(id)),
    delete_alarms: ({ ids }) => {
      const deletedAlarms = board.alarms.filter(({ id }) => ids.includes(id))
      board.alarms = board.alarms.filter(({ id }) => !ids.includes(id))
      return deletedAlarms
    },
    restore_alarms: ({ alarms }) => {
      board.alarms = [...board.alarms, ...alarms]
    },
    get_focus_list: () => {
      if (localStorage.getItem("focusListFails")) {
        throw { code: "database", message: "The database is busy." }
      }
      return localStorage.getItem("focusList") ?? ""
    },
    save_focus_list: ({ text }) => localStorage.setItem("focusList", text),
    show_focus_list: () => null,
    open_task_from_panel: ({ taskId }) => {
      board.opened.push(taskId)
    },
    open_alarm_task: ({ taskId }) => {
      board.opened.push(taskId)
    },
    get_task_text: ({ id }) => readText(id),
    list_statuses: () => statuses,
    list_projects: () => projects,
    create_project: ({ name }) => {
      const project = newProject(name, name)
      projects.push(project)
      return project
    },
    list_sources: ({ provider }) =>
      ["Client", "Website"].map((name) =>
        newSource(provider, `${provider}-${name}`, name)
      ),
    link_project_source: ({ id, source }) => {
      if (!source) return
      unlinkSource(source.provider, source.externalId)
      projects.find((project) => project.id === id)?.sources.push(source)
    },
    unlink_project_source: ({ provider, externalId }) =>
      unlinkSource(provider, externalId),
    create_project_from_source: ({ source }) => {
      if (!source) return null
      const project = newProject(source.name, source.name)
      project.sources = [{ ...source, isPrimary: true }]
      projects.push(project)
      return project
    },
    set_primary_source: ({ id, source }) => {
      for (const project of projects) {
        if (project.id !== id) continue
        project.name = source?.name ?? project.name
        project.sources = project.sources.map((one) => ({
          ...one,
          isPrimary: one.externalId === source?.externalId,
        }))
      }
    },
    restore_projects: ({ projects: previous }) => {
      for (const project of projects) {
        Object.assign(
          project,
          previous.find(({ id }) => id === project.id)
        )
      }
    },
    set_project_icon: ({ id, icon }) => {
      for (const project of projects) {
        if (project.id === id)
          Object.assign(project, { icon, hasOwnIcon: true })
      }
    },
    create_task_worktree: () => "new-worktree",
    add_image: () => "nx-image:dropped",
    set_integration_enabled: ({ provider, isEnabled }) => {
      for (const integration of integrations) {
        if (integration.provider !== provider) continue
        integration.isEnabled = isEnabled
      }
    },
    list_new_items: () => ({
      items: newItems,
      groups: ["app", "site"].map((name) => ({
        id: name,
        name,
        source: newSource("github", name, name),
      })),
      here: ["app"],
      skipped: [
        { group: "app", status: "Draft" },
        { group: "site", status: "Draft" },
      ],
    }),
    import_items: ({ externalIds }) => {
      const [example] = board.tasks
      for (const item of newItems) {
        if (!example || !externalIds.includes(item.externalId)) continue
        board.tasks.push({
          ...example,
          id: item.externalId,
          title: item.title,
          statusId: item.statusId,
          resources: [],
        })
      }
      newItems = newItems.filter(
        (item) => !externalIds.includes(item.externalId)
      )
      for (const integration of integrations) integration.newItems = 0
    },
    choose_groups: ({ provider, sources, isChosen }) => {
      const ids = sources.map(({ externalId }) => externalId)
      for (const integration of integrations) {
        if (integration.provider !== provider) continue
        integration.chosenGroups = [
          ...integration.chosenGroups.filter(
            (current) => !ids.includes(current)
          ),
          ...(isChosen ? ids : []),
        ]
      }
      if (!isChosen) return
      for (const source of sources) {
        const isLinked = projects.some((project) =>
          project.sources.some(
            (other) =>
              other.provider === source.provider &&
              other.externalId === source.externalId
          )
        )
        if (isLinked) continue
        const same = projects.find(
          (project) => project.name.toLowerCase() === source.name.toLowerCase()
        )
        if (same) {
          same.sources.push(source)
          continue
        }
        const project = newProject(source.name, source.name)
        project.sources = [{ ...source, isPrimary: true }]
        projects.push(project)
      }
    },
    list_source_icons: ({ provider }) =>
      provider === "orca"
        ? [
            {
              externalId: "site",
              icon: { kind: "emoji", value: "🌐", tone: "blue" },
            },
          ]
        : [],
    list_added_groups: () => [{ id: "app", tasks: 2 }],
    preview_removal: () => ({ tasks: 2, projects: ["app"] }),
    read_page_settings: () => localStorage.getItem("settings"),
    save_page_settings: ({ settings }) =>
      localStorage.setItem("settings", settings),
    list_views: () => views,
    save_view: ({ id, name, config }) => {
      const view = { id: id ?? "view", name, config }
      views.splice(0, views.length, view)
      return view.id
    },
    list_tags: () => tags.map((tag) => ({ ...tag })),
    create_tag: ({ name, color }) => {
      const tag = {
        id: `tag-${tags.length + 1}`,
        name,
        color: color ?? "amber",
      }
      tags.push(tag)
      tellDataChanged()
      return tag
    },
    update_tag: ({ id, name, color }) => {
      const tag = tags.find((current) => current.id === id)
      if (tag) Object.assign(tag, { name, color })
      tellDataChanged()
    },
    delete_tag: ({ id }) => {
      tags = tags.filter((tag) => tag.id !== id)
      for (const task of board.tasks) {
        task.tagIds = task.tagIds.filter((tagId) => tagId !== id)
      }
      tellDataChanged()
    },
    list_integrations: () => integrations,
    sync_now: () => {
      for (const integration of integrations) {
        integration.lastSyncedAt = new Date().toISOString()
        integration.lastError =
          integration.provider === "linear"
            ? localStorage.getItem("linearSyncError")
            : null
      }
    },
    search_items: ({ provider, query }) =>
      provider === "linear"
        ? [
            {
              provider,
              externalId: "ENG-1",
              title: "Fix login",
              detail: "ENG-1",
            },
            ...(query
              ? [
                  {
                    provider,
                    externalId: "ENG-9",
                    title: query,
                    detail: "ENG-9",
                  },
                ]
              : []),
          ]
        : provider === "orca" && query.includes("login")
          ? [
              {
                provider,
                externalId: "repo::login",
                title: "login",
                detail: "Platform",
              },
            ]
          : [],
    list_item_actions: ({ provider }) =>
      provider === "linear" ? item.actions : [],
    read_item_details: () => item,
    run_item_action: ({ resourceId, key, value }) => {
      for (const task of board.tasks) {
        const resource = task.resources.find(({ id }) => id === resourceId)
        if (resource && key === "status") resource.externalStatus = value
        if (resource && key === "delete") {
          task.resources = task.resources.filter(({ id }) => id !== resourceId)
          return
        }
      }
      const action = item.actions.find((current) => current.key === key)
      if (action?.input === "choice") action.value = value
      else {
        item.comments.push({
          id: `${item.comments.length}`,
          author: "You",
          body: value,
          createdAt: "2026-01-01T00:00:00.000Z",
        })
      }
    },
    delete_resource: ({ id }) => {
      for (const task of board.tasks) {
        task.resources = task.resources.filter((other) => other.id !== id)
      }
    },
    attach_item: ({ taskId, provider, externalId }) => {
      find(taskId).resources.push({
        id: externalId,
        taskId,
        provider,
        externalId,
        title: provider === "orca" ? "login" : externalId,
        uri: "https://linear.app",
        externalStatus: "Todo",
        metadata: { ...emptyMetadata, statusLabel: "Todo" },
        isProperty: false,
        endedAt: null,
      })
    },
    attach_link: ({ taskId, link }) => {
      find(taskId).resources.push({
        id: link,
        taskId,
        provider: "link",
        externalId: null,
        title: link,
        uri: link,
        externalStatus: null,
        metadata: emptyMetadata,
        isProperty: false,
        endedAt: null,
      })
    },
    save_automation: ({ input }) => {
      board.automation = input
      return "automation"
    },
    list_worktree_repositories: () => [{ id: "site", displayName: "Website" }],
    list_activity: () => [],
    get_preferences: () => preferences,
    save_global_shortcut: ({ shortcut, keys }) => {
      const fields = {
        capture: ["captureShortcut", "Quick capture"],
        open: ["openShortcut", "Open nx-todo"],
        focus: ["focusShortcut", "Focus list"],
      } as const
      const taken = Object.entries(fields).find(
        ([other, [field]]) => other !== shortcut && preferences[field] === keys
      )
      if (taken) {
        throw {
          code: "invalid",
          message: `“${taken[1][1]}” already uses this shortcut. Choose another one.`,
        }
      }
      preferences[fields[shortcut][0]] = keys
    },
    list_duplicates: () =>
      board.tasks.some(({ id }) => id === "b") &&
      board.tasks.some(({ id }) => id === "c") &&
      !board.commands.includes("keep_apart")
        ? [
            {
              firstId: "b",
              secondId: "c",
              resourceId: "r",
              rule: "issue",
              shared: "ENG-7",
            },
          ]
        : [],
    keep_apart: () => null,
    merge_tasks: ({ keptId, joinedId }) => {
      find(keptId).resources.push(...find(joinedId).resources)
      board.tasks = board.tasks.filter(({ id }) => id !== joinedId)
      return { keptId, joinedId }
    },
    move_source: ({ resourceId, taskId }) => {
      const from = board.tasks.find(({ resources }) =>
        resources.some(({ id }) => id === resourceId)
      )
      const source = from?.resources.find(({ id }) => id === resourceId)
      if (!from || !source) return null
      from.resources = from.resources.filter(({ id }) => id !== resourceId)
      find(taskId).resources.push({ ...source, taskId })
      return { resourceId }
    },
    get_notification_access: () => "notAsked",
    create_task: ({ input }) => {
      const id = `created-${board.tasks.length}`
      const number = board.tasks.length + 1
      const created: Task = {
        position: 0,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
        completedAt: null,
        finishedWork: null,
        blockerIds: [],
        subtasks: [],
        resources: [],
        ...input,
        id,
        number,
      }
      insert([created], findPlace(input))
      return id
    },
    change_tasks: ({ ids, change }) => {
      if (change.field === "title") board.renames.push(change.value)
      const tasks = board.tasks.filter(({ id }) => ids.includes(id))
      const previous = tasks.flatMap(
        (task) => previousValue(task, change) ?? []
      )
      for (const task of tasks.toReversed()) {
        if (previous.some(({ taskId }) => taskId === task.id))
          applyChange(task, change)
      }
      return { previous }
    },
    move_tasks: ({ ids, statusId, neighbor }) => {
      const moved = board.tasks.filter(({ id }) => ids.includes(id))
      const previous: PreviousValue[] = []
      let beside: Neighbor = neighbor
      for (const task of moved) {
        previous.push(placeOf(task, neighborOf(task)))
        putInStatus(task, statusId)
        moveBeside(task, beside)
        beside = { taskId: task.id, edge: "after" }
      }
      return { previous }
    },
    undo_task_change: ({ record }) => {
      const reverted: PreviousValue[] = []
      for (const { taskId, value } of record.previous.toReversed()) {
        const task = find(taskId)
        if (value.kind === "place") {
          const { statusId, completedAt, neighbor } = value.value
          reverted.push(placeOf(task, neighbor && neighborOf(task)))
          Object.assign(task, { statusId, completedAt })
          if (neighbor) moveBeside(task, neighbor)
        } else {
          const current = previousValue(task, value.value)
          if (current) reverted.push(current)
          applyChange(task, value.value)
        }
      }
      board.tasks.sort((a, b) => a.position - b.position)
      return { previous: reverted }
    },
    save_finished_limit: ({ limit }) => {
      preferences.finishedLimit = limit
    },
    close_finished_review: () => {
      preferences.hasFinishedReview = false
    },
    create_status: ({ input }) => {
      const { name, color, category } = input
      const id = name.toLowerCase().replaceAll(" ", "-")
      statuses.push({ id, name, color, category, position: statuses.length })
      return id
    },
    update_status: ({ id, input: { name, color, category } }) => {
      const status = statuses.find((one) => one.id === id)
      if (status) Object.assign(status, { name, color, category })
    },
    reorder_statuses: ({ ids }) => {
      statuses.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
      statuses.forEach((status, index) => {
        status.position = index
      })
    },
    delete_status: ({ id, replacementId }) => {
      for (const task of board.tasks) {
        if (task.statusId === id) putInStatus(task, replacementId)
      }
      const index = statuses.findIndex((status) => status.id === id)
      if (index !== -1) statuses.splice(index, 1)
    },
    list_deleted_tasks: () =>
      deleted.map(({ id, number, title }) => ({
        id,
        number,
        title,
        deletedAt: "2026-01-01T00:00:00.000Z",
      })),
    restore_tasks: ({ ids }) => {
      board.tasks.push(...deleted.filter(({ id }) => ids.includes(id)))
      board.tasks.sort((a, b) => a.position - b.position)
      deleted = deleted.filter(({ id }) => !ids.includes(id))
    },
    delete_tasks: ({ ids }) => {
      deleted.push(...ids.map(find))
      board.tasks = board.tasks.filter(({ id }) => !ids.includes(id))
    },
    open_resource: ({ id }) => {
      board.opened.push(id)
    },
    has_linear_key: () => linearKey !== null,
    save_linear_key: ({ key }) => {
      if (key.includes("wrong")) {
        throw {
          code: "external",
          message:
            "Linear refused the API key. Create a new key in Linear and save it in nx-todo's Linear settings.",
        }
      }
      linearKey = key
      return "Ana"
    },
    remove_linear_key: () => {
      linearKey = null
    },
    check_tasks_deletion: async ({ ids }) => {
      await new Promise((resolve) => setTimeout(resolve, CHECK_DELAY))
      return ids.flatMap(checkDeletion)
    },
    check_worktrees: async ({ taskIds }) => {
      const delay = board.worktreeCheck === "slow" ? 3000 : CHECK_DELAY
      await new Promise((resolve) => setTimeout(resolve, delay))
      if (board.worktreeCheck === "fails") {
        throw { code: "external", message: "The database is busy." }
      }
      return openWorktrees(taskIds).map(checkWorktree)
    },
    delete_worktrees: async ({ taskIds, resourceIds }) => {
      await new Promise((resolve) => setTimeout(resolve, CHECK_DELAY))
      board.deletedWorktrees.push(resourceIds)
      const chosen = openWorktrees(taskIds).filter(({ id }) =>
        resourceIds.includes(id)
      )
      const isLocked = ({ title }: Resource) => title.startsWith("locked")
      const deleted = chosen.filter((worktree) => !isLocked(worktree))
      for (const worktree of deleted) {
        worktree.endedAt = "2026-01-01T00:00:00.000Z"
      }
      return {
        deleted: deleted.map(({ title }) => title),
        kept: chosen.filter(isLocked).map(({ title }) => ({
          title,
          reason: "The folder is in use.",
        })),
      }
    },
    ask_alarm_worktrees: ({ taskIds }) => {
      board.askedByAlarm.push(taskIds)
    },
  }

  function openWorktrees(taskIds: string[]): Resource[] {
    return board.tasks
      .filter(({ id, statusId }) => {
        const status = statuses.find((one) => one.id === statusId)
        return taskIds.includes(id) && status?.category === "done"
      })
      .flatMap(({ resources }) => resources)
      .filter(({ provider, endedAt }) => provider === "orca" && !endedAt)
  }

  function checkWorktree({ id, provider, title }: Resource): ItemCheck {
    const check = { resourceId: id, provider, title }
    if (title.startsWith("changed")) {
      return {
        ...check,
        outcome: "blocked",
        text: "It has 2 changes that are not committed. Commit or discard them in Orca first.",
        action: null,
        fix: { kind: "open", label: "Open" },
      }
    }
    return {
      ...check,
      outcome: "close",
      text: `Orca deletes the worktree. Its branch ${title} stays.`,
      action: closingAction("OR06", "Delete worktree"),
      fix: null,
    }
  }

  function closingAction(code: string, label: string): ItemAction {
    return {
      key: "delete",
      code,
      label,
      input: "nothing",
      value: null,
      options: [],
    }
  }

  function checkDeletion(id: string): ItemCheck[] {
    return find(id).resources.map((resource): ItemCheck => {
      const check = {
        resourceId: resource.id,
        provider: resource.provider,
        title: resource.title,
        action: null,
        fix: null,
      }
      if (resource.provider === "orca") {
        return {
          ...check,
          outcome: "close",
          text: `Orca deletes the worktree. Its branch ${resource.title} stays.`,
          action: closingAction("OR06", "Delete worktree"),
        }
      }
      const status = resource.externalStatus ?? "Todo"
      if (resource.provider !== "linear" || CLOSED.includes(status)) {
        return {
          ...check,
          outcome: "unlink",
          text: "Only the link is removed.",
        }
      }
      if (resource.externalId === "ENG-9") {
        return {
          ...check,
          outcome: "blocked",
          text: "Ana opened it, so only they can close it. Remove it from this task, or wait until it is merged or closed.",
          fix: { kind: "remove", label: "Remove" },
        }
      }
      if (linearKey) {
        return {
          ...check,
          outcome: "close",
          text: "Linear deletes the issue and keeps it in Recently deleted for 30 days.",
          action: closingAction("LI08", "Delete issue"),
        }
      }
      return {
        ...check,
        outcome: "blocked",
        text: `It is still ${status} in Linear. Deleting issues from nx-todo needs a Linear API key. Add one, or close the issue in Linear first.`,
        fix: { kind: "settings", label: "Add key" },
      }
    })
  }

  Object.assign(window, {
    board,
    __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => undefined },
    __TAURI_INTERNALS__: {
      metadata: {
        currentWindow: { label: "main" },
        currentWebview: { windowLabel: "main", label: "main" },
      },
      transformCallback: (callback: EventCallback) =>
        callbacks.push(callback) - 1,
      invoke: async (command: string, args: CommandArgs) => {
        board.commands.push(command)
        if (command === "plugin:event|emit_to") {
          const { target, event, payload } = args
          board.sent.push({ target, event, payload })
          return null
        }
        if (command === "plugin:event|listen") {
          handlersOf[args.event] = [
            ...(handlersOf[args.event] ?? []),
            args.handler,
          ]
          if (args.event === "data-changed") listeners.push(args.handler)
          if (args.event === "capture-opened") openers.push(args.handler)
          if (args.event === "open-daily-priorities")
            dailyPriorityOpeners.push(args.handler)
          if (args.event === "focus-opened") focusOpeners.push(args.handler)
          if (args.event === "global-shortcut-pressed") {
            shortcutListeners.push(args.handler)
          }
          if (args.event === "worktrees-asked") {
            worktreeListeners.push(args.handler)
          }
          if (args.event === "task-finished") {
            finishListeners.push(args.handler)
          }
          return args.handler
        }
        const handler = handlers[command]
        const reply = await (handler
          ? handler(args)
          : command.startsWith("list_")
            ? []
            : null)
        if (handler && !/^(list|get|plan)_/.test(command)) {
          setTimeout(tellDataChanged)
        }
        return structuredClone(reply ?? null)
      },
    },
  })
}
