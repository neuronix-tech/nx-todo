import { SORTS } from "@/features/views/constants/sorts"
import { usePageView } from "@/features/views/hooks/use-page-view"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { IconArrowsSort } from "@tabler/icons-react"

export function SortPicker() {
  const { sort, change } = usePageView()
  const selected = SORTS.find((option) => option.value === sort)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground" />
        }
      >
        <IconArrowsSort />
        <span className="max-lg:sr-only">{selected?.label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(value) => change({ sort: value })}
        >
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
