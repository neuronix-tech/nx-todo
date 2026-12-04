import { getNewItems } from "@/features/integrations/services/get-new-items"
import { importItems } from "@/features/integrations/services/import-items"
import type { Provider } from "@/types/bindings/integrations"

export async function addNewItems(provider: Provider): Promise<number> {
  const { items } = await getNewItems(provider)
  await importItems(
    provider,
    items.map((item) => item.externalId)
  )
  return items.length
}
