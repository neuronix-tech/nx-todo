import { card, expect } from "../support/app"
import { openBoard, readTasks, rows, selected, test } from "../support/rows"

import type { Page } from "@playwright/test"

async function idsIn(page: Page, statusId: string) {
  const tasks = await readTasks(page)
  return tasks.filter((task) => task.statusId === statusId).map(({ id }) => id)
}

async function selectThree(page: Page) {
  await card(page, "Task 1").hover()
  for (const key of ["x", "Shift+ArrowDown", "Shift+ArrowDown"]) {
    await page.keyboard.press(key)
  }
}

for (const layout of ["Board", "List", "Table"]) {
  test(`keeps up with fast keys in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(8), layout)
    const before = await readTasks(page)
    await card(page, "Task 1").hover()
    await page.keyboard.press("x")
    for (let press = 0; press < 5; press += 1) {
      await page.keyboard.press("Shift+ArrowDown")
    }
    await page.keyboard.press("s")
    await page.keyboard.type("done")
    await page.keyboard.press("Enter")
    await expect.poll(() => idsIn(page, "done")).toHaveLength(6)
    await page.keyboard.press("Meta+z")
    await expect.poll(() => readTasks(page)).toEqual(before)
  })
}

test("acts on the selection even when another task is highlighted", async ({
  page,
}) => {
  await openBoard(page, rows(6), "List")
  await selectThree(page)
  await card(page, "Task 5").hover()
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("ta18")
  await page.keyboard.press("Enter")
  await expect
    .poll(() => idsIn(page, "backlog"))
    .toEqual(["task-1", "task-2", "task-3"])
})

test("makes the selection inactive and suggests To do for it", async ({
  page,
}) => {
  await openBoard(page, rows(6), "List")
  await page.keyboard.press("4")
  await selectThree(page)
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("ta31")
  await page.keyboard.press("Enter")
  await expect
    .poll(() => idsIn(page, "inactive"))
    .toEqual(["task-1", "task-2", "task-3"])
  await page.getByRole("button", { name: "Move to To do" }).click()
  await expect.poll(() => idsIn(page, "inactive")).toEqual([])
})

test("right-clicking outside the selection acts on that task only", async ({
  page,
}) => {
  await openBoard(page, rows(6), "List")
  await selectThree(page)
  await card(page, "Task 5").click({ button: "right" })
  await page.getByRole("menuitem", { name: "Status" }).click()
  await page.getByRole("option", { name: "Waiting" }).click()
  await expect.poll(() => idsIn(page, "waiting")).toEqual(["task-5"])
  expect(await selected(page)).toEqual(["Task 1", "Task 2", "Task 3"])
  await card(page, "Task 2").click({ button: "right" })
  await expect(page.getByRole("menu")).toContainText("3 tasks")
})

test("a tag on some tasks is added to all, then removed", async ({ page }) => {
  const [first, ...others] = rows(3)
  if (!first) throw new Error("There are no tasks.")
  await openBoard(page, [{ ...first, tagIds: ["sales"] }, ...others], "List")
  await selectThree(page)
  await page.keyboard.press("t")
  await page.getByRole("option", { name: /sales/ }).click()
  await expect
    .poll(async () => (await readTasks(page)).map(({ tagIds }) => tagIds))
    .toEqual([["sales"], ["sales"], ["sales"]])
  await page.getByRole("option", { name: /sales/ }).click()
  await expect
    .poll(async () => (await readTasks(page)).flatMap(({ tagIds }) => tagIds))
    .toEqual([])
})

test("moves the selected tasks together with the keyboard", async ({
  page,
}) => {
  await openBoard(page, rows(6), "List")
  await selectThree(page)
  await page.keyboard.press("Alt+ArrowDown")
  await expect
    .poll(() => idsIn(page, "todo"))
    .toEqual(["task-4", "task-1", "task-2", "task-3", "task-5", "task-6"])
  await page.keyboard.press("Alt+Shift+ArrowDown")
  await expect
    .poll(() => idsIn(page, "todo"))
    .toEqual(["task-4", "task-5", "task-6", "task-1", "task-2", "task-3"])
})

test("says which actions need one task", async ({ page }) => {
  await openBoard(page, rows(4), "List")
  await selectThree(page)
  await page.keyboard.press("m")
  await expect(
    page.getByText("You can merge only one task at a time.")
  ).toBeVisible()
})

test("deletes many tasks with one question and one undo", async ({ page }) => {
  await openBoard(page, rows(4), "List")
  await selectThree(page)
  await page.keyboard.press("Backspace")
  await expect(page.getByRole("alertdialog")).toHaveCount(1)
  await page.keyboard.press("Meta+Enter")
  await expect.poll(() => readTasks(page)).toHaveLength(1)
  await page.getByRole("button", { name: "Undo" }).first().click()
  await expect.poll(() => readTasks(page)).toHaveLength(4)
})

for (const layout of ["Board", "List", "Table"]) {
  test(`drags many tasks together in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    const tasks = [
      ...rows(5),
      ...rows(1, { statusId: "waiting", id: "other", title: "Other" }),
    ]
    await openBoard(page, tasks, layout)
    await selectThree(page)
    const source = await card(page, "Task 2").boundingBox()
    const target = await card(page, "Other").boundingBox()
    if (!source || !target) throw new Error("The tasks are not visible.")

    async function drag() {
      if (!source || !target) return
      await page.mouse.move(source.x + 60, source.y + 12)
      await page.mouse.down()
      await page.mouse.move(source.x + 80, source.y + 30, { steps: 4 })
      await page.mouse.move(target.x + 60, target.y + target.height - 4, {
        steps: 8,
      })
      await expect(page.locator("[data-drag-stack]")).toContainText("3")
    }

    await drag()
    await page.keyboard.press("Escape")
    await page.mouse.up()
    expect(await idsIn(page, "waiting")).toEqual(["other"])
    expect(await selected(page)).toHaveLength(3)
    await drag()
    await page.mouse.up()
    await expect
      .poll(() => idsIn(page, "waiting"))
      .toEqual(["other", "task-1", "task-2", "task-3"])
    await expect(page.locator("[data-status-id=waiting]")).toContainText(
      "Task 3"
    )
  })
}

