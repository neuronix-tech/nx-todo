# Transactions

`⌘K` finds anything and does anything. Every action has a code: two letters for its area and
two digits. `00` is the page of the area and `01` creates.

| Area                         | Codes                                               |
| ---------------------------- | --------------------------------------------------- |
| Tasks                        | `TA`                                                |
| Projects, views, automations | `PR`, `VI`, `AU`                                    |
| Alarms                       | `AL`                                                |
| The focus list               | `FO`                                                |
| Integrations, settings       | `IN`, `SE`                                          |
| The sidebar                  | `SB`                                                |
| Items of an application      | Declared by its integration: `LI`, `OR`, `GH`, `GC` |

- The task that is open comes first with its actions. Without one, the selected tasks do, or the one
  under the pointer.
- With several tasks, each action applies to all of them. One that needs a single task says "One task
  at a time". An action of an app says how many items it changes.
- Typing a result applies it to that task: "urgent", "waiting", "due tomorrow".
- Typing filters together shows those tasks: "urgent today", or an app and a priority. The
  order does not matter. The filters can be changed or saved as a view there.
- "All" and "all tasks" open the All tasks tab. "All" before filters reads as every task that
  matches them: "all orca to do".
- A name reads the same with or without its spaces: "todo" finds "To do".
- It controls the application too: "collapse projects", "hide sidebar", "show as table",
  "filter by high", "connect GitHub", "turn off" an automation.
- A transaction that needs a value asks for it, like the name of a new project.
- Without a task, an action that needs one asks for it.
- `Tab` on a task shows its actions and `⌫` goes back. `>` shows only transactions.
- Small typos are forgiven, but never go before the word that was typed.

## Lists of tasks

| Codes          | What they do                                                          |
| -------------- | --------------------------------------------------------------------- |
| `TA17` to `19` | Mark done, move to the backlog, move to to do                         |
| `TA20` to `22` | Select or deselect the task, select all, clear the selection          |
| `TA23`         | Open or close the quick view                                          |
| `TA24`         | Select the merged tasks with a deleted worktree, to review them       |
| `TA25` to `28` | Move up, down, to the top and to the bottom                           |
| `TA31`         | Move to inactive                                                      |
| `VI05`         | Open the daily priorities                                                |
| `VI40` to `43` | Show active tasks, the backlog, all tasks, inactive tasks             |
| `VI50` to `54` | Show finished tasks of the past day, week or month, all of them, none |
| `VI60`         | Collapse or expand the group of the task                              |
| `SE06`         | Create a status in a category                                         |
| `SE07`         | Create a tag with its color                                           |
| `SE08`         | Change the name or the color of a tag                                 |

`TA17`, and `TA04` with a Done status, ask whether to delete the worktrees of the tasks they finish.

Codes are never reused or renumbered. `VI30` to `33` have no action and stay unused. The codes live in `hooks/transactions/` and in the `list_actions` of
each integration. The codes of the tabs are in `views/constants/task-tabs.ts` and the ones of the
finished limit in `preferences/constants/finished-limits.ts`.
