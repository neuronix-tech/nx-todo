import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import type { ViewConfig } from "@/types/bindings/views"

export const DEFAULT_VIEW: ViewConfig = {
  filters: EMPTY_FILTERS,
  layout: "board",
  sort: "manual",
}
