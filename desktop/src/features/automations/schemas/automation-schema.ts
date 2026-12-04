import { z } from "zod"

const priority = z.enum(["urgent", "high", "medium", "low", "none"])
const requiredValue = z.string().trim().min(1, "Choose a value for each step.")

const conditionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("statusIs"), value: requiredValue }),
  z.object({ kind: z.literal("priorityIs"), value: priority }),
  z.object({ kind: z.literal("projectIs"), value: requiredValue }),
  z.object({ kind: z.literal("hasTag"), value: requiredValue }),
  z.object({
    kind: z.literal("sourceIs"),
    value: z.enum(["manual", "orca", "linear", "github"]),
  }),
])

const actionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("setStatus"), value: requiredValue }),
  z.object({ kind: z.literal("setPriority"), value: priority }),
  z.object({ kind: z.literal("setProject"), value: requiredValue }),
  z.object({ kind: z.literal("addTag"), value: requiredValue }),
  z.object({ kind: z.literal("createWorktree"), value: requiredValue }),
  z.object({ kind: z.literal("createIssue"), value: requiredValue }),
  z.object({
    kind: z.literal("changeItem"),
    value: z.object({
      provider: z.enum(["orca", "linear", "github", "link"]),
      key: z.string(),
      value: z.string(),
    }),
  }),
  z.object({ kind: z.literal("runScript"), value: requiredValue }),
  z.object({ kind: z.literal("openLinks") }),
  z.object({ kind: z.literal("notify") }),
])

export const automationSchema = z.object({
  name: z.string().trim().min(1, "Write a name for the automation."),
  isEnabled: z.boolean(),
  definition: z.object({
    trigger: z.enum([
      "taskCreated",
      "taskStatusChanged",
      "taskPriorityChanged",
      "orcaWorktreeCreated",
      "orcaAgentFinished",
      "linearIssueAssigned",
      "linearStatusChanged",
      "githubReviewRequested",
      "githubPullRequestMerged",
    ]),
    triggerValue: z.string().nullable(),
    conditions: z.array(conditionSchema),
    actions: z.array(actionSchema).min(1, "Add at least one action."),
  }),
})
