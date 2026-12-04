interface Drop {
  column: string[]
  taskId: string
  overId: string
  isNewColumn: boolean
}

export function findNextTaskId({
  column,
  taskId,
  overId,
  isNewColumn,
}: Drop): string | null {
  const from = column.indexOf(taskId)
  const to = column.indexOf(overId)
  if (to === -1 && !isNewColumn) return null
  if (to === -1 || to === from) return column[from + 1] ?? null
  return column[to > from ? to + 1 : to] ?? null
}
