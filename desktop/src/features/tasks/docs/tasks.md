# Tasks

A task has a title and, optionally, a description, notes, a status, a priority, a project, tags, a due
date, subtasks, alarms, links and other tasks that block it. Its code is `NX-` and a number that
is never reused.

## Layouts

| Layout   | What it is for                                                                  |
| -------- | ------------------------------------------------------------------------------- |
| Board    | One column per status. Drag a task to move or order it.                         |
| List     | The same tasks in rows, grouped by status. Drag works here too.                 |
| Table    | The groups of the list with one column per property. Click a cell to change it. |
| Calendar | Tasks on their due date. Drag one to another day, or to "No due date".          |

The board needs at least two statuses. When a tab or the filters leave only one, like the Backlog and Inactive tabs,
the board is not offered, and a page that was on it shows the list.

The board goes from left to right as work advances: Inactive, Backlog, Not started, In progress,
Done and Canceled. The list and the table start with what matters most: In progress, Not started, Backlog,
Inactive, Done and Canceled. Inside a category, statuses follow the order chosen in the settings. Groups of
the list and the table collapse, and each page remembers which ones.

While tasks are dragged, a line shows where they will land. Statuses that are not on screen appear
at the right edge, so a task can go to Done without leaving the Active tab.

`⇧V` changes between them. Statuses and their categories are in `features/workflow/docs/statuses.md`.

## The order of tasks

All tasks share one order. Imagine a list with every task, without filters: each page, tab, filter,
saved view and layout shows a part of it and never rearranges it. When one task is above another, it is
above it everywhere both appear in the same column or group. Nothing sorts tasks by a property.

- Only people change the order, by dragging or with the keys below. A move puts the task directly
  above or below the one it was dropped on. Tasks that are not on screen keep their place: with A, B, C and D,
  moving D above A in a page that shows only those two gives D, A, B, C.
- "Move to the top" and "Move to the bottom" go to the ends of the whole order, whatever the page shows.
- Changing the status keeps the place of the task, also when a connected app finishes it. Dropping it on
  a status without tasks, or on one at the right edge, does the same.
- Several tasks that move together keep their order.
- The calendar places tasks by due date. Tasks of the same day follow the shared order.

### Where a new task goes

A new task starts among the tasks of its status, above the first one that does not go before it. A
higher priority goes before a lower one. With the same priority, the sooner due date goes first, and
a task without a date goes last. When both are equal, the newest goes first. This includes the tasks that
come from a connected app, so several with the same priority and date keep the order that app lists them in.

In a status without tasks, it goes to the top of the whole order.

This happens once. Changing the priority or the date later does not move the task.

A task created with `C` is highlighted, so `⌥↑` and `⌥↓` can move it right away. The list does not scroll
to it.

Every task created with the form shows the message "Task created.", on any page and also from quick
capture. "Open" in the message opens the task, also when it is out of view. A task created with an
alarm shows "Alarm set." behind it. How the message shows above other applications is in
`features/messages/docs/messages.md`.

## Finished tasks

A task is finished in a status of Done or Canceled. It keeps the moment it was finished: moving it
between two finished statuses keeps that moment, reopening it clears it, and undo brings back the one
it had. Finished groups follow the shared order, like any other.

"Show finished tasks", in the settings, says how long they stay: a day, a week, a month, always or
never. It starts with a week. Days are calendar days, so tasks leave at midnight.

- The limit applies to every page, tab, layout and saved view. Counts follow it.
- The page of a finished status, like Done, shows everything.
- A group that hides tasks ends with their number, like "43 older tasks", which opens that page with
  the same search.
- `⌘K` finds every task.

### Deleting the worktrees of done tasks

Marking tasks as done asks whether to delete their worktrees. The tasks move first and stay done
whatever the answer is. `⌘Enter` deletes, and `Enter`, `Esc` or "Keep" leaves everything as it is.

- It asks after every way a person marks a task as done: `⌘K`, the keys, a right click, dragging, the
  task page, the quick view and an alarm.
- It asks once for all the tasks marked together, and lists each worktree with its task. Tasks marked
  one after another join the same question.
