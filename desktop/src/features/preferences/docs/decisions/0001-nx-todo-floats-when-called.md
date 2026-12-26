# nx-todo floats when it is called

The shortcut opens the main window as a floating panel and then makes nx-todo the active
application. Quick capture and the focus list open the same way.

## Why

macOS does not show a normal window over the full-screen window of another application. It moves
the person to another Space instead. A panel that does not activate its application opens over
it. Once the panel is there, nx-todo can become active without leaving the Space.

nx-todo has to be active because the keys of the Mac, such as `⌘Q` and `⌘H`, and the menu bar
belong to the active application. Without it they act on the application behind.

## Consequences

- The window is a panel only from the shortcut until it is opened another way, such as from the
  Dock. A window that is always a panel cannot use its own full screen. While it floats, the
  green button fills the display instead of starting full screen.
- When another application becomes active, the panel goes back to activating nx-todo with a
  click. Otherwise a click would give it the keyboard and leave the other application active.
- macOS does not always return to the last application when nx-todo hides. nx-todo remembers
  which one was active when the shortcut was pressed and activates it.
- Without one to remember, hiding nx-todo hides the whole application and macOS chooses. Quick
  capture, the focus list and alarms are excluded and stay visible.
