import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { IconFilterOff } from "@tabler/icons-react"

interface EmptyFilterStateProps {
  title?: string
  description: string
  onClearFilters: () => void
  extra?: ReactNode
  className?: string
}

export function EmptyFilterState({
  title = "No tasks match",
  description,
  onClearFilters,
  extra,
  className,
}: EmptyFilterStateProps) {
  return (
    <Empty className={cn("py-16", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconFilterOff className="size-4" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm" onClick={onClearFilters}>
          Clear filters
        </Button>
        {extra}
      </EmptyContent>
    </Empty>
  )
}
