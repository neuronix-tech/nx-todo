import { expect, test } from "vitest"

import {
  isTaskList,
  pagePath,
  readOpenTaskId,
  readReturnedTaskId,
  taskPath,
} from "@/features/navigation/utils/page-paths"

test("opens a task over the list it was chosen from", () => {
  expect(taskPath("/", "a")).toBe("/task/a")
  expect(taskPath("/projects/p", "a")).toBe("/projects/p/task/a")
  expect(taskPath("/projects/p/task/a", "b")).toBe("/projects/p/task/b")
  expect(taskPath("/settings", "a")).toBe("/task/a")
})

test("knows the page behind a task", () => {
  expect(pagePath("/task/a")).toBe("/")
  expect(pagePath("/views/v/task/a")).toBe("/views/v")
  expect(readOpenTaskId("/views/v/task/a")).toBe("a")
  expect(readOpenTaskId("/views/v")).toBeNull()
})

test("knows the task left behind only when going back to its page", () => {
  expect(readReturnedTaskId("/task/a", "/")).toBe("a")
  expect(readReturnedTaskId("/views/v/task/a", "/views/v")).toBe("a")
  expect(readReturnedTaskId("/task/a", "/task/b")).toBeNull()
  expect(readReturnedTaskId("/views/v/task/a", "/settings")).toBeNull()
  expect(readReturnedTaskId("/", "/")).toBeNull()
})

test("tells lists of tasks from other pages", () => {
  expect(isTaskList("/projects/p")).toBe(true)
  expect(isTaskList("/projects")).toBe(false)
  expect(isTaskList("/automations/a")).toBe(false)
})
