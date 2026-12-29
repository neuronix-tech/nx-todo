import type { Page } from "@playwright/test"

import { card, expect } from "../support/app"
import { openBoard, readTasks, rows, selected, test } from "../support/rows"

function marked(page: Page) {
  return page.evaluate(() =>
    document.getAnimations().flatMap((animation) => {
      const { effect, id } = animation
      if (id !== "place-mark" || !(effect instanceof KeyframeEffect)) return []
      const task = effect.target?.closest("[data-task-id]")
      return [task?.getAttribute("aria-label") ?? ""]
    })
  )
}

function markOpacity(page: Page, time: number) {
  return page.evaluate((value) => {
    const mark = document.getAnimations().find(({ id }) => id === "place-mark")
    if (!mark || !(mark.effect instanceof KeyframeEffect)) return null
    mark.pause()
    mark.currentTime = value
    const { target } = mark.effect
    return target && Number(getComputedStyle(target).opacity)
  }, time)
}

async function goBackReadingOpacity(page: Page, title: string) {
  const opacity = await page.evaluateHandle((name) => {
    const seen: { atOnce: number | null } = { atOnce: null }
    const observer = new MutationObserver(() => {
      if (document.querySelector("[data-slot=task-page]")) return
      observer.disconnect()
      const layer = document.querySelector(
        `[data-task-id][aria-label="${name}"] [data-slot=place-mark]`
      )
      seen.atOnce = layer && Number(getComputedStyle(layer).opacity)
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return seen
  }, title)
  await page.keyboard.press("Escape")
  await expect(page.locator("[data-slot=task-page]")).toHaveCount(0)
  return opacity.evaluate(({ atOnce }) => atOnce)
}

function readMark(page: Page) {
  return page.evaluate(() => {
    const mark = document.getAnimations().find(({ id }) => id === "place-mark")
    if (!mark || !(mark.effect instanceof KeyframeEffect)) return null
    const { target } = mark.effect
    if (!target) return null
    const { backgroundColor, boxShadow } = getComputedStyle(target)
    return { backgroundColor, boxShadow, startTime: mark.startTime }
  })
}

function playedMs(page: Page) {
  return page.evaluate(() =>
    Number(
      document.getAnimations().find(({ id }) => id === "place-mark")
        ?.currentTime
    )
  )
}

async function openTask(page: Page, title: string) {
  await card(page, title).getByText(title, { exact: true }).click()
  await expect(page.locator("[data-slot=task-page]")).toBeVisible()
}

function scrollTops(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("*")]
      .map(({ scrollTop }) => scrollTop)
      .filter((top) => top > 0)
  )
}

async function createTask(page: Page, title: string) {
  await page.keyboard.press("c")
  await page.keyboard.type(title)
  await page.keyboard.press("Meta+Enter")
  await expect(page.getByRole("dialog", { name: "New task" })).toHaveCount(0)
}

function delayCreatedTask(page: Page) {
  return page.evaluate(() => {
    const backend = window.__TAURI_INTERNALS__
    const { invoke } = backend
    backend.invoke = async (command, args) => {
      const result = await invoke(command, args)
      if (command === "create_task") {
        await new Promise((resolve) => setTimeout(resolve, 400))
      }
      return result
    }
  })
}

async function recordMarks(page: Page, readMs = 200) {
  const marks = await page.evaluateHandle((delay) => {
    const seen: string[] = []
    const backend = window.__TAURI_INTERNALS__
    const { invoke } = backend
    backend.invoke = async (command, args) => {
      const result = await invoke(command, args)
      if (command === "list_tasks") {
        await new Promise((resolve) => setTimeout(resolve, delay))
      }
      return result
    }
    const { animate } = Element.prototype
    Element.prototype.animate = function (frames, options) {
      if (this.matches("[data-slot=place-mark]")) {
        const group = this.closest("[data-status-id]")
        const task = this.closest("[data-task-id]")
        const title = task?.getAttribute("aria-label")
        seen.push(`${title}, ${group?.getAttribute("data-status-id")}`)
      }
      return animate.call(this, frames, options)
    }
    return seen
  }, readMs)
  return () => marks.evaluate((seen) => seen.splice(0))
}

