# Tasks

A task has a title and, optionally, a description, notes, a status, a priority, a project, tags, a due
date, subtasks, links and other tasks that block it. Its code is `NX-` and a number that
is never reused.

## Layouts

| Layout   | What it is for                                                           |
| -------- | ------------------------------------------------------------------------ |
| Board    | One column per status. Drag a task to move or order it.                  |
| List     | The same tasks in rows, grouped by status. Drag works here too.          |
| Table    | One column per property. Click a header to sort and a cell to change it. |
| Calendar | Tasks on their due date. Drag one to another day, or to "No due date".   |

While a task is dragged, the column or the group where it will land is highlighted.

`⇧V` changes between them. Statuses with the meaning "Hidden" only show when they are
selected in the filter.

## Task page

Clicking a task, or `Enter`, opens its page over the board: title, description, subtasks,
links, notes and activity, with its properties on the right. Every task shortcut works there.
`⌘↑` and `⌘↓` go to the previous and next task. `Esc` leaves the text, then the page.

The description of an imported task follows its issue or pull request until it is edited
here. After that, the page offers the other version when they differ. Notes are never sent
anywhere. A linked worktree shows its comment, branch and the last message of its agent.

## Creating

`C` opens the form with the filters already applied as values. `Tab` moves between
properties, `Enter` or any letter opens the one in focus, and `⌘Enter` creates the task. The quick
capture shortcut opens the same form above any application.

## Due dates

| Level | When                   | Shown as                          |
| ----- | ---------------------- | --------------------------------- |
| Late  | The day has passed     | Red, "2 days late"                |
| Today | It is the day          | Orange, "Today"                   |
| Soon  | In the next three days | Yellow, "Tomorrow" or "In 3 days" |
| Later | After that             | The date                          |

Finished and hidden tasks only show the date and never count as late. Next to the
search, small numbers say how many are late, due today, due soon and due in
the next 7 days. Clicking one shows only
those, and a zero does not show. Each board column has the same counts. `⌘K` finds them by name.

## Blocked tasks

A task shows "Blocked" while any of the tasks it waits for is unfinished. Two tasks cannot
wait for each other, directly or through others.

## Deleting

A warning lists what happens to the subtasks and to each linked item. Deleting a task never
deletes anything in another application: the worktree, issue, pull request or file stays.
`⌘Enter` confirms and `Enter` or `Esc` cancels, as in every warning.

Detaching an item, deleting a view and disconnecting an application also ask first.

## Unfinished tasks

What was typed in a new task stays there until the task is created, also after closing the form.

## Undo

`⌘Z` reverts the latest changes, moves and deletions, up to 30, until the application
closes. Deleted tasks stay in the database: `TA16` restores
any of the last 100, at any time.
