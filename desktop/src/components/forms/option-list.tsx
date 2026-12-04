import { useState, type ReactNode } from "react"

import { matchScore } from "@/lib/search/match-score"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { IconPlus } from "@tabler/icons-react"

export interface PickerOption {
  value: string
  label: string
  detail?: string
  group?: string
  icon?: ReactNode
}

interface OptionListProps {
  options: PickerOption[]
  selected: string[]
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
  placeholder,
  initialSearch = "",
  createLabel,
  emptyLabel = "No results.",
  onSelect,
  onCreate,
}: OptionListProps) {
  const [search, setSearch] = useState(initialSearch)
  const name = search.trim()
  const canCreate =
    onCreate !== undefined &&
    name !== "" &&
    !options.some((option) => option.label.toLowerCase() === name.toLowerCase())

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
        {[...new Set(options.map((option) => option.group))].map((group) => (
          <CommandGroup key={group ?? "options"} heading={group}>
            {options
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
                  data-checked={selected.includes(option.value)}
                  onSelect={() => onSelect(option.value)}
                >
                  {option.icon}
                  <span className="min-w-0 flex-1 break-words">
                    {option.label}
                  </span>
                  {option.detail && (
                    <span className="shrink-0 text-[0.6875rem] text-muted-foreground tabular-nums">
                      {option.detail}
                    </span>
                  )}
                </CommandItem>
              ))}
          </CommandGroup>
        ))}
        {canCreate && (
          <CommandGroup>
            <CommandItem value={`create ${name}`} onSelect={handleCreate}>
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
