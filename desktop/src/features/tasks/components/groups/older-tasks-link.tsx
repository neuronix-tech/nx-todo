import { useNavigate } from "react-router"

import { usePageSearchStore } from "@/features/views/store/page-search-store"
import { useTaskSearch } from "@/features/views/hooks/use-task-search"
import { countOf } from "@/lib/format/count-of"
import { cn } from "@/lib/utils"
import type { Status } from "@/types/bindings/workflow"

import { Button } from "@/components/ui/button"
import { IconArrowRight } from "@tabler/icons-react"

interface OlderTasksLinkProps {
  status: Status
  count: number
  className?: string
}

export function OlderTasksLink({
  status,
  count,
  className,
}: OlderTasksLinkProps) {
  const { value: search } = useTaskSearch()
  const setSearch = usePageSearchStore((state) => state.setSearch)
  const navigate = useNavigate()

  function handleClick() {
    const path = `/status/${status.id}`
    setSearch(path, search)
    void navigate(path)
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn("w-fit text-muted-foreground", className)}
      onClick={handleClick}
    >
      {countOf(count, "older tasks")}
      <IconArrowRight />
    </Button>
  )
}