async function setPriority(page: Page, title: string) {
  await card(page, title).hover()
  await page.keyboard.press("p")
  await page.keyboard.type("High")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option")).toHaveCount(0)
}

async function setStatus(page: Page, title: string, status: string) {
  await card(page, title).hover()
  await page.keyboard.press("s")
  await page.keyboard.type(status)
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option")).toHaveCount(0)
}

for (const layout of ["Board", "List", "Table"]) {
  test(`marks the last open task when going back to the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(8), layout)
    await openTask(page, "Task 3")
    expect(await marked(page)).toEqual([])
    await page.keyboard.press("Escape")
    await expect.poll(() => marked(page)).toEqual(["Task 3"])
    expect(await markOpacity(page, 400)).toBe(1)
    expect(await markOpacity(page, 2199)).toBeLessThan(0.01)
    expect(await selected(page)).toEqual([])
  })
}

for (const layout of ["Board", "List", "Table"]) {
  test(`the task is in full blue as soon as the ${layout.toLowerCase()} shows and only fades out`, async ({
    page,
  }) => {
    await openBoard(page, rows(8), layout)
    await openTask(page, "Task 3")
    expect(await goBackReadingOpacity(page, "Task 3")).toBe(1)
    let previous = 1
    for (const time of [0, 50, 110, 220, 660, 1000, 1500, 2199]) {
      const opacity = (await markOpacity(page, time)) ?? NaN
      expect(opacity).toBeLessThanOrEqual(previous)
      if (time <= 660) expect(opacity).toBe(1)
      previous = opacity
    }
    expect(previous).toBeLessThan(0.01)
  })
}

test("marks the task after going back in the history or with the breadcrumb", async ({
  page,
}) => {
  await openBoard(page, rows(8), "Table")
  await openTask(page, "Task 2")
  await page.keyboard.press("Meta+ArrowLeft")
  await expect.poll(() => marked(page)).toEqual(["Task 2"])
  await openTask(page, "Task 4")
  await page
    .locator("[data-slot=task-page]")
    .getByRole("link", { name: "Tasks" })
    .click()
  await expect.poll(() => marked(page)).toEqual(["Task 4"])
})

test("opening another task ends the mark of a title saved on the way", async ({
  page,
}) => {
  await openBoard(page, rows(8), "Table")
  await openTask(page, "Task 3")
  const title = page
    .locator("[data-slot=task-page]")
    .getByRole("textbox", { name: "Title", exact: true })
  await title.fill("Call the bank")
  await page.evaluate(() => {
    const { idx } = window.history.state
    window.history.pushState({ idx: idx + 1 }, "", "/task/task-5")
    window.dispatchEvent(new PopStateEvent("popstate"))
  })
  await expect(title).toHaveValue("Task 5")
  await expect
    .poll(async () => (await readTasks(page)).map((task) => task.title))
    .toContain("Call the bank")
  expect(await marked(page)).toEqual([])
  await page
    .locator("[data-slot=task-page]")
    .getByRole("link", { name: "Tasks" })
    .click()
  await expect.poll(() => marked(page)).toEqual(["Task 5"])
})

test("marks only the last task when moving fast", async ({ page }) => {
  await openBoard(page, rows(120, { statusId: "todo" }), "Table")
  await openTask(page, "Task 1")
  await page.keyboard.press("Escape")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.locator("[data-slot=task-page]")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect.poll(() => marked(page)).toEqual(["Task 2"])
  await page.keyboard.press("Enter")
  for (let step = 0; step < 50; step += 1) {
    await page.keyboard.press("Meta+ArrowDown")
  }
  await expect(page.locator("[data-slot=task-page]")).toBeVisible()
  const openId = new URL(page.url()).pathname.replace("/task/task-", "")
  expect(Number(openId)).toBeGreaterThan(30)
  await page.keyboard.press("Escape")
  await expect.poll(() => marked(page)).toEqual([`Task ${openId}`])
})

test("keeps its own time after scrolling away and back", async ({ page }) => {
  await openBoard(page, rows(120, { statusId: "todo" }), "Table")
  await openTask(page, "Task 1")
  await page.keyboard.press("Escape")
  await expect.poll(() => marked(page)).toEqual(["Task 1"])
  await page.waitForTimeout(700)
  const scroller = page.getByRole("table")
  await scroller.evaluate((element) => element.scrollTo({ top: 3000 }))
  await expect(page.locator("[data-task-id=task-1]")).toHaveCount(0)
  await scroller.evaluate((element) => element.scrollTo({ top: 0 }))
  await expect.poll(() => marked(page)).toEqual(["Task 1"])
  expect(await playedMs(page)).toBeGreaterThan(700)
  await expect.poll(() => marked(page)).toEqual([])
  await scroller.evaluate((element) => element.scrollTo({ top: 3000 }))
  await expect(page.locator("[data-task-id=task-1]")).toHaveCount(0)
  await scroller.evaluate((element) => element.scrollTo({ top: 0 }))
  await expect(page.locator("[data-task-id=task-1]")).toBeVisible()
  expect(await marked(page)).toEqual([])
})

for (const layout of ["Board", "List", "Table"]) {
  test(`the mouse and the arrows do not touch the mark in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(8, { statusId: "todo" }), layout)
    await openTask(page, "Task 3")
    await page.keyboard.press("Escape")
    await expect.poll(() => marked(page)).toEqual(["Task 3"])
    await page.waitForTimeout(100)
    const before = await readMark(page)
    expect(before?.startTime).not.toBeNull()
    await card(page, "Task 5").hover()
    await expect(card(page, "Task 5")).toHaveAttribute("data-highlighted")
    expect(await readMark(page)).toEqual(before)
    await card(page, "Task 3").hover()
    expect(await readMark(page)).toEqual(before)
    await page.keyboard.press("ArrowDown")
    await expect(card(page, "Task 4")).toHaveAttribute("data-highlighted")
    expect(await readMark(page)).toEqual(before)
    expect(await marked(page)).toEqual(["Task 3"])
  })
}

