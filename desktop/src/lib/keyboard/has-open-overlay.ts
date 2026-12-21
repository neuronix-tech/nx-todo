const ROLES = ["dialog", "alertdialog", "menu", "listbox"]
const OVERLAYS = [
  ...ROLES.map((role) => `[role=${role}]:not([data-slot=toast])`),
  "[data-drag-stack]",
].join(", ")

export function hasOpenOverlay(): boolean {
  return [...document.querySelectorAll(OVERLAYS)].some(
    (overlay) => !overlay.closest("[data-closed]")
  )
}