- It asks only for tasks that arrive at a Done status from another category. Reordering inside Done or
  moving between two Done statuses does not ask, and neither does Canceled.
- It does not ask when no task has a worktree that can be deleted or resolved.
- Syncing, automations, undo and redo never ask.
- A worktree with changes that are not committed shows first, in red, and stays. "Open" opens it. The
  others can still be deleted.
- An agent that is still working is named next to its worktree.
- Only worktrees are deleted. Issues, pull requests and events stay.
- Each worktree is checked again just before it is deleted. If one cannot be deleted, the others
  continue, and the message names the ones that stay and why. That message stays until it is closed.
- If the worktrees cannot be checked, a message says why and there is no question.
- Coming back to nx-todo while the question is open checks the worktrees again, so one that was
  resolved in its application can be deleted.
- When nothing is left to delete, a message says so.
- `⌘Z` moves the tasks back. It does not bring back a deleted worktree. The question leaves `⌘Z` out
  for a task finished from an alarm, because the main window cannot undo that move.

The question waits until no menu or window is open, no text field has the focus and the person stops
pressing keys, so it never takes a key meant for something else. A key or click in its first moment
is ignored, and so is one that deletes right after a new check changes the list.

## Selecting several

The highlight is one task: the one under the pointer or reached with the arrows. The selection is any
number of tasks. They work the same in the board, the list and the table. The calendar has no selection.

The last one used, the mouse or the keyboard, decides the highlight:

- The mouse highlights a task only while the pointer is over it. On an empty spot, on the header of a
  group, on the sidebar or out of the window, nothing is highlighted. The selection stays.
- The arrows keep the highlight where they left it until the mouse moves. Scrolling under a still
  pointer does not count as moving.
- The highlight stays on its task while the quick view, `⌘K`, a menu or a dialog is open, so the mouse
  can reach them. It also stays while the task page is open and while tasks are dragged.
- Without a highlight, the arrows start at the first task in view.
- A click on the header of a group highlights that header until the mouse moves.

| Input                    | Result                                                             |
| ------------------------ | ------------------------------------------------------------------ |
| `↑` `↓` `←` `→`, `J` `K` | Move the highlight. The selection stays                            |
| `X`, or the checkbox     | Select or deselect the highlighted task                            |
| `⇧↓` `⇧↑`                | Select the next task too, or deselect the one left behind          |
| `⇧` click                | Select everything from the starting task to that one               |
| `⌘` click                | Add or remove that task                                            |
| `⌘A`                     | Select every task shown, also out of sight. Again clears it        |
| `Space`                  | Open or close the quick view, which follows the highlight          |
| `Esc`                    | Close the quick view, then clear the selection, then go up a level |
| `Enter`, or a click      | Open that task. The selection stays                                |
| `⌥↑` `⌥↓`                | Move the tasks one place. Not in the calendar                      |
| `⌥⇧↑` `⌥⇧↓`              | Move them to the top or the bottom of all tasks                    |

In the list and the table, `↑` and `↓` also stop on the header of each group. There, `X`, `Space` and
`Enter` collapse or expand the group, and `VI60` in `⌘K` does the same. The highlight stays on the
header, so the same key opens it again. Collapsing the group of the highlighted task moves the
highlight to its header. `⇧↓` and `⇧↑` skip headers, because only tasks can be selected.

`⇧↓` and `⇧↑` follow three rules, the same as Linear:

1. With nothing selected, the first press selects the highlighted task and does not move.
2. When the next task is already selected, the highlight moves there and the task it leaves is
   deselected. Going back over a run of selected tasks shrinks it.
3. Otherwise the highlighted task and the next one are both selected, and the highlight moves.

On the board, `←` and `→` go to the task beside the highlighted one on screen, not to the one in the
same place in the list. Columns scroll on their own and cards have different heights, so the same place
can be far away. Pressing `←` and `→` again keeps the same height, so crossing a short column and
coming back lands on the task where it started.

A `⇧` click selects from the starting task to the clicked one. The starting task is the last one
toggled with `X`, the checkbox or `⌘` click, or the one where `⇧↓` or `⇧↑` first selected. What was
selected in another way stays selected: a second `⇧` click only replaces the range of the first.

