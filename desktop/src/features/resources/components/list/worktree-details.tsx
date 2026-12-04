import type { Resource } from "@/types/bindings/resources"

export function WorktreeDetails({ resource }: { resource: Resource }) {
  const { branch, comment, agentTitle, agentMessage } = resource.metadata
  const details = [
    { label: "Comment", value: comment },
    { label: "Branch", value: branch },
    { label: "Agent", value: agentTitle },
    { label: "Last message", value: agentMessage },
  ].filter((detail) => detail.value)

  if (details.length === 0) return null

  return (
    <dl className="flex flex-col gap-1 px-2.5 py-1.5 text-xs/relaxed select-text">
      {details.map((detail) => (
        <div key={detail.label} className="flex gap-3">
          <dt className="w-20 shrink-0 text-muted-foreground">
            {detail.label}
          </dt>
          <dd className="min-w-0 wrap-anywhere whitespace-pre-line">
            {detail.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
