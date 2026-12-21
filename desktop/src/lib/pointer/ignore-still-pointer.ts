const MOVES = ["pointermove", "mousemove"] as const

export function ignoreStillPointer() {
  for (const type of MOVES) {
    let place = ""
    window.addEventListener(
      type,
      (event) => {
        const next = `${event.screenX} ${event.screenY}`
        if (next === place) event.stopPropagation()
        place = next
      },
      { capture: true }
    )
  }
}
