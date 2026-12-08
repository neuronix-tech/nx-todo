import type { IntegrationKind } from "@/types/bindings/integrations"

interface KindDetail {
  label: string
  description: string
}

export const INTEGRATION_KINDS: Record<IntegrationKind, KindDetail> = {
  items: {
    label: "Items",
    description:
      "Things to open and work in, like issues, worktrees or chats. They show under Apps in a task.",
  },
  property: {
    label: "Property",
    description:
      "A value of the task, like when it's scheduled. It shows in the task's properties.",
  },
}
