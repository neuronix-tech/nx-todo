# Transactions

`⌘K` finds anything and does anything. Every action has a code: two letters for its area and
two digits. `00` is the page of the area and `01` creates.

| Area                         | Codes                                               |
| ---------------------------- | --------------------------------------------------- |
| Tasks                        | `TA`                                                |
| Projects, views, automations | `PR`, `VI`, `AU`                                    |
| Alarms                       | `AL`                                                |
| Integrations, settings       | `IN`, `SE`                                          |
| The sidebar                  | `SB`                                                |
| Items of an application      | Declared by its integration: `LI`, `OR`, `GH`, `GC` |

- The task that is open, or the one under the pointer, comes first with its actions.
- Typing a result applies it to that task: "urgent", "waiting", "due tomorrow".
- Typing filters together shows those tasks: "urgent today", or an app and a priority. The
  order does not matter. The filters can be changed or saved as a view there.
- "All" and "all tasks" open All tasks. "All" before filters reads as every task that
  matches them: "all orca to do".
- A name reads the same with or without its spaces: "todo" finds "To do".
- It controls the application too: "collapse projects", "hide sidebar", "sort by newest",
  "filter by high", "connect GitHub", "turn off" an automation.
- A transaction that needs a value asks for it, like the name of a new project.
- Without a task, an action that needs one asks for it.
- `Tab` on a task shows its actions and `⌫` goes back. `>` shows only transactions.
- Small typos are forgiven, but never go before the word that was typed.

Codes are never reused or renumbered. They live in `use-global-transactions.tsx`,
`use-task-transactions.tsx`, `use-project-transactions.tsx`, `use-alarm-transactions.tsx` and each integration's `list_actions`.
