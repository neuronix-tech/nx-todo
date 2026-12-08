import { INTEGRATION_KINDS } from "@/features/integrations/constants/integration-kinds"
import type { IntegrationKind } from "@/types/bindings/integrations"

export function kindsLabel(kinds: IntegrationKind[]): string {
  return kinds.map((kind) => INTEGRATION_KINDS[kind].label).join("/")
}
