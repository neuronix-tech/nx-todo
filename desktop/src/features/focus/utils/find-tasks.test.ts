import { expect, test } from "vitest"

import { findTasks } from "@/features/focus/utils/find-tasks"
import type { Task } from "@/types/bindings/tasks"
import type { Status, StatusCategory } from "@/types/bindings/workflow"

function status(category: StatusCategory): Status {
  return { id: category, name: category, color: "zinc", category, position: 0 }
}

function task(number: number, title: string, statusId: StatusCategory): Task {
  return {
    id: `${number}`,
    number,
    title,
    statusId,
    priority: "none",
    projectId: null,
    dueDate: null,
    position: number,
    createdAt: "",
    updatedAt: "",
    completedAt: null,
    finishedWork: null,
    tagIds: [],
    blockerIds: [],
    subtasks: [],
    resources: [],
  }
}

const statuses = [status("open"), status("active"), status("done")]
const tasks = [
  task(1, "Send the proposal", "open"),
  task(2, "Fix login", "active"),
  task(3, "Send the invoice", "done"),
]

function titles(query: string) {
  return findTasks(tasks, statuses, query).map(({ title }) => title)
}

test("starts with the tasks in progress and leaves out finished ones", () => {
  expect(titles("")).toEqual(["Fix login", "Send the proposal"])
})

test("finds finished tasks by their name, after the open ones", () => {
  expect(titles("send")).toEqual(["Send the proposal", "Send the invoice"])
})

test("offers inactive tasks after the backlog", () => {
  const mixed = [
    task(1, "Website main", "inactive"),
    task(2, "Learn Rust", "backlog"),
    task(3, "Fix login", "active"),
  ]
  const all = [status("inactive"), status("backlog"), status("active")]
  expect(findTasks(mixed, all, "").map(({ title }) => title)).toEqual([
    "Fix login",
    "Learn Rust",
    "Website main",
  ])
})

test("finds a task by its code", () => {
  expect(titles("nx-2")).toEqual(["Fix login"])
})

test("finds nothing for other words", () => {
  expect(titles("someone about lunch")).toEqual([])
})
