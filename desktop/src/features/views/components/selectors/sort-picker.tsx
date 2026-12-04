import { useViewStore } from "@/features/views/store/view-store"
import type { ViewSort } from "@/types/bindings/views"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { IconArrowsSort } from "@tabler/icons-react"

const SORTS: { value: ViewSort; label: string }[] = [
  { value: "manual", label: "Manual" },
  { value: "priority", label: "Priority" },
  { value: "dueDate", label: "Due date" },
  { value: "newest", label: "Newest" },
]

export function SortPicker() {
  const sort = useViewStore((state) => state.sort)
  const setSort = useViewStore((state) => state.setSort)
  const selected = SORTS.find((option) => option.value === sort)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground" />
        }
      >
        <IconArrowsSort />
        {selected?.label}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          {SORTS.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
