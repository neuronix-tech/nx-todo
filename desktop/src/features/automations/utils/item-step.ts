import { isProvider } from "@/features/integrations/constants/integration-details"
import type { ItemChange } from "@/types/bindings/automations"
import type { Provider } from "@/types/bindings/integrations"

const PREFIX = "item"

export function itemStepKind(provider: Provider, key: string): string {
  return `${PREFIX}:${provider}:${key}`
}

export function readItemStep(kind: string, value: string): ItemChange | null {
  const [prefix, provider, key] = kind.split(":")
  if (prefix !== PREFIX || !isProvider(provider) || !key) return null
  return { provider, key, value }
}
