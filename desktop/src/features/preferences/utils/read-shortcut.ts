const MODIFIER_KEYS = ["Meta", "Control", "Alt", "Shift"]

function keyFromCode(code: string): string {
  return code.replace(/^(Key|Digit)/, "")
}

export function readShortcut(event: KeyboardEvent): string | null {
  const modifiers = [
    event.metaKey && "CmdOrCtrl",
    event.ctrlKey && "Ctrl",
    event.altKey && "Alt",
    event.shiftKey && "Shift",
  ].filter((modifier) => modifier !== false)
  if (MODIFIER_KEYS.includes(event.key) || modifiers.length === 0) return null
  return [...modifiers, keyFromCode(event.code)].join("+")
}