An action applies to the open task. Without one, it applies to the selection, and without a selection
to the highlighted task. A right click or a drag on a selected task acts on all of them. On a task
outside the selection, it acts on that task only and the selection stays.

- Status, priority, project, tags, due date, blockers, alarm and delete work on many tasks. A tag or
  a blocker that only some tasks have shows a dash, and choosing it adds it to all.
- The actions of an app run on every selected task with an item of that app. When the app refuses
  one, the message names it and the others continue.
- Actions for one task, like scheduling or merging, say so.
- One change is one undo, with the values and the places of every task.
- Opening the items of more than 10 tasks asks first.
- While the selection bar is open, messages show above it and never cover its
  buttons or its menu.

The bar at the bottom shows how many are selected, one suggested action and "Actions", a menu
with the same actions as a right click, for the selected tasks only. `⌘K` still acts on them too. It suggests "Mark done" when all are merged with a deleted worktree, the first status of Not started when
all are in the backlog or inactive, and the backlog otherwise. `⌘Enter` runs "Mark done" when it is suggested.

When tasks appear, leave or change place, the rows and cards around them slide to their new place
in 160 ms, a new task fades in and a deleted one fades out. A task that crosses to another board
column, or travels far, fades out and in instead of sliding. Nothing moves when more than 20 tasks
change at once, while the task page covers the list, or when macOS asks to reduce motion. The
motion never delays a key: the data is already changed when it starts.

Changing the layout keeps the selection. Changing the page or the tab clears it. A selected task that
stops being shown leaves it, so nothing out of reach is changed. When the highlighted task leaves the
page, the next one takes the highlight.

The quick view is for reading. It shows the code, title, properties, apps and description, and does
not take the focus, so every shortcut still works.

## Seeing where you are

The task you just worked on has the blue of the selection, which fades out in about two seconds, in
every layout. The blue starts full and only fades out. A task that appears in another place fades in
together with its blue. This is called the mark, and it shows after:

- Going back from the task page: the last open task.
- Creating a task. With "Create more" on, every task created is marked when the form closes.
- Changing the title, status, priority, project, tags, due date or blockers of a task, dragging it
  or moving it in the order. The mark follows the task to its new place.
- Undoing or redoing a change, and undoing a deletion. The mark starts when the task is in its
  restored place, never in the place it leaves. Changing, deleting or opening a task before that
  leaves the undone task without its mark.

The mark never moves the person: the list does not scroll and the page does not change. It plays for
its two seconds even when its task is out of view or on another page, so scrolling to the task or
going to its page in that time shows what is left of it. After that the task is found without the
mark. The arrows right after creating a task in the list lead to it, because it has the highlight.
Opening a task brings the list to it, so it is in view when going back.

The mark is separate from the highlight of the mouse and the keyboard. It has its own layer, outline
and time, so moving the mouse or pressing the arrows does not change it. Only another action from
the list above replaces it, and opening a task ends it. Going back from the task page within two
seconds of creating a task there shows both marks: the new task and the last open one.

The mark waits until open menus and dialogs close. Only what is done in the main window is marked:
not the quick capture window, the alarm window, the apps or the automations. A change to more than
20 tasks is not marked either.

The mark does not select the task. A selected task turns a darker blue and stays selected. When
macOS asks to reduce motion, the blue shows and goes without fading.

## Task page

Clicking a task, or `Enter`, opens its page over the board: title, description, subtasks,
alarms, its apps, notes and activity, with its properties on the right. With Google Calendar
connected, the properties include "Scheduled", its time in the calendar (`⇧C`). Every task shortcut works there.
`⌘↑` and `⌘↓` go to the previous and next task. `Esc` leaves the text, then the page.

The title is saved when the person leaves it: with `Enter`, a click elsewhere, by going to another page,
or by changing to another window. Everything typed until then is one change: one line in the activity,
one undo and one rename in the connected apps. Leaving it as it was, or empty, changes nothing. A title
that was being written when nx-todo quit is saved the next time it opens.

"Activity" lists what happened to the task, the latest first. Every change has its own line with who
made it, what it was and what it is, like "You changed the priority from Low to High":

