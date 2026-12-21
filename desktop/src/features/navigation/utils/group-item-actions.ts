import type { ItemAction, Provider } from "@/types/bindings/integrations"
import type { Resource } from "@/types/bindings/resources"
import type { Task } from "@/types/bindings/tasks"

interface ProviderAction {
  provider: Provider
  action: ItemAction
}

interface SharedAction extends ProviderAction {
  resources: Resource[]
}

export function groupItemActions(
  tasks: Task[],
  actions: ProviderAction[]
): SharedAction[] {
  const items = tasks
    .flatMap(({ resources }) => resources)
    .filter(({ externalId, endedAt }) => externalId && endedAt === null)

  return actions
    .filter(({ action }) => action.input !== "time")
    .map(({ provider, action }) => ({
      provider,
      action,
      resources: items.filter((item) => item.provider === provider),
    }))
    .filter(({ resources }) => resources.length > 0)
}
