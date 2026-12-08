import { EVENT_TIME_PLACEHOLDER } from "@/features/integrations/hooks/use-schedule"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"

export function scopePlaceholder(scope: PaletteScope | null): string {
  if (!scope) return "Search for tasks, pages and commands..."
  if (scope.kind === "pickTask") {
    return `${scope.transaction.title}: choose a task...`
  }
  if (scope.kind === "task") return "What do you want to do with it?"
  if (scope.kind === "ask") return scope.question.placeholder
  if (scope.action.input === "time") return EVENT_TIME_PLACEHOLDER
  return scope.action.input === "text"
    ? "Type your text and press Enter..."
    : `Set ${scope.action.label.toLowerCase()}...`
}