test("a selected task stays selected after the mark", async ({ page }) => {
  await openBoard(page, rows(8), "Table")
  await card(page, "Task 3").hover()
  await page.keyboard.press("x")
  await openTask(page, "Task 3")
  await page.keyboard.press("Escape")
  await expect.poll(() => marked(page)).toEqual(["Task 3"])
  await expect.poll(() => marked(page)).toEqual([])
  expect(await selected(page)).toEqual(["Task 3"])
})

test("shows the blue without a fade when motion is reduced", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openBoard(page, rows(8), "Table")
  await openTask(page, "Task 3")
  await page.keyboard.press("Escape")
  await expect.poll(() => marked(page)).toEqual(["Task 3"])
  expect(await markOpacity(page, 0)).toBe(1)
  expect(await markOpacity(page, 2199)).toBe(1)
})

test("marks a new task in view", async ({ page }) => {
  await openBoard(page, rows(120, { statusId: "todo" }), "Table")
  await createTask(page, "Call the bank")
  await expect.poll(() => marked(page)).toEqual(["Call the bank"])
  await expect(card(page, "Call the bank")).toBeInViewport()
})

for (const layout of ["Board", "List", "Table"]) {
  for (const arrivesFirst of [false, true]) {
    const order = arrivesFirst ? "before" : "after"
    test(`stays in place when a task out of view arrives ${order} the form closes in the ${layout.toLowerCase()}`, async ({
      page,
    }) => {
      await openBoard(page, rows(120, { statusId: "todo" }), layout)
      if (arrivesFirst) await delayCreatedTask(page)
      await card(page, "Task 1").first().hover()
      await page.mouse.wheel(0, 2000)
      await expect(page.locator("[data-task-id=task-1]")).toHaveCount(0)
      await page.waitForTimeout(300)
      const before = await scrollTops(page)
      expect(Math.max(...before)).toBeGreaterThan(1000)
      await createTask(page, "Call the bank")
      await page.waitForTimeout(800)
      expect(await scrollTops(page)).toEqual(before)
      expect(await marked(page)).toEqual([])
      await page.keyboard.press("ArrowDown")
      await expect(page.locator("[data-task-id=task-1]")).toBeInViewport()
    })
  }
}

