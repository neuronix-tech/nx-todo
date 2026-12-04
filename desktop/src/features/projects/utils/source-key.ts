import type { ProjectSource } from "@/types/bindings/projects"

export function sourceKey({
  provider,
  externalId,
}: Pick<ProjectSource, "provider" | "externalId">): string {
  return `${provider}:${externalId}`
}
