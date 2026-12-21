const MOVES: Record<string, { column: number; row: number }> = {
  ArrowUp: { column: 0, row: -1 },
  ArrowDown: { column: 0, row: 1 },
  J: { column: 0, row: 1 },
  K: { column: 0, row: -1 },
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
}

const EXTEND = "Shift+"

export interface HighlightMove {
  key: string
  isSelecting: boolean
}

export function readHighlightMove(keys: string | null): HighlightMove | null {
  const isSelecting = keys?.startsWith(EXTEND) ?? false
  const key = (isSelecting ? keys?.slice(EXTEND.length) : keys) ?? ""
  return key in MOVES ? { key, isSelecting } : null
}

export function readRowStep(key: string): number {
  return MOVES[key]?.row ?? 0
}

export function findNeighbor(
  columns: string[][],
  taskId: string | null,
  key: string,
  pickBeside?: (target: string[]) => string | null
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
  const beside = target === column ? null : pickBeside?.(target)
  return (
    beside ?? target[Math.min(Math.max(row, 0), target.length - 1)] ?? taskId
  )
}