for (const layout of ["Board", "List", "Table"]) {
  test(`shows the rest of the mark when scrolling to a new task in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(120, { statusId: "todo" }), layout)
    await card(page, "Task 1").first().hover()
    await page.mouse.wheel(0, 2000)
    await expect(page.locator("[data-task-id=task-1]")).toHaveCount(0)
    await createTask(page, "Call the bank")
    await page.waitForTimeout(600)
    expect(await marked(page)).toEqual([])
    await page.mouse.wheel(0, -3000)
    await expect.poll(() => marked(page)).toEqual(["Call the bank"])
    expect(await playedMs(page)).toBeGreaterThan(600)
    await expect(card(page, "Call the bank")).toBeInViewport()
  })
}

for (const layout of ["Board", "List", "Table"]) {
  test(`going back from a new task that was out of view shows it in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(120, { statusId: "todo" }), layout)
    await card(page, "Task 1").first().hover()
    await page.mouse.wheel(0, 2000)
    await expect(page.locator("[data-task-id=task-1]")).toHaveCount(0)
    await createTask(page, "Call the bank")
    await page.keyboard.press("Enter")
    await expect(page.locator("[data-slot=task-page]")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect.poll(() => marked(page)).toEqual(["Call the bank"])
    await expect(card(page, "Call the bank")).toBeInViewport()
  })
}

test("going back from a task opened in another page shows it in the list", async ({
  page,
}) => {
  await openBoard(page, rows(120, { statusId: "todo" }), "Table")
  await page.getByRole("link", { name: "Settings" }).click()
  await expect(page).toHaveURL(/settings/)
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("Task 100")
  await page.getByRole("option", { name: "Task 100" }).first().click()
  await expect(page.locator("[data-slot=task-page]")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect.poll(() => marked(page)).toEqual(["Task 100"])
  await expect(card(page, "Task 100")).toBeInViewport()
})

test("shows the rest of the mark on the page that has the task", async ({
  page,
}) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Table")
  const sidebar = page.locator("[data-slot=sidebar]")
  await sidebar.getByRole("link", { name: "In progress" }).click()
  await expect(page).toHaveURL(/status\/in-progress/)
  await page.keyboard.press("c")
  await page.keyboard.type("Call the bank")
  await page.getByLabel("Status", { exact: true }).click()
  await page.keyboard.type("To do")
  await page.keyboard.press("Enter")
  await page.keyboard.press("Meta+Enter")
  await expect(page.getByRole("dialog", { name: "New task" })).toHaveCount(0)
  await page.waitForTimeout(500)
  await expect(page).toHaveURL(/status\/in-progress/)
  expect(await marked(page)).toEqual([])
  await sidebar.getByRole("link", { name: "To do" }).click()
  await expect.poll(() => marked(page)).toEqual(["Call the bank"])
  expect(await playedMs(page)).toBeGreaterThan(500)
})

test("a task created outside the lists is marked when reaching them", async ({
  page,
}) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Table")
  await page.getByRole("link", { name: "Projects" }).click()
  await expect(page).toHaveURL(/projects/)
  await createTask(page, "Call the bank")
  await expect(page).toHaveURL(/projects/)
  await page.getByRole("link", { name: "Tasks" }).first().click()
  await expect.poll(() => marked(page)).toEqual(["Call the bank"])
})

