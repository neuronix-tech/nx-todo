import { useRef } from "react"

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
  const { isOpen, opening, initialSearch, setOpen } = useFilterMenuStore()
  const options = useFilterOptions()
  const shortcut = useShortcutLabel("filter")
  const isUsingMouse = useRef(false)

  function handleSelect(value: string) {
    options.find((option) => option.value === value)?.toggle()
    if (!isUsingMouse.current) setOpen(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={(next) => setOpen(next)}>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <IconFilter />
        <span className="max-lg:sr-only">Filter</span>
        <Kbd className="max-lg:hidden">{shortcut}</Kbd>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        finalFocus={false}
        className="w-72 p-0"
        onPointerDownCapture={() => {
          isUsingMouse.current = true
        }}
        onKeyDownCapture={() => {
          isUsingMouse.current = false
        }}
      >
        <OptionList
          key={opening}
          initialSearch={initialSearch}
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
