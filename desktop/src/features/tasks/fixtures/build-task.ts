import type { Task } from "@/types/bindings/tasks"

export function buildTask(values: Partial<Task>): Task {
  return {
    id: "task",
    number: 1,
    title: "Task",
    statusId: "todo",
    priority: "none",
    projectId: null,
    dueDate: null,
    position: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    completedAt: null,
    finishedWork: null,
    tagIds: [],
    blockerIds: [],
    subtasks: [],
    resources: [],
    ...values,
  }
}
