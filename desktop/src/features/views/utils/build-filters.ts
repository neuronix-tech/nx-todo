import { PRIORITIES } from "@/features/tasks/constants/priorities"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import type { ViewFilters } from "@/types/bindings/views"

export type FilterPair = [key: string, value: string]

export function buildFilters(pairs: FilterPair[]): ViewFilters {
  function read(key: keyof ViewFilters): string[] {
    return pairs.filter(([other]) => other === key).map(([, value]) => value)
  }

  return {
    statusIds: read("statusIds"),
    priorities: PRIORITIES.map(({ value }) => value).filter((value) =>
      read("priorities").includes(value)
    ),
    tagIds: read("tagIds"),
    projectIds: read("projectIds"),
    apps: read("apps"),
    due: DUE_FILTERS.map(({ value }) => value).filter((value) =>
      read("due").includes(value)
    ),
    work: read("work").filter((value) => value === "finished"),
  }
}

export function listPairs(filters: ViewFilters): FilterPair[] {
  return Object.entries(filters).flatMap(([key, values]) =>
    values.map((value): FilterPair => [key, value])
  )
}
