# Integrations

Orca, Linear and GitHub turn the items you choose into tasks and keep both sides equal. Linear is
read through Orca's connection and GitHub through the `gh` command, so none needs a key.

## Adding items

Connecting an application adds nothing. It opens the page of that application, where
"Sync now" lists its projects, teams or repositories. None is chosen at first, and nothing
from the others is ever added or suggested. A chosen one shows its new items, and each can be
unchecked. The summary says what would be added, which projects would be created, what is
left out and what changes on the other side. `⌘Enter` adds it.

Later items of what was chosen wait there too, and the integration shows how many. "Add new
ones automatically" starts off. When it is on, only items that arrive later are added:
connecting again, choosing a project, or changing a setting or a status, leaves what exists
waiting for review. "Create projects" starts off too, so added tasks have no project.

"Added tasks" removes the tasks that nobody changed, from one project or from all, after
saving a backup. Tasks that were moved, planned, tagged or written in stay. Imported projects
left empty are deleted, unless a view or an automation uses them.

From search, `OR10`, `LI10` and `GH10` add a project, `03` adds everything new from the chosen
ones and `09` removes.

## What can become a task

| Application | Items                                             | Checked every |
| ----------- | ------------------------------------------------- | ------------- |
| Orca        | Worktrees on the board, except those of bots      | 5 seconds     |
| Linear      | Open issues assigned to you                       | Minute        |
| GitHub      | Open pull requests that you opened or must review | 2 minutes     |

Each external status matches a status here, or is not imported. Orca does not share the
names of custom columns, so they can be named in its settings.

The same work is one task, whatever comes first. "Sources" in the task lists every place it is in.

- A worktree or pull request belongs to the issue it is linked to or that its branch names.
- A worktree and a pull request with the same branch are the same work, except for branches
  that everyone shares, like `main`.
- Two tasks that turn out to be the same are joined after a sync. One with its own notes,
  subtasks or text is never replaced, so two like that stay apart.

## Changes

| Change                                            | Result                                                                   |
| ------------------------------------------------- | ------------------------------------------------------------------------ |
| The item moves in its application                 | The task moves                                                           |
| The task moves                                    | The worktree or issue moves, when that direction is on                   |
| The priority, due date or labels change in Linear | The task takes them                                                      |
| The description changes in Linear or GitHub       | The task takes it, unless it was edited here                             |
| A pull request is merged or closed                | The task moves                                                           |
| A worktree is deleted                             | Its task is deleted, unless it has its own text, subtasks or other links |

"nx-todo → Linear" starts off, because a team sees
those changes. Changes to send are saved first and retried up to ten times.

## Attaching

`A` on a task shows the connected applications. After choosing one, people search inside it:
first what is theirs, then everything else. Pasting a link attaches it at once. "Link" is an
integration that is always ready, for pages, files, folders and chats.

## What can be done with an item

| Item                | Actions                                                         |
| ------------------- | --------------------------------------------------------------- |
| Linear issue        | `LI04` Status, `LI05` Priority, `LI06` Due date, `LI07` Comment |
| Orca worktree       | `OR04` Column, `OR05` Comment                                   |
| GitHub pull request | `GH07` Comment, `GH08` Approve                                  |

They are on the task page, in `⌘K` with their code, and as steps of an automation. Each
integration declares its own, and those of a disconnected one disappear. The task page also
shows the details and comments of the item, updated every 30 seconds.

## Creating

"New worktree" and "New issue" in a task create them in Orca and Linear, already linked.

## Detaching and projects

A detached item does not come back until it is attached again. A project can be renamed or
merged into another, and what is imported for it keeps following it.
