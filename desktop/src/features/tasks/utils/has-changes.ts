import type { TaskDraft } from "@/features/tasks/types/task-draft"

export function hasChanges(draft: TaskDraft, start: TaskDraft): boolean {
  return JSON.stringify(readParts(draft)) !== JSON.stringify(readParts(start))
}

function readParts({ values, apps, alarm }: TaskDraft) {
  return [
    values.title,
    values.description,
    values.statusId,
    values.priority,
    values.projectId,
    values.dueDate,
    values.tagIds,
    values.links,
    apps,
    alarm,
  ]
}
