import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useFilterOptions } from "@/features/views/hooks/use-filter-options"
import { useFilterMenuStore } from "@/features/views/store/filter-menu-store"

import { OptionList } from "@/components/forms/option-list"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { IconFilter } from "@tabler/icons-react"

export function FilterMenu() {
  const { isOpen, opening, setOpen } = useFilterMenuStore()
  const options = useFilterOptions()
  const shortcut = useShortcutLabel("filter")

  function handleSelect(value: string) {
    options.find((option) => option.value === value)?.toggle()
    setOpen(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground" />
        }
      >
        <IconFilter />
        Filter
        <Kbd>{shortcut}</Kbd>
      </PopoverTrigger>
      <PopoverContent align="end" finalFocus={false} className="w-72 p-0">
        <OptionList
          key={opening}
          options={options}
          selected={options
            .filter((option) => option.isActive)
            .map((option) => option.value)}
          placeholder="Filter by..."
          onSelect={handleSelect}
        />
      </PopoverContent>
    </Popover>
  )
}
