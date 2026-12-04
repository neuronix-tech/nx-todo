const OVERLAYS = ["dialog", "alertdialog", "menu", "listbox"]
  .map((role) => `[role=${role}]:not([data-slot=toast])`)
  .join(", ")

export function hasOpenOverlay(): boolean {
  return [...document.querySelectorAll(OVERLAYS)].some(
    (overlay) => !overlay.closest("[data-closed]")
  )
}
