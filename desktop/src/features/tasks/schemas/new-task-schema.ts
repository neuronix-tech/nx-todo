import { z } from "zod"

import type { NewTask } from "@/types/bindings/tasks"

export const newTaskSchema = z.object({
  title: z.string().trim().min(1, "Write a title for the task."),
  description: z.string(),
  statusId: z.string(),
  priority: z.enum(["urgent", "high", "medium", "low", "none"]),
  projectId: z.string().nullable(),
  dueDate: z.string().nullable(),
  tagIds: z.array(z.string()),
  links: z.array(z.string()),
}) satisfies z.ZodType<NewTask>
