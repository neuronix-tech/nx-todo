# Global shortcuts

Three shortcuts work in any application while nx-todo is running:

| Shortcut      | Default   | Does                                                        |
| ------------- | --------- | ----------------------------------------------------------- |
| Quick capture | `⌘⇧Space` | Opens the form for a new task on the display with the mouse |
| Open nx-todo  | `⌥⇧Space` | Opens nx-todo on the display with the mouse                 |
| Focus list    | `⌃⇧Space` | Opens the focus list on the display with the mouse          |

They are changed in Settings, General.

The window that opens makes nx-todo the active application, so `⌘Q`, `⌘H` and the menu bar are
the ones of nx-todo. When it hides, the application that was active before becomes active again.
Quick capture and the focus list opened from nx-todo return to nx-todo.

## Quick capture

The form opens above every application, in the center of the display. The shortcut opens it when
it is closed and closes it when it is open, with one press, in any Space, on any display and
with any application in front.

It stays until the person closes it with `Esc`, the ×, the shortcut, or by creating the task.
Changing Space, opening Mission Control or using another application leaves it where it is, in
front. It does not slide with the desktop, because its window is in a layer above the Spaces.
macOS has no public way to do this, so `fixed_layer.rs` looks for the private functions when the
form opens. Without them, the form still opens and slides with the desktop.

After a change of Space, macOS gives the keyboard to the application of that Space. A click on
the form gives it back. The form stays as it was left for the next time.

The window always has the same size, with room for the lists below the form, so nothing moves
when a list opens. The application behind takes the clicks around the form. While a list is
open, the whole window takes them, so a click outside closes the list. The main window stays
where it is: behind the other applications, or hidden.

Creating the task shows "Task created." in the bottom right corner of the display, above every
application. See `features/messages/docs/messages.md`.

## Focus list

The focus list opens in the top right corner of the display. Everything else is like quick capture:
the shortcut opens and closes it, it stays in front in every Space until the person closes it, and
the application behind takes the clicks around it. What it holds is in
`features/focus/docs/focus-list.md`.

Both can be open at once. The one opened from the other gives the keyboard back to it when it closes.

## Opening nx-todo

The shortcut hides nx-todo only when it has the keyboard on the display with the mouse. In any
other case it brings nx-todo to that display, in front.

The window comes back as it was left: the same page, the same task, the same text. It has the
keyboard at once. It opens when it was closed, minimized, behind other windows or on another
display, over full-screen applications too, and the person stays in the same Space.

- On the display where it already was, it keeps its place and size.
- On another display, it keeps its size and goes to the center. It shrinks when it does not
  fit, and fills the display when it filled the previous one.
- When nx-todo is open on another display, the shortcut brings it to the display with the
  mouse, even when it already has the keyboard.
- When nx-todo is on the display with the mouse but another application has the keyboard, the
  shortcut brings nx-todo to the front.
- When nx-todo has the keyboard on the display with the mouse, the shortcut hides it and the
  previous application gets the keyboard.
- When nx-todo is in its own full screen on the display with the mouse, the shortcut goes to
  that Space and back. With the mouse on another display, nx-todo leaves full screen and comes
  to that display.

Only the shortcut moves the window. The Dock, the menu bar icon and notifications open it
where it was. Its place and size stay the same after a restart, on any display.

## Changing them

While Settings waits for the keys, the three shortcuts do nothing else, so pressing one of them
records it. This includes the shortcuts for actions inside nx-todo. Keys that another shortcut of
nx-todo uses are refused, and everything stays as it was.

When a chosen shortcut already uses the default keys of another one that nobody changed, the other one
gets the first default keys that are free.

macOS does not say when another application uses the same keys. Both applications then react to
them, and the person has to choose other keys.
