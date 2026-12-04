import type { Resource } from "@/types/bindings/resources"

export function buildResource(provider: string): Resource {
  return {
    id: provider,
    taskId: "task",
    provider,
    externalId: null,
    title: provider,
    uri: "https://acme.com",
    externalStatus: null,
    metadata: {
      containers: [],
      repository: null,
      branch: null,
      linkedIssue: null,
      path: null,
      agentState: null,
      agentTitle: null,
      agentMessage: null,
      comment: null,
      statusLabel: null,
      statusKind: null,
      scope: null,
      priority: null,
      dueDate: null,
      labels: [],
    },
  }
}
