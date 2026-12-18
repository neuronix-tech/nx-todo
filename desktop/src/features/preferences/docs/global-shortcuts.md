# Global shortcuts

Two shortcuts work in any application while nx-todo is running:

| Shortcut      | Default   | Does                                                        |
| ------------- | --------- | ----------------------------------------------------------- |
| Quick capture | `⌘⇧Space` | Opens the form for a new task on the display with the mouse |
| Open nx-todo  | `⌥⇧Space` | Opens nx-todo on the display with the mouse                 |

Both are changed in Settings, General, and both follow one rule. The shortcut hides its window
only when the window has the keyboard on the display with the mouse. In any other case it brings
the window to that display, in front.

The window that opens makes nx-todo the active application, so `⌘Q`, `⌘H` and the menu bar are
the ones of nx-todo. When it hides, the application that was active before becomes active again.
Quick capture opened from nx-todo returns to nx-todo.

## Quick capture

The form opens above every application, in the center of the display. When it is open on another
display, it moves with its text and the cursor where they were. A click outside the form hides
it. What was written stays for the next time. The main window stays where it is: behind the other
applications, or hidden.

## Opening nx-todo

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

While Settings waits for the keys, the two shortcuts do nothing else, so pressing one of them
records it. This includes the shortcuts for actions inside nx-todo. Keys that another shortcut of
nx-todo uses are refused, and everything stays as it was.

When quick capture already uses `⌥⇧Space` and nobody chose keys for opening nx-todo, opening
nx-todo gets `⌘⇧Space`.

macOS does not say when another application uses the same keys. Both applications then react to
them, and the person has to choose other keys.
