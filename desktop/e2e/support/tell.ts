import type { Page } from "@playwright/test"

export function tell(app: Page, event: string, payload: unknown) {
  return app.evaluate(
    ([name, value]) => {
      const { board } = window as unknown as {
        board: { tell: (event: unknown, payload: unknown) => void }
      }
      board.tell(name, value)
    },
    [event, payload]
  )
}
