# Focus list

One markdown text for what the person is focusing on right now. It opens above every application,
in the top right corner of the display with the mouse, ready to type.

| Action                                | How                                                 |
| ------------------------------------- | --------------------------------------------------- |
| Open or close it from any application | `⌃⇧Space`                                           |
| Open it from nx-todo                  | `FO00` in `⌘K`                                      |
| Open it with the mouse                | "Focus list" in the top bar or in the menu bar icon |
| Close it                              | `Esc`, the × or the shortcut                        |
| Tag a task                            | `@`, then type its name or its code                 |
| Open the tagged task of the line      | `⌘Enter`, or click the task                         |
| Make a checklist, check an item       | `⌘⇧Enter`                                           |
| Insert a block                        | `/`                                                 |

The shortcut is changed in Settings, General. How the window behaves is in
`features/preferences/docs/global-shortcuts.md`, and what the text can hold is in
`features/editor/docs/editor.md`.

The text saves half a second after the last change and when the window closes. It is in the
database, so it is there after a restart and in the backups. It never leaves the Mac. The first
time it opens after a start, the cursor is at the end of the text. After that, it stays where it was.

"Focus list" in the top bar and in the menu bar icon, and `FO00`, never close it. When it is already
open, they bring it to the display with the mouse and give it the keyboard.

When the text cannot be read, the window says so and offers "Try again". The editor stays closed until
the text is read, so nothing can replace it.

The window grows with the text up to 700 px, and then the text scrolls.

## Tagged tasks

The list after `@` starts with the tasks in progress, then Not started, Backlog and Inactive. Finished
tasks show only when their name is typed. It opens while typing, never on its own when the window opens. An `@` with a space after it,
or with a name that no task has, stays as text.

`⌘Enter` opens the task before the cursor, or the first one of the line when there is none before.
The bottom of the window shows this key only on a line with a task that can open.

A tagged task shows its current status and title, so a change on the board shows here. A finished
task is crossed out. Checking an item of the list does not change the task. A deleted task keeps
the title it had when it was tagged and does not open. Its hint says that it was deleted.

Opening a tagged task closes the focus list and shows the task in nx-todo. In the markdown, a tagged
task is a link: `[Title](nx-todo:task/<id>)`. Tasks can be tagged only here, because descriptions
can be sent to other applications, where that link opens nothing.
