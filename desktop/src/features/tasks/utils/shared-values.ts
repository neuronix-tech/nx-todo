import type { Task } from "@/types/bindings/tasks"

interface SharedValues {
  all: string[]
  some: string[]
}

export function sharedValues(
  tasks: Task[],
  read: (task: Task) => string[]
): SharedValues {
  const counts = new Map<string, number>()
  for (const value of tasks.flatMap(read)) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  const values = [...counts.keys()]
  const isInAll = (value: string) => counts.get(value) === tasks.length
  return {
    all: values.filter(isInAll),
    some: values.filter((value) => !isInAll(value)),
  }
}
