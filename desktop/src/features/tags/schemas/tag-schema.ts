import { z } from "zod"

export const tagSchema = z.object({
  name: z.string().trim().min(1, "Write a name for the tag."),
  color: z.string(),
})

export type TagInput = z.infer<typeof tagSchema>
