const SYMBOLS: Record<string, string> = {
  CmdOrCtrl: "⌘",
  Ctrl: "⌃",
  Alt: "⌥",
  Shift: "⇧",
}

export function shortcutSymbols(shortcut: string): string[] {
  return shortcut.split("+").map((key) => SYMBOLS[key] ?? key)
}
