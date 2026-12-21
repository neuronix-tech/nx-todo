# Attached items

A task can have any number of items from your applications. Clicking one opens the real thing: a worktree in
Orca, an issue in Linear, a pull request, a chat in WhatsApp, a folder in Finder.

One that was deleted in its application stays with a dashed red outline and does not open, so the task keeps
saying that it existed. "Remove from task" takes it away.

Each one shows its app, or its stage, and what is happening with it. Every icon, colour and mark
is in `status-marks.md`.

`A`, "Apps" in the properties of a task, or "Apps" while creating it, attaches one that exists
or creates one, and removes what is attached. See `integrations.md`. With the "Link" integration, or pasting at once:

| Pasted                                         | Becomes                                                      |
| ---------------------------------------------- | ------------------------------------------------------------ |
| A web address                                  | The service it belongs to, or a web page                     |
| An issue in Linear or a pull request in GitHub | That item, kept up to date when the application is connected |
| A phone number                                 | A WhatsApp chat                                              |
| A path like `~/Documents`                      | A folder or a file                                           |
| `app://something`                              | Whatever application opens it                                |

A worktree, an issue or a pull request belongs to one task at a time. Attaching one that
already has its own imported task moves it and removes that task.
