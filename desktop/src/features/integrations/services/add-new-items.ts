import { getNewItems } from "@/features/integrations/services/get-new-items"
import { importItems } from "@/features/integrations/services/import-items"
import type { Provider } from "@/types/bindings/integrations"

export async function addNewItems(
  provider: Provider,
  groups: string[]
): Promise<number> {
  const { items } = await getNewItems(provider)
  const chosen = items.filter(({ group }) => groups.includes(group))
  await importItems(
    provider,
    chosen.map(({ externalId }) => externalId)
  )
  return chosen.length
}
