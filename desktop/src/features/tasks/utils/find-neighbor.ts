const MOVES: Record<string, { column: number; row: number }> = {
  ArrowUp: { column: 0, row: -1 },
  ArrowDown: { column: 0, row: 1 },
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
}

export function isNavigationKey(key: string): boolean {
  return key in MOVES
}

export function findNeighbor(
  columns: string[][],
  taskId: string | null,
  key: string
): string | null {
  const move = MOVES[key]
  if (!move) return taskId
  const filled = columns.filter((column) => column.length > 0)
  const columnIndex = filled.findIndex(
    (column) => taskId !== null && column.includes(taskId)
  )
  const column = filled[columnIndex]
  if (!column || taskId === null) return filled[0]?.[0] ?? null
  const row = column.indexOf(taskId) + move.row
  const target = filled[columnIndex + move.column] ?? column
  return target[Math.min(Math.max(row, 0), target.length - 1)] ?? taskId
}
