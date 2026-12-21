import { expect, test, type Page } from "@playwright/test"

import { card } from "./app"
import { installBackend, seedTask } from "./board"

import type { Task } from "@/types/bindings/tasks"

declare global {
  interface Window {
    board: { tasks: Task[] }
    __TAURI_INTERNALS__: {
      invoke: (command: string, args: object) => Promise<unknown>
    }
  }
}

export function rows(count: number, values: Partial<Task> = {}): Task[] {
  return Array.from({ length: count }, (_, index) =>
    seedTask({
      id: `task-${index + 1}`,
      number: index + 1,
      title: `Task ${index + 1}`,
      position: index,
      ...values,
    })
  )
}

export async function openBoard(page: Page, tasks: Task[], layout: string) {
  await page.addInitScript(installBackend, tasks)
  await page.goto("/")
  await page.getByRole("button", { name: layout, exact: true }).click()
  await expect(card(page, "Task 1").first()).toBeVisible()
}

export function selected(page: Page): Promise<string[]> {
  return page
    .locator("[data-task-id][data-selected]")
    .evaluateAll((tasks) =>
      tasks.map((task) => task.getAttribute("aria-label") ?? "")
    )
}

export function readTasks(page: Page): Promise<Task[]> {
  return page.evaluate(() => structuredClone(window.board.tasks))
}

export { test }
