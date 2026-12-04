import type { PaletteScope } from "@/features/navigation/types/palette-scope"

export function scopePlaceholder(scope: PaletteScope | null): string {
  if (!scope)
    return "Search, or type a code like TA05 or filters like urgent today..."
  if (scope.kind === "pickTask") {
    return `${scope.transaction.title}: choose a task...`
  }
  if (scope.kind === "task") return "What do you want to do with it?"
  if (scope.kind === "ask") return scope.question.placeholder
  return scope.action.input === "text"
    ? "Write it and press Enter..."
    : `Set ${scope.action.label.toLowerCase()}...`
}