- Title, status, priority, project, due date, tags and the tasks that block it. The task that blocks
  another says so in its own activity too.
- Alarms that are set, changed, turned on or off, or removed, and apps that are linked, renamed or removed.
- Subtasks that are added, renamed, completed, reopened or removed.
- The description and the notes, as "updated the description", without their text. They save while the
  person writes, so saves less than five minutes apart are one line. So are the saves of a subtask's name.

Choosing the value a task already has adds nothing. Undoing a change adds a line. A task that moves to
another project because its source did, or because projects were joined, does not get one.

Going back to the page marks the last open task, as in "Seeing where you are".

The description of an imported task follows its issue or pull request until it is edited
here. After that, the page offers the other version when they differ. Notes are never sent
anywhere. A linked worktree shows its comment, branch and the last message of its agent.

## Creating

A task starts in the first status of Not started, "To do" at first. In the Backlog and
Inactive tabs it starts in the first status of that category, and from the `+` of a column it starts there.

`C` opens the form with the filters already applied as values. It has the title, the description and
the properties in one row. `Enter` in the title goes to the description, which works like the one on
the task page: markdown, `/` for blocks and images. The title and the form grow with a long title, so
all of it shows. When the form has no more room, its content scrolls and the buttons stay in sight.
`Tab` moves between properties, `Enter` or any letter opens the one in focus, and `⌘Enter` creates
the task. While a list is open, its keys only choose: `Enter` or `⌘Enter` picks, and the task is created
with the next `⌘Enter`. Holding `⌘Enter` creates one task. Links and items of your apps are added with "Apps" or `⌘⇧A`. The quick capture shortcut
opens the same form above any application. See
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

"Alarm" sets an alarm with the task, with the same typed times, choices and editor as the alarm
picker. It is saved once the task exists.

With "Create more" on, creating a task keeps the form open: the title and the description are cleared,
and the status, priority, project, tags, due date, alarm and new issues or worktrees stay for the next
task. The switch and the size of the form are remembered.

## Due dates

The due date picker, in the form, on the task page and with `D`, lists Today, Tomorrow, Friday, Next
week, In two weeks, Next month (the first day of the month) and In a month, by date and without
repeating a day. A day with two names shows the first and is found by both. Typing filters them, the
arrows move and `Enter` chooses. The calendar is next to the list: `→`, `Tab` or `↓` on the last choice
go to it. There the arrows move by day (by month with `Shift`) and `Enter` chooses. `←` on the first
column, `↑` on the first week and `Shift Tab` go back to the list.

| Level | When                   | Shown as                          |
| ----- | ---------------------- | --------------------------------- |
| Late  | The day has passed     | Red, "2 days late"                |
| Today | It is the day          | Orange, "Today"                   |
| Soon  | In the next three days | Yellow, "Tomorrow" or "In 3 days" |
| Later | After that             | The date                          |

Finished tasks only show the date and never count as late. Next to the
search, small numbers say how many are late, due today, due soon and due in
the next 7 days. Clicking one shows only
those, and a zero does not show. Each board column shows how many are late and due today.
`⌘K` finds the numbers next to the search by name.

## Blocked tasks

A task shows "Blocked" while any of the tasks it waits for is unfinished. Two tasks cannot
wait for each other, directly or through others.

## Deleting

Deleting several tasks asks once, with the items of all of them. If one item blocks, nothing is
deleted.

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

A new task stays as it was left until it is created: title, description, status, priority, project,
tags, due date, alarm and apps. `Esc`, the ×, a click outside and the shortcut only hide the form. It
stays until nx-todo quits. The main window and quick capture each keep their own.

## Undo

`⌘Z` (`TA29`) reverts the latest changes, moves and deletions, up to 30, until the application
closes. `⌘⇧Z` (`TA30`) does again what was undone, step by step. A new change clears what can be
redone. Inside a text field both keys act on the text. Redoing a deletion deletes the task again only
when it has no open items, so nothing is closed in another application without asking. Removing a
calendar event cannot be redone. Deleted tasks stay in the database: `TA16` restores
any of the last 100, at any time. Undo restores the task, not its deleted items.
