import { useState, type KeyboardEvent } from "react"

import { useAllTaskEntries } from "@/features/navigation/hooks/use-all-task-entries"
import { useAnswerEntries } from "@/features/navigation/hooks/use-answer-entries"
import { useCurrentTask } from "@/features/navigation/hooks/use-current-task"
import { useItemEntries } from "@/features/navigation/hooks/use-item-entries"
import { useQuickListEntries } from "@/features/navigation/hooks/use-quick-list-entries"
import { useRootEntries } from "@/features/navigation/hooks/use-root-entries"
import { useTaskEntries } from "@/features/navigation/hooks/use-task-entries"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import { askTaskScope } from "@/features/navigation/utils/ask-task-scope"
import { rankEntries } from "@/features/navigation/utils/rank-entries"
import { scopePlaceholder } from "@/features/navigation/utils/scope-placeholder"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import type { Task } from "@/types/bindings/tasks"

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandList,
} from "@/components/ui/command"
import { PaletteFooter } from "@/features/navigation/components/palette/palette-footer"
import { PaletteRow } from "@/features/navigation/components/palette/palette-row"

const ONLY_TRANSACTIONS = ">"

export function PaletteContent({ onClose }: { onClose: () => void }) {
  const startScope = useCommandPaletteStore((state) => state.startScope)
  const [scopes, setScopes] = useState<PaletteScope[]>(
    startScope ? [startScope] : []
  )
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState("")
  const scope = scopes.at(-1) ?? null
  const isOnlyTransactions = !scope && search.startsWith(ONLY_TRANSACTIONS)
  const query = isOnlyTransactions ? search.slice(1) : search
  const currentTask = useCurrentTask()
  const { openTask } = useOpenTask()
  const options = { onEnter: enter, onRun: run }

  const task = scope?.kind === "task" ? scope.task : currentTask
  const taskEntries = useTaskEntries({ task, ...options })
  const { transactions, places } = useRootEntries({
    hasTask: currentTask !== null,
    ...options,
  })
  const lists = useQuickListEntries(scope ? "" : query, run)
  const allTasks = useAllTaskEntries(chooseTask)
  const itemEntries = useItemEntries(
    scope?.kind === "item" ? scope : null,
    search,
    onClose
  )

  const answers = useAnswerEntries(
    scope?.kind === "ask" ? scope : null,
    search,
    run
  )

  const isText =
    (scope?.kind === "item" &&
      (scope.action.input === "text" || scope.action.input === "time")) ||
    (scope?.kind === "ask" && !scope.question.options)
  const entries = {
    root: isOnlyTransactions
      ? [...taskEntries.filter((entry) => entry.code), ...transactions]
      : [...taskEntries, ...lists, ...transactions, ...places, ...allTasks],
    task: taskEntries,
    pickTask: allTasks,
    item: itemEntries,
    ask: answers,
  }[scope?.kind ?? "root"]
  const groups = rankEntries(entries, isText ? "" : query)
  const shown = groups.flatMap((group) => group.entries)
  const active = shown.some((entry) => entry.id === selected)
    ? selected
    : (shown[0]?.id ?? "")

  function handleSearch(value: string) {
    setSearch(value)
    setSelected("")
  }

  function enter(next: PaletteScope) {
    setScopes([...scopes, next])
    handleSearch("")
  }

  function run(action: () => void) {
    onClose()
    action()
  }

  function chooseTask(chosen: Task) {
    if (scope?.kind !== "pickTask") {
      run(() => openTask(chosen.id))
      return
    }
    const ask = askTaskScope(scope.transaction, chosen)
    if (ask) enter(ask)
    else run(() => scope.transaction.runOn(chosen, ""))
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Backspace" && search === "" && scope) {
      event.preventDefault()
      setScopes(scopes.slice(0, -1))
    }
    if (event.key === "Tab") {
      event.preventDefault()
      const chosen = shown.find((entry) => entry.id === active)?.task
      if (chosen && !scope) enter({ kind: "task", task: chosen })
    }
  }

  return (
    <Command
      loop
      shouldFilter={false}
      value={active}
      onValueChange={setSelected}
    >
      <CommandInput
        autoFocus
        value={search}
        onValueChange={handleSearch}
        onKeyDown={handleKeyDown}
        placeholder={scopePlaceholder(scope)}
      />
      <CommandList className="h-96 max-h-[60vh]">
        {groups.map((group) => (
          <CommandGroup key={group.group} heading={group.group}>
            {group.entries.map((entry) => (
              <PaletteRow key={entry.id} entry={entry} />
            ))}
          </CommandGroup>
        ))}
        {shown.length === 0 && !isText && (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No results.
          </p>
        )}
      </CommandList>
      <PaletteFooter isScoped={scope !== null} />
    </Command>
  )
}
