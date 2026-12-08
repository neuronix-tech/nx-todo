import { card, expect, test } from "../support/app"

test("adds only the projects that were chosen", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("connect github")
  await app.keyboard.press("Enter")
  const page = app.getByRole("region", { name: "GitHub" })
  await expect(
    page.getByText("Nothing yet. Choose the repositories")
  ).toBeVisible()
  await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0)
  await app.keyboard.press("Meta+Enter")
  expect(await app.evaluate("window.board.commands")).not.toContain(
    "import_items"
  )

  await page.getByRole("checkbox", { name: "app" }).focus()
  await app.keyboard.press("Enter")
  await expect(page.getByText("1 pull request: 1 in To do")).toBeVisible()
  await expect(page.getByText("1 in Draft")).toBeVisible()
  await expect(page.getByText("Already imported")).toBeVisible()
  await app.keyboard.press("ArrowDown")
  const item = page.getByRole("checkbox", { name: "Add export" })
  await expect(item).toBeFocused()
  await app.keyboard.press("Meta+Enter")
  await expect(item).toBeHidden()

  await app.keyboard.press("Meta+1")
  await expect(card(app, "Add export")).toBeVisible()
  await expect(card(app, "Fix totals")).toBeHidden()
})

test("adds a project from search", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("connect github")
  await app.keyboard.press("Enter")
  await expect(app.getByRole("checkbox", { name: "site" })).toBeVisible()
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("GH10")
  await app.keyboard.press("Enter")
  await app.getByRole("option", { name: "site" }).waitFor()
  await app.keyboard.type("site")
  await app.keyboard.press("Enter")
  await expect(app.getByText("1 item imported.")).toBeVisible()
  await app.keyboard.press("Meta+1")
  await expect(card(app, "Fix totals")).toBeVisible()
  await expect(card(app, "Add export")).toBeHidden()
})

test("says what happens to the tasks of a project that is unchecked", async ({
  app,
}) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("connect github")
  await app.keyboard.press("Enter")
  const page = app.getByRole("region", { name: "GitHub" })
  const project = page.getByRole("checkbox", { name: "app" })
  await project.click()
  await expect(project).toBeChecked()
  await project.click()
  await expect(
    app.getByText("nx-todo stops adding new items from app.")
  ).toBeVisible()
  await expect(
    app.getByText("Their tasks stay and keep updating.", { exact: false })
  ).toBeVisible()
})

test("chooses every repository at once and gives each its project", async ({
  app,
}) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("connect github")
  await app.keyboard.press("Enter")
  const page = app.getByRole("region", { name: "GitHub" })
  const all = page.getByRole("checkbox", { name: "Choose all repositories" })
  await all.focus()
  await app.keyboard.press("Enter")
  await expect(page.getByText("2 of 2 chosen")).toBeVisible()
  await expect(page.getByRole("checkbox", { name: "site" })).toBeChecked()
  await expect(
    page.getByRole("button", { name: "Project for the tasks of site" })
  ).toHaveText("site")

  await app.keyboard.press("Enter")
  await expect(page.getByText("0 of 2 chosen")).toBeVisible()
  await expect(
    app.getByText("nx-todo stops adding new items from app.")
  ).toBeVisible()
})
