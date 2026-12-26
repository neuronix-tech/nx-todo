import { useState, type MouseEvent, type ReactNode } from "react"

import { matchScore } from "@/lib/search/match-score"
import { cn } from "@/lib/utils"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Checkbox } from "@/components/ui/checkbox"
import { IconMinus, IconPlus } from "@tabler/icons-react"

export interface PickerOption {
  value: string
  label: string
  detail?: string
  keywords?: string
  group?: string
  icon?: ReactNode
}

interface OptionListProps {
  options: PickerOption[]
  selected: string[]
  partial?: string[]
  isMultiple?: boolean
  placeholder: string
  initialSearch?: string
  createLabel?: string
  emptyLabel?: string
  onSelect: (value: string) => void
  onCreate?: (name: string) => void
}

export function OptionList({
  options,
  selected,
  partial = [],
  isMultiple = false,
  placeholder,
  initialSearch = "",
  createLabel,
  emptyLabel = "No results.",
  onSelect,
  onCreate,
}: OptionListProps) {
  const [search, setSearch] = useState(initialSearch)
  const [selectedFirst] = useState(() => new Set(isMultiple ? selected : []))
  const shown = [
    ...options.filter((option) => selectedFirst.has(option.value)),
    ...options.filter((option) => !selectedFirst.has(option.value)),
  ]
  const name = search.trim()
  const canCreate =
    onCreate !== undefined &&
    name !== "" &&
    !options.some((option) => option.label.toLowerCase() === name.toLowerCase())

  function keepSearchFocused(event: MouseEvent) {
    event.preventDefault()
  }

  function handleCreate() {
    onCreate?.(name)
    setSearch("")
  }

  return (
    <Command loop filter={matchScore} className="rounded-lg">
      <CommandInput
        autoFocus
        placeholder={placeholder}
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        {!canCreate && <CommandEmpty>{emptyLabel}</CommandEmpty>}
        {[...new Set(shown.map((option) => option.group))].map((group) => (
          <CommandGroup key={group ?? "options"} heading={group}>
            {shown
              .filter((option) => option.group === group)
              .map((option) => (
                <CommandItem
                  key={option.value}
                  value={[
                    option.label,
                    option.group,
                    option.detail,
                    option.value,
                  ].join(" ")}
                  keywords={option.keywords ? [option.keywords] : undefined}
                  data-checked={!isMultiple && selected.includes(option.value)}
                  aria-checked={
                    isMultiple ? selected.includes(option.value) : undefined
                  }
                  onMouseDown={keepSearchFocused}
                  onSelect={() => onSelect(option.value)}
                >
                  {isMultiple && (
                    <Checkbox
                      aria-hidden
                      tabIndex={-1}
                      checked={selected.includes(option.value)}
                      className={cn(
                        "pointer-events-none",
                        !selected.includes(option.value) &&
                          "opacity-0 group-data-selected/command-item:opacity-100"
                      )}
                    />
                  )}
                  {option.icon}
                  <span className="min-w-0 flex-1 break-words">
                    {option.label}
                  </span>
                  {option.detail && (
                    <span className="shrink-0 text-[0.6875rem] text-muted-foreground tabular-nums">
                      {option.detail}
                    </span>
                  )}
                  {partial.includes(option.value) && (
                    <IconMinus
                      role="img"
                      aria-label="Some of the tasks"
                      className="absolute right-2.5"
                    />
                  )}
                </CommandItem>
              ))}
          </CommandGroup>
        ))}
        {canCreate && (
          <CommandGroup>
            <CommandItem
              value={`create ${name}`}
              onMouseDown={keepSearchFocused}
              onSelect={handleCreate}
            >
              <IconPlus />
              <span className="min-w-0 flex-1 break-words">
                {createLabel} “{name}”
              </span>
            </CommandItem>
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )
}
