const MODIFIER_KEYS = ["Meta", "Control", "Alt", "Shift"]

interface KeyPress {
  key: string
  code: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
}

function readKey({ key, code, altKey }: KeyPress): string {
  const physical = /^(?:Key|Digit)(.)$/.exec(code)?.[1]
  return altKey && physical ? physical : key
}

export function eventKeys(event: KeyPress): string | null {
  if (MODIFIER_KEYS.includes(event.key)) return null
  const pressed = readKey(event)
  const isSymbol = pressed.length === 1 && !/[a-z0-9 ]/i.test(pressed)
  const key = pressed.length === 1 ? pressed.toUpperCase() : pressed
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
