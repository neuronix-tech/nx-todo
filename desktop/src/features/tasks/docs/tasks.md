# Tasks

A task has a title and, optionally, a description, notes, a status, a priority, a project, tags, a due
date, subtasks, alarms, links and other tasks that block it. Its code is `NX-` and a number that
is never reused.

## Layouts

| Layout   | What it is for                                                           |
| -------- | ------------------------------------------------------------------------ |
| Board    | One column per status. Drag a task to move or order it.                  |
| List     | The same tasks in rows, grouped by status. Drag works here too.          |
| Table    | One column per property. Click a header to sort and a cell to change it. |
| Calendar | Tasks on their due date. Drag one to another day, or to "No due date".   |

While a task is dragged, the column or the group where it will land is highlighted.

A new task goes to the top of its status, whether it was created here or came from a
connected app. Several tasks that come from an app at once keep the order that app lists
them in. Sorting by priority, due date or newest still applies on top of that.

`⇧V` changes between them. Statuses with the meaning "Hidden" only show when they are
selected in the filter.

## Task page

Clicking a task, or `Enter`, opens its page over the board: title, description, subtasks,
alarms, its apps, notes and activity, with its properties on the right. With Google Calendar
connected, the properties include "Scheduled", its time in the calendar (`⇧C`). Every task shortcut works there.
`⌘↑` and `⌘↓` go to the previous and next task. `Esc` leaves the text, then the page.

The description of an imported task follows its issue or pull request until it is edited
here. After that, the page offers the other version when they differ. Notes are never sent
anywhere. A linked worktree shows its comment, branch and the last message of its agent.

## Creating

`C` opens the form with the filters already applied as values. It has the title, the description and
the properties in one row. `Enter` in the title goes to the description, which works like the one on
the task page: markdown, `/` for blocks and images. `Tab` moves between properties, `Enter` or any
letter opens the one in focus, and `⌘Enter` creates the task. Links and items of your apps are added
with "Apps" or `⌘⇧A`. The quick capture shortcut opens the same form above any application. See
`features/preferences/docs/global-shortcuts.md`.

"Apps" also creates a new item with the task, such as a worktree in Orca or an issue in Linear. Its
first choices are the likely ones, so `Enter` is often enough. A worktree for a task is `C`, the
title, `⌘⇧A`, `Enter` and `⌘Enter`. How the likely place is chosen is in
`features/integrations/docs/integrations.md`.

| Action                          | How                     |
| ------------------------------- | ----------------------- |
| Create the task                 | `⌘Enter`                |
| Create it and start another     | `⌘⇧Enter`               |
| Add images                      | Drop, paste or `/image` |
| Expand or shrink the form       | `⌘⇧E`                   |
| Link to an app or create in one | `⌘⇧A`                   |

With "Create more" on, creating a task keeps the form open: the title and the description are cleared,
and the status, priority, project, tags, due date and new issues or worktrees stay for the next task.
A message offers to open the task that was created. The switch and the size of the form are
remembered.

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

Deleting a task also deletes its linked items in their applications, so nothing stays open there
and missing here. The warning lists each item and what happens to it:

- A worktree is deleted in Orca, and its branch stays.
- A Linear issue is deleted, with a Linear API key. Linear keeps it for 30 days.
- A pull request you opened is closed.
- An event still to come is deleted from Google Calendar. Past events and events someone else
  organizes stay.
- A link, an item that is already closed or one of a disconnected application only loses its link.

The button says "Delete all" when items are deleted too. Each item that can be closed also has its
own button, like "Delete worktree", which closes only that item and keeps the question open. An item nx-todo cannot close shows in red
and blocks the deletion, with a button that fixes it: "Open" for a worktree with changes that are
not committed, "Add key" for a Linear issue without a key, and "Remove" for a pull request someone
else opened. `⌘Enter` confirms, also before the check ends when only links are
removed. `Enter` or `Esc` cancels, as in every warning.

Detaching an item, deleting a view and disconnecting an application also ask first.

## Unfinished tasks

What was typed in a new task stays there until the task is created, also after closing the form.

## Undo

`⌘Z` reverts the latest changes, moves and deletions, up to 30, until the application
closes. Deleted tasks stay in the database: `TA16` restores
any of the last 100, at any time. Undo restores the task, not its deleted items.
