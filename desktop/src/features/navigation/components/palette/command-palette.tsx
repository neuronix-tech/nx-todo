import { useNavigate } from "react-router"

import { APP_PAGES } from "@/config/navigation/app-pages"
import { syncNow } from "@/features/integrations/services/sync-now"
import { useFilterCounts } from "@/features/navigation/hooks/use-filter-counts"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { taskCode } from "@/features/tasks/utils/task-code"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { useViewStore } from "@/features/views/store/view-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { matchScore } from "@/lib/search/match-score"
import type { DueFilter } from "@/types/bindings/views"
import { isDarkTheme, useThemeStore } from "@/store/theme/theme-store"

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { DueLevelIcon } from "@/features/tasks/components/badges/due-level-icon"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import {
  IconKeyboard,
  IconPlus,
  IconRefresh,
  IconSunMoon,
} from "@tabler/icons-react"

export function CommandPalette() {
  const { isOpen, setOpen, setShortcutsOpen } = useCommandPaletteStore()
  const { openCreate, openTask } = useTaskDialogStore()
  const { data: tasks = [] } = useTasks()
  const { mutate: openResource } = useOpenResource()
  const { mutate: sync } = useDesktopMutation(syncNow)
  const { theme, setTheme } = useThemeStore()
  const newTaskKeys = useShortcutLabel("newTask")
  const helpKeys = useShortcutLabel("help")
  const counts = useFilterCounts()
  const showOnly = useViewStore((state) => state.showOnly)
  const navigate = useNavigate()

  function run(action: () => void) {
    setOpen(false)
    action()
  }

  function showDue(due: DueFilter) {
    void navigate("/")
    showOnly("due", due)
  }

  return (
    <CommandDialog open={isOpen} onOpenChange={setOpen} className="sm:max-w-xl">
      <Command loop filter={matchScore}>
        <CommandInput
          autoFocus
          placeholder="Search tasks, links and commands..."
        />
        <CommandList className="max-h-96">
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Commands">
            <CommandItem onSelect={() => run(() => openCreate())}>
              <IconPlus />
              New task
              <CommandShortcut>{newTaskKeys}</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => sync())}>
              <IconRefresh />
              Sync now
            </CommandItem>
            <CommandItem
              onSelect={() =>
                run(() => setTheme(isDarkTheme(theme) ? "light" : "dark"))
              }
            >
              <IconSunMoon />
              Switch theme
            </CommandItem>
            <CommandItem onSelect={() => run(() => setShortcutsOpen(true))}>
              <IconKeyboard />
              Keyboard shortcuts
              <CommandShortcut>{helpKeys}</CommandShortcut>
            </CommandItem>
            {APP_PAGES.map((page) => (
              <CommandItem
                key={page.path}
                onSelect={() => run(() => void navigate(page.path))}
              >
                <page.icon />
                {page.title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Due">
            {DUE_FILTERS.map((due) => (
              <CommandItem
                key={due.value}
                value={`due ${due.label} tasks`}
                onSelect={() => run(() => showDue(due.value))}
              >
                <DueLevelIcon level={due.level} />
                {due.label}
                <CommandShortcut>
                  {counts.due.get(due.value) ?? 0}
                </CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Tasks">
            {tasks.map((task) => (
              <CommandItem
                key={task.id}
                value={`${taskCode(task)} ${task.title} ${task.id}`}
                onSelect={() => run(() => openTask(task.id))}
              >
                <PriorityIcon priority={task.priority} />
                <span className="shrink-0 font-mono text-[0.6875rem] text-muted-foreground">
                  {taskCode(task)}
                </span>
                <span className="truncate">{task.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Open link">
            {tasks.flatMap((task) =>
              task.resources.map((resource) => (
                <CommandItem
                  key={resource.id}
                  value={`open ${resource.title} ${task.title} ${resource.id}`}
                  onSelect={() => run(() => openResource(resource.id))}
                >
                  <ResourceIcon provider={resource.provider} />
                  <span className="max-w-1/2 shrink-0 truncate">
                    {resource.title}
                  </span>
                  <span className="truncate text-muted-foreground">
                    {task.title}
                  </span>
                </CommandItem>
              ))
            )}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
