# Messages above other applications

Quick capture closes when the task is created, so its messages show in a window of their own: in the
bottom right corner of the display with the mouse, with the look of the messages in the main window.

- "Task created.", with "Open", which opens the task in the main window.
- "Alarm set.", with "Undo", behind the first one.
- What could not be done, like an item that could not be created in an app. It stays until it is closed.

The window is above every application, in every Space and over full-screen applications, and does
not move with the desktop. It uses the same layer as quick capture, described in
`features/preferences/docs/global-shortcuts.md`.

It never takes the keyboard. The application behind takes the clicks around the messages. A message
leaves on its own after a few seconds and stays while the mouse is over it. The window hides
when no message is left.

## How it works

The quick capture window owns the messages, because it knows what "Open" and "Undo" do. It sends each
one to the `messages` window with an event and keeps the action. The `messages` window shows it and
answers when its button is pressed or it closes.

macOS does not tell a window without the keyboard that the mouse is over it. `panel_clicks.rs`
follows the mouse to decide who takes the clicks, and tells the page.
