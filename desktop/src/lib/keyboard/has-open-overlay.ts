const OVERLAY_ROLES = ["dialog", "alertdialog", "menu", "listbox"]

const OPEN_OVERLAY = OVERLAY_ROLES.map(
  (role) =>
    `[role=${role}]:not([data-closed]):not([data-slot=toast]):not([data-slot=sheet-content])`
).join(", ")

export function hasOpenOverlay(): boolean {
  return document.querySelector(OPEN_OVERLAY) !== null
}
