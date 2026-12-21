const MOVES = ["pointermove", "mousemove"] as const

export function ignoreStillPointer() {
  for (const type of MOVES) {
    let place = ""
    window.addEventListener(
      type,
      (event) => {
        const { screenX, screenY, clientX, clientY } = event
        const next = [screenX, screenY, clientX, clientY].join(" ")
        if (next === place) event.stopPropagation()
        place = next
      },
      { capture: true }
    )
  }
}
