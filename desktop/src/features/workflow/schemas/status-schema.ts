import { z } from "zod"

export const statusSchema = z.object({
  name: z.string().trim().min(1, "Write a name for the status."),
  color: z.string(),
  category: z.enum([
    "inactive",
    "backlog",
    "open",
    "active",
    "done",
    "canceled",
  ]),
})
