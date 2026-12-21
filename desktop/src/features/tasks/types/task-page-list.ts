import type { ListGroup } from "@/features/tasks/types/list-group"

export interface TaskPageList {
  listKey: string
  canSelect: boolean
  columns: string[][]
  groups: ListGroup[]
}
