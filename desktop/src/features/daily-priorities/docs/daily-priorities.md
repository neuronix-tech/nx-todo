# Daily priorities

The first time nx-todo is opened in a day, a notification says what needs attention: "2 late,
3 due today, 1 due tomorrow, 4 urgent". A click opens the page with those tasks.

## The notification

- A day is a calendar day in the time zone of the Mac.
- Opening is the main window getting the keyboard, whatever opened it: the Dock, the menu bar,
  the global shortcut, a notification or a click on the window. nx-todo keeps running when its
  window is closed, so starting the application is not the only way to open it.
- The main window has to keep the keyboard for half a second. Quick capture and a ringing alarm are
  other windows and do not count, even when closing one passes the keyboard through the main window.
- Each day has one. The day is saved in the local database, so a restart does not repeat it.
- The one of a day replaces the one before, so Notification Center never has old numbers next to
  current ones.
- Parts with no tasks are left out. When there is nothing to say, none is sent that day.
- A task that is due and urgent counts in both parts, so the parts can add up to more than the tasks
  on the page.
- It needs the permission in Settings. macOS asks for it the first time there is something to say.
  The tasks are counted when the permission is given, however long that takes. Without it nothing is
  sent, and the page still opens. Turning it on later sends the one of that day at the next opening.
- Notifications only work in the installed application.

## The page

`VI05` in `⌘K` opens it at any time, and sends no notification. "Priorities", "late", "due", "today",
"tomorrow" and "urgent" find it.

- It has the open tasks that are late, due today, due tomorrow or urgent, with any due date or none.
  Each one is there once.
- The backlog and inactive tasks are included, like in the Due pages. Finished tasks are not.
- Opening it from the notification or `⌘K` clears its filters and its search, and expands its
  groups, so none of them hides a task. It keeps its layout.
- A task created there is due today.
- It cannot be saved as a view, because the filters of a view cannot say "due or urgent".
