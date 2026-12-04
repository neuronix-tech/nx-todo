# Tasks

A task has a title and, optionally, notes, a status, a priority, a project, tags, a due
date, subtasks, links and other tasks that block it. Its code is `NX-` and a number that
is never reused.

## Layouts

| Layout | What it is for |
| --- | --- |
| Board | One column per status. Drag a task to move or order it. |
| List | The same tasks in rows, grouped by status |
| Table | One column per property. Click a header to sort and a cell to change it. |
| Calendar | Tasks on their due date. Drag one to another day, or to "No due date". |

`V` changes between them. Statuses with the meaning "Hidden" only show when they are
selected in the sidebar.

## Creating

`C` opens the form with the filters already applied as values. `Tab` moves between
properties, any letter opens the one in focus, and `Enter` creates the task. The quick
capture shortcut opens the same form above any application.

## Due dates

| Level | When | Shown as |
| --- | --- | --- |
| Late | The day has passed | Red, "2 days late" |
| Today | It is the day | Orange, "Today" |
| Soon | In the next three days | Yellow, "Tomorrow" or "In 3 days" |
| Later | After that | The date |

Finished and hidden tasks only show the date and never count as late. Each board column
says how many of its tasks are late.

## Blocked tasks

A task shows "Blocked" while any of the tasks it waits for is unfinished. Two tasks cannot
wait for each other, directly or through others.

## Undo

`⌘Z` reverts the latest changes, moves and deletions, up to 30, until the application
closes. Deleted tasks stay in the database.
