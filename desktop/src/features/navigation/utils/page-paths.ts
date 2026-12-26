const TASK_SUFFIX = /\/task\/([^/]+)$/
const TASK_LIST =
  /^\/(status|priority|due|tags|apps|projects|views|show|work|daily)\/[^/]+$/

export function readOpenTaskId(pathname: string): string | null {
  return TASK_SUFFIX.exec(pathname)?.[1] ?? null
}

export function pagePath(pathname: string): string {
  return pathname.replace(TASK_SUFFIX, "") || "/"
}

export function readReturnedTaskId(from: string, to: string): string | null {
  return pagePath(from) === to ? readOpenTaskId(from) : null
}

export function isTaskList(pathname: string): boolean {
  const path = pagePath(pathname)
  return path === "/" || TASK_LIST.test(path)
}

export function taskListPath(pathname: string): string {
  return isTaskList(pathname) ? pagePath(pathname) : "/"
}

export function taskPath(pathname: string, taskId: string): string {
  return `${taskListPath(pathname)}/task/${taskId}`.replace("//", "/")
}
