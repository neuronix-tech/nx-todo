export function readTaskId(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null
  return target.closest<HTMLElement>("[data-task-id]")?.dataset.taskId ?? null
}
