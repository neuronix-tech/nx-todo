import { addMonths, format } from "date-fns"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react"

interface MonthNavigationProps {
  month: Date
  onChange: (month: Date) => void
}

export function MonthNavigation({ month, onChange }: MonthNavigationProps) {
  return (
    <div className="flex h-9 shrink-0 items-center gap-1 border-b px-3">
      <h2 className="mr-2 w-32 text-xs font-medium">
        {format(month, "MMMM yyyy")}
      </h2>
      <Hint label="Previous month">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous month"
          onClick={() => onChange(addMonths(month, -1))}
        >
          <IconChevronLeft />
        </Button>
      </Hint>
      <Hint label="Next month">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next month"
          onClick={() => onChange(addMonths(month, 1))}
        >
          <IconChevronRight />
        </Button>
      </Hint>
      <Button variant="ghost" size="sm" onClick={() => onChange(new Date())}>
        Today
      </Button>
    </div>
  )
}
