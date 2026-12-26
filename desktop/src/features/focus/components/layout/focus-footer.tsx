import { Kbd } from "@/components/ui/kbd"

const KEYS = [
  { keys: "/", label: "Insert" },
  { keys: "@", label: "Tag a task" },
  { keys: "⌘⇧↵", label: "Check" },
]

const OPEN_TASK = { keys: "⌘↵", label: "Open task" }

export function FocusFooter({ canOpenTask }: { canOpenTask: boolean }) {
  const shown = canOpenTask ? [...KEYS, OPEN_TASK] : KEYS

  return (
    <ul className="flex items-center gap-5 border-t px-4 py-2 text-xs text-muted-foreground">
      {shown.map(({ keys, label }) => (
        <li key={keys} className="flex items-center gap-1.5 last:nth-4:ml-auto">
          <Kbd>{keys}</Kbd>
          {label}
        </li>
      ))}
    </ul>
  )
}
