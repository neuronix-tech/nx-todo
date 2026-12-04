import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import type { ProjectSource } from "@/types/bindings/projects"

export function describeSource({ provider, kind }: ProjectSource): string {
  const { label } = INTEGRATION_DETAILS[provider]
  return kind === "repository" ? label : `${label} ${kind}`
}