test("a task created over an open task keeps its mark when going back", async ({
  page,
}) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Table")
  await openTask(page, "Task 3")
  await createTask(page, "Call the bank")
  await page.keyboard.press("Escape")
  await expect
    .poll(async () => (await marked(page)).sort())
    .toEqual(["Call the bank", "Task 3"])
})

test("marks every task created before closing the form", async ({ page }) => {
  await openBoard(page, rows(3), "Table")
  await page.keyboard.press("c")
  for (const title of ["Call the bank", "Pay the rent"]) {
    await page.keyboard.type(title)
    await page.keyboard.press("Meta+Shift+Enter")
    await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("")
  }
  expect(await marked(page)).toEqual([])
  await page.keyboard.press("Escape")
  await expect
    .poll(async () => (await marked(page)).sort())
    .toEqual(["Call the bank", "Pay the rent"])
})

for (const layout of ["Board", "List", "Table"]) {
  test(`follows a task to its new status and back in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(6, { statusId: "todo" }), layout)
    await card(page, "Task 3").hover()
    await page.keyboard.press("s")
    await page.keyboard.type("In progress")
    await page.keyboard.press("Enter")
    const moved = page
      .locator("[data-status-id=in-progress]")
      .locator("[data-task-id=task-3]")
    await expect(moved).toBeVisible()
    await expect.poll(() => marked(page)).toEqual(["Task 3"])
    await expect.poll(() => marked(page)).toEqual([])
    await page.keyboard.press("Meta+z")
    await expect(moved).toHaveCount(0)
    await expect.poll(() => marked(page)).toEqual(["Task 3"])
  })
}

for (const layout of ["Board", "List", "Table"]) {
  test(`undo and redo show the blue only where the task ends up in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(6, { statusId: "todo" }), layout)
    const takeMarks = await recordMarks(page)
    await card(page, "Task 3").hover()
    await page.keyboard.press("s")
    await page.keyboard.type("In progress")
    await page.keyboard.press("Enter")
    await expect.poll(() => marked(page)).toEqual(["Task 3"])
    await expect.poll(() => marked(page)).toEqual([])
    expect(await takeMarks()).toEqual(["Task 3, in-progress"])
    await page.keyboard.press("Meta+z")
    await expect.poll(() => marked(page)).toEqual(["Task 3"])
    await expect.poll(() => marked(page)).toEqual([])
    expect(await takeMarks()).toEqual(["Task 3, todo"])
    await page.keyboard.press("Meta+Shift+z")
    await expect.poll(() => marked(page)).toEqual(["Task 3"])
    await expect.poll(() => marked(page)).toEqual([])
    expect(await takeMarks()).toEqual(["Task 3, in-progress"])
  })
}

test("a change made right after an undo keeps the mark", async ({ page }) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Board")
  await setStatus(page, "Task 3", "In progress")
  await expect.poll(() => marked(page)).toEqual(["Task 3"])
  await expect.poll(() => marked(page)).toEqual([])
  const takeMarks = await recordMarks(page, 1000)
  await page.keyboard.press("Meta+z")
  await setPriority(page, "Task 5")
  await expect.poll(() => marked(page)).toEqual(["Task 5"])
  await page.waitForTimeout(1200)
  expect(await marked(page)).toEqual(["Task 5"])
  expect([...new Set(await takeMarks())]).toEqual(["Task 5, todo"])
  await expect(
    page.locator("[data-status-id=todo] [data-task-id=task-3]")
  ).toBeVisible()
})

test("undoing twice fast marks the task undone last", async ({ page }) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Board")
  await setPriority(page, "Task 3")
  await setPriority(page, "Task 5")
  await expect.poll(() => marked(page)).toEqual(["Task 5"])
  await expect.poll(() => marked(page)).toEqual([])
  await recordMarks(page, 400)
  await page.keyboard.press("Meta+z")
  await page.keyboard.press("Meta+z")
  await expect.poll(() => marked(page)).toEqual(["Task 3"])
  await page.waitForTimeout(600)
  expect(await marked(page)).toEqual(["Task 3"])
})

