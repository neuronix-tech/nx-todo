import { Kbd } from "@/components/ui/kbd"

const KEYS = [
  { keys: "/", label: "Insert" },
  { keys: "@", label: "Tag a task" },
  { keys: "⌘↵", label: "Open task" },
  { keys: "⌘⇧↵", label: "Check" },
]

export function FocusFooter() {
  return (
    <ul className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground">
      {KEYS.map(({ keys, label }) => (
        <li key={keys} className="flex items-center gap-1.5">
          <Kbd>{keys}</Kbd>
          {label}
        </li>
      ))}
    </ul>
  )
}
