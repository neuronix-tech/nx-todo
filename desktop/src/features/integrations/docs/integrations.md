# Integrations

Orca, Linear and GitHub turn the items you choose into tasks and keep both sides equal. Linear is
read through Orca's connection and GitHub through the `gh` command, so none needs a key.

## Adding items

Connecting an application adds nothing. It opens the page of that application, where
"Sync now" lists its projects, teams or repositories with their logos, and "All" at the top to
choose or leave out every one. The list shows first and the logos follow, kept on the Mac. None is chosen at first, and nothing from the others is ever added or suggested. A
chosen one shows its new items, and each can be unchecked. The summary says what would be added,
what is left out and what changes on the other side. `⌘Enter` adds it.

Choosing one links it to its project here: the one with the same name or repository, or a new
one named after it. This happens even when it has nothing new to add, so a repository with only
its main branch still has its project. Its menu moves it to another project or to none.

Later items of what was chosen wait there too, and the integration shows how many. "Add new
ones automatically" starts off. When it is on, only items that arrive later are added:
connecting again, choosing a project, or changing a setting or a status, leaves what exists
waiting for review.

Unchecking a project stops new items from it. Its tasks stay, linked and updated, and a message
says so. Disconnecting an application stops all its updates, and its tasks keep their links.

"Delete imported tasks" removes the tasks that nobody changed, from one project or from all, after
saving a backup, and stops importing from them. Nothing changes in the application. Tasks that were renamed, moved, planned, tagged or written in stay. Imported projects
left empty are deleted, unless a view, an automation or a source of another application uses them.

From search, `OR10`, `LI10` and `GH10` add a project, `12` adds all the ones not chosen yet, `03`
adds everything new from the chosen ones and `09` removes.

## What can become a task

| Application | Items                                             | Checked every |
| ----------- | ------------------------------------------------- | ------------- |
| Orca        | Worktrees on the board, except those of bots      | 5 seconds     |
| Linear      | Open issues assigned to you                       | Minute        |
| GitHub      | Open pull requests that you opened or must review | 2 minutes     |

Each external status matches a status here, or is not imported. Orca does not share the
names of custom columns, so they can be named in its settings.

The same work is one task, whatever comes first. See `duplicates.md`.

## Following a branch

A task with a branch in a GitHub repository gets the pull request of that branch, by itself. Today
that is a task with an Orca worktree: Orca says which repository the worktree belongs to, and
GitHub is asked every 2 minutes, or with `⌘R`, for the newest pull request of its branch.

- The pull request is attached as one more source of the task. It is a real GitHub item: its
  actions, details and comments work, and the task moves when it is merged or closed.
- It needs GitHub connected and the "Same branch" rule on. Shared branches, like `main`, are never
  followed.
- A pull request that is already in another task stays there. One removed from a task does not
  come back.
- While its pull request is open, a branch is not asked again. After it closes, a newer pull
  request of the same branch is attached too.

A pull request shows the icon GitHub uses for its stage, green when open, violet when merged and
red when closed, and a mark for what needs attention: failing checks, conflicts, a review. Orca
worktrees show the Orca logo and what their agent does. Every icon and when it shows is in
`resources/docs/status-marks.md`.

Why it works this way is in `decisions/0002-a-task-follows-its-branch.md`.

## Syncing now

`⌘R`, or `IN02` in `⌘K`, syncs every connected app at once: it sends the changes that wait, reads
each app and reloads what the screen shows. It works from any page, also while typing.

The right end of the top bar shows the state of all apps together:

| State            | What it shows                                                        |
| ---------------- | -------------------------------------------------------------------- |
| Syncing          | "Syncing..." with a wave of amber squares                            |
| Everything is up | "Synced 2 minutes ago", counted from the app that synced longest ago |
| An app failed    | "Linear could not sync" in red. The hint shows the error.            |

Clicking it syncs too. Pressing `⌘R` again while a sync runs does nothing more. A failed sync also
shows a message with the error. Without a connected app, the top bar shows nothing, and `⌘R` reloads
the tasks and says that there was nothing to sync.

## Changes

| Change                                            | Result                                                                   |
| ------------------------------------------------- | ------------------------------------------------------------------------ |
| The item moves in its application                 | The task moves                                                           |
| The task moves                                    | The worktree or issue moves, when that direction is on                   |
| The priority, due date or labels change in Linear | The task takes them                                                      |
| The description changes in Linear or GitHub       | The task takes it, unless it was edited here                             |
| A pull request is merged or closed                | The task moves                                                           |
| A pull request is opened for the branch of a task | It is attached to that task                                              |
| A worktree is deleted                             | Its task is deleted, unless it has its own text, subtasks or other links |

"nx-todo → Linear" starts off, because a team sees
those changes. Changes to send are saved first and retried up to ten times.

## Attaching

`A` on a task shows the connected applications. After choosing one, people search inside it:
first what is theirs, then everything else. Pasting a link attaches it at once. "Link" is an
integration that is always ready, for pages, files, folders and chats.

## What can be done with an item

| Item                | Actions                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| Linear issue        | `LI04` Status, `LI05` Priority, `LI06` Due date, `LI07` Comment, `LI08` Delete issue |
| Orca worktree       | `OR04` Column, `OR05` Comment, `OR06` Delete worktree                                |
| GitHub pull request | `GH07` Comment, `GH08` Approve, `GH11` Close                                         |

They are on the task page, in `⌘K` with their code, and as steps of an automation. Each
integration declares its own, and those of a disconnected one disappear. The task page also
shows the details and comments of the item, updated every 30 seconds.

## Creating

"New worktree" and "New issue" in a task create them in Orca and Linear, already linked.

## Deleting a task and its items

Deleting a task deletes its items in their applications with the same press. Each integration
says, with `check_item`, what happens to an item: it is closed with one of its actions, it blocks
the deletion with a reason, or only its link is removed.

| Item                | Closed with            | Blocks when                           |
| ------------------- | ---------------------- | ------------------------------------- |
| Orca worktree       | `OR06` Delete worktree | It has changes that are not committed |
| Linear issue        | `LI08` Delete issue    | There is no Linear API key            |
| GitHub pull request | `GH11` Close           | Someone else opened it                |

- Only the link is removed for links, items already closed, the main folder of a repository,
  Orca folders and items of a disconnected application.
- An item that cannot be checked blocks the deletion, so nothing is deleted on a guess.
- If an application fails midway, the task stays with the items that are still open, and the
  message names the ones already done.
- `OR06` keeps the branch. `LI08` needs a Linear API key, saved on the Linear page; the key stays
  in the Mac's Keychain and nx-todo checks it with Linear before saving it. Linear keeps deleted
  issues for 30 days in Recently deleted.
- The warning also has a button for each item that can be closed, to close only that one.
- An item that blocks has a button that fixes it, declared with its state: it opens the item in its
  application, opens the settings of the integration, or removes the item from the task.
- An action that deletes an item also removes its link from the task.

Why it works this way is in `decisions/0001-a-task-and-its-items-go-together.md`.

## Detaching and projects

Detaching an item does not change it in its application. nx-todo stops following it until it is
attached again. How projects get their tasks is in `projects/docs/projects.md`.
