const MODIFIER_KEYS = ["Meta", "Control", "Alt", "Shift"]

interface KeyPress {
  key: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
}

export function eventKeys(event: KeyPress): string | null {
  if (MODIFIER_KEYS.includes(event.key)) return null
  const isSymbol = event.key.length === 1 && !/[a-z0-9 ]/i.test(event.key)
  const key = event.key.length === 1 ? event.key.toUpperCase() : event.key
  return [
    event.metaKey && "Mod",
    event.ctrlKey && "Ctrl",
    event.altKey && "Alt",
    event.shiftKey && !isSymbol && "Shift",
    key === " " ? "Space" : key,
  ]
    .filter((part) => part !== false)
    .join("+")
}
