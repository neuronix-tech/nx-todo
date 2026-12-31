import type { Page } from "@playwright/test"

export function tell(app: Page, event: string, payload: unknown) {
  return app.evaluate(
    `window.board.tell(${JSON.stringify(event)}, ${JSON.stringify(payload)})`
  )
}