test("opening a task right after an undo ends the mark", async ({ page }) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Board")
  await setPriority(page, "Task 3")
  await expect.poll(() => marked(page)).toEqual(["Task 3"])
  await expect.poll(() => marked(page)).toEqual([])
  await recordMarks(page, 600)
  await page.keyboard.press("Meta+z")
  await openTask(page, "Task 5")
  await page.waitForTimeout(900)
  expect(await marked(page)).toEqual([])
  await page.keyboard.press("Escape")
  await expect.poll(() => marked(page)).toEqual(["Task 5"])
})

test("an undo does not move back a task that is being saved", async ({
  page,
}) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Board")
  await setPriority(page, "Task 3")
  await page.evaluate(() => {
    const backend = window.__TAURI_INTERNALS__
    const { invoke } = backend
    const waits: Record<string, number> = {
      undo_task_change: 500,
      change_tasks: 1500,
      move_tasks: 1500,
    }
    backend.invoke = async (command, args) => {
      await new Promise((resolve) => setTimeout(resolve, waits[command] ?? 0))
      return invoke(command, args)
    }
  })
  const takeMarks = await recordMarks(page, 0)
  await page.keyboard.press("Meta+z")
  await setStatus(page, "Task 5", "In progress")
  const moved = page.locator(
    "[data-status-id=in-progress] [data-task-id=task-5]"
  )
  await expect(moved).toBeVisible()
  for (let step = 0; step < 24; step += 1) {
    expect(await moved.count()).toBe(1)
    await page.waitForTimeout(80)
  }
  expect([...new Set(await takeMarks())]).toEqual(["Task 5, in-progress"])
})

test("deleting a task right after an undo does not mark the old place", async ({
  page,
}) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Board")
  await setStatus(page, "Task 3", "In progress")
  await expect.poll(() => marked(page)).toEqual(["Task 3"])
  await expect.poll(() => marked(page)).toEqual([])
  const takeMarks = await recordMarks(page, 1500)
  await page.keyboard.press("Meta+z")
  await card(page, "Task 5").hover()
  await page.keyboard.press("Backspace")
  await page.getByRole("alertdialog").waitFor()
  await page.keyboard.press("Meta+Enter")
  await expect(card(page, "Task 5")).toHaveCount(0)
  await expect(
    page.locator("[data-status-id=todo] [data-task-id=task-3]")
  ).toBeVisible()
  await page.waitForTimeout(300)
  expect(await takeMarks()).toEqual([])
})

test("a change on the task page is marked once when going back", async ({
  page,
}) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Table")
  await openTask(page, "Task 3")
  await page.keyboard.press("p")
  await page.keyboard.type("High")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.keyboard.press("Escape")
  await expect.poll(() => marked(page)).toEqual(["Task 3"])
  await expect.poll(() => marked(page)).toEqual([])
})

test("a deleted task is marked when undo brings it back", async ({ page }) => {
  await openBoard(page, rows(6, { statusId: "todo" }), "Table")
  await card(page, "Task 3").hover()
  await page.evaluate(() => window.__TAURI_INTERNALS__.invoke("get_tasks", {}))
  await page.keyboard.press("Backspace")
  await page.getByRole("alertdialog").waitFor()
  await page.keyboard.press("Meta+Enter")
  await expect(card(page, "Task 3")).toHaveCount(0)
  await page.keyboard.press("Meta+z")
  await expect.poll(() => marked(page)).toEqual(["Task 3"])
})

test("changing many tasks at once marks none", async ({ page }) => {
  await openBoard(page, rows(30, { statusId: "todo" }), "Table")
  await page.keyboard.press("Meta+a")
  await page.keyboard.press("p")
  await page.keyboard.type("High")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.waitForTimeout(300)
  expect(await marked(page)).toEqual([])
})
