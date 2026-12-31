const TOAST = "[data-slot='toast']:not([data-limited], [data-ending-style])"
const GAP = 12
const MARGIN = 16

export function stackHeight(): number {
  const toasts = [...document.querySelectorAll<HTMLElement>(TOAST)]
  const [front] = toasts
  if (!front) return 0
  const gaps = GAP * (toasts.length - 1)
  const isExpanded = front.hasAttribute("data-expanded")
  const shown = isExpanded ? toasts : [front]
  const heights = shown.map((toast) => toast.offsetHeight)
  return MARGIN + gaps + heights.reduce((total, height) => total + height, 0)
}