test("an app action runs on the item of every selected task", async ({
  page,
}) => {
  await openBoard(page, rows(3), "List")
  for (const [index, key] of ["ENG-1", "ENG-9"].entries()) {
    await page.evaluate(
      ([taskId, externalId]) =>
        window.__TAURI_INTERNALS__.invoke("attach_item", {
          taskId,
          provider: "linear",
          externalId,
        }),
      [`task-${index + 1}`, key] as const
    )
  }
  await expect(card(page, "Task 2")).toContainText("ENG-9")
  await selectThree(page)
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("li04")
  await expect(page.getByRole("option").first()).toContainText("2 items")
  await page.keyboard.press("Enter")
  await page.keyboard.type("In Review")
  await page.keyboard.press("Enter")
  await expect
    .poll(async () =>
      (await readTasks(page)).flatMap(({ resources }) =>
        resources.map(({ externalStatus }) => externalStatus)
      )
    )
    .toEqual(["In Review", "In Review"])
})

for (const width of [900, 1280, 1440]) {
  test(`shows messages above the selection bar at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 600 })
    await openBoard(page, rows(6), "List")
    await selectThree(page)
    await page.keyboard.press("p")
    await page.keyboard.type("high")
    await page.keyboard.press("Enter")
    await page.keyboard.press("Meta+z")
    const message = page.locator("[data-slot='toast']").first()
    const bar = page.getByRole("toolbar", { name: "Selected tasks" })
    await expect(message).toBeVisible()
    await expect(bar).toBeVisible()
    await expect
      .poll(async () => {
        const above = await message.boundingBox()
        const below = await bar.boundingBox()
        return above && below && below.y - (above.y + above.height)
      })
      .toBeGreaterThanOrEqual(8)
    await bar.getByRole("button", { name: "Actions" }).click()
    await expect(page.getByRole("menuitem", { name: "Alarm" })).toBeVisible()
    await expect
      .poll(() =>
        page.getByRole("menuitem").evaluateAll((items) =>
          items.every((item) => {
            const { right, top, height } = item.getBoundingClientRect()
            const front = document.elementFromPoint(right - 4, top + height / 2)
            return item.contains(front)
          })
        )
      )
      .toBe(true)
    await page.keyboard.press("Escape")
    await bar.getByRole("button", { name: "Clear the selection" }).click()
    await expect(bar).toHaveCount(0)
  })
}

for (const layout of ["Board", "List", "Table"]) {
  test(`an open task covers everything in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(6), layout)
    await selectThree(page)
    await page.keyboard.press("Enter")
    const taskPage = page.locator("[data-slot='task-page']")
    await expect(taskPage).toBeVisible()
    await expect(
      page.locator("[inert] [data-slot='selection-bar']")
    ).toHaveCount(1)
    const uncovered = await taskPage.evaluate((element) => {
      document.querySelector("main [inert]")?.removeAttribute("inert")
      const { left, top, width, height } = element.getBoundingClientRect()
      const steps = Array.from({ length: 40 }, (_, step) => (step + 0.5) / 40)
      return steps.flatMap((x) =>
        steps.filter(
          (y) =>
            !element.contains(
              document.elementFromPoint(left + x * width, top + y * height)
            )
        )
      ).length
    })
    expect(uncovered).toBe(0)
  })
}
