export function findSurvivor(
  previous: string[][],
  taskId: string | null,
  shownIds: Set<string>
): string | null {
  if (taskId === null || shownIds.has(taskId)) return taskId
  const column = previous.find((ids) => ids.includes(taskId))
  if (!column) return null
  const index = column.indexOf(taskId)
  const after = column.slice(index + 1)
  const before = column.slice(0, index).reverse()
  return [...after, ...before].find((id) => shownIds.has(id)) ?? null
}
