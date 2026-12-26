# Statuses

Every status belongs to one of six fixed categories. A category says what a status means, so a status
someone adds works everywhere at once.

| Category    | Icon                   | Statuses at first                  |
| ----------- | ---------------------- | ---------------------------------- |
| Inactive    | Circle with a minus    | Inactive                           |
| Backlog     | Dotted circle          | Backlog                            |
| Not started | Empty circle           | To do                              |
| In progress | Partly filled circle   | In progress, Needs review, Waiting |
| Done        | Filled circle, a check | Done                               |
| Canceled    | Filled circle, a cross | Canceled                           |

The shape is the category and the colour is the status.

## In the settings

Settings → Statuses has one section for each category, with its own `+`. `SE06` in `⌘K` creates one too.
Statuses are ordered inside their category by dragging, or with the keyboard: `Space` on the handle,
the arrows, and `Space` again.

- A category always keeps one status. The last one cannot be deleted or moved to another category, and
  the disabled control says why.
- Deleting a status lists every other status, grouped by category like the settings, to choose where
  its tasks go. The arrows move the choice and `⌘Enter` deletes. Choosing a status that finishes or
  reopens the tasks says so.
- Moving a status to another category finishes or reopens its tasks.

## What the category decides

- A task starts in the first status of Not started.
- Inactive is for what exists but is not work, like the main worktree of a repository. An inactive task
  is not finished, and it has its own tab.
- Done and Canceled finish a task. When it was finished, and how long it stays on screen, is in
  `features/tasks/docs/tasks.md`.
- The tabs and the order of the groups follow it. See `features/navigation/docs/pages.md`.
- A new Linear team matches its own backlog, not started, started, completed and canceled states to the
  first status of the same category. Linear has nothing that means Inactive, so no state is matched to it
  by itself.
