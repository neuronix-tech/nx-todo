import { Kbd } from "@/components/ui/kbd"

const ROOT_KEYS = [
  { keys: "↵", label: "Run" },
  { keys: "⇥", label: "Show task actions" },
  { keys: ">", label: "Show only transactions" },
]

const SCOPE_KEYS = [
  { keys: "↵", label: "Choose" },
  { keys: "⌫", label: "Back" },
]

export function PaletteFooter({ isScoped }: { isScoped: boolean }) {
  return (
    <footer className="flex items-center gap-4 border-t px-3 py-2 text-[0.6875rem] text-muted-foreground">
      {(isScoped ? SCOPE_KEYS : ROOT_KEYS).map(({ keys, label }) => (
        <span key={label} className="flex items-center gap-1">
          <Kbd>{keys}</Kbd>
          {label}
        </span>
      ))}
    </footer>
  )
}
