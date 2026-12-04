export function imageAddress(taskId: string, source: string): string {
  const query = new URLSearchParams({ task: taskId, source })
  return `nx-image://localhost/?${query}`
}
