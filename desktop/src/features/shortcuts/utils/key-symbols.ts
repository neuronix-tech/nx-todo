const SYMBOLS: Record<string, string> = {
  Mod: "⌘",
  CmdOrCtrl: "⌘",
  Ctrl: "⌃",
  Alt: "⌥",
  Shift: "⇧",
  Enter: "↵",
  Backspace: "⌫",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
}

export function keySymbols(keys: string): string[] {
  return keys.split("+").map((key) => SYMBOLS[key] ?? key)
}
