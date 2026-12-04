# Integrations

Orca and Linear turn their items into tasks and keep both sides equal. Linear is read
through Orca's own connection, so neither needs a key.

## What becomes a task

- **Orca:** each worktree on the board, except those of bots. Checked every 5 seconds.
- **Linear:** each open issue assigned to you. Checked every minute.

Each Orca column and Linear status matches a status here. Backlog, triage and custom
Orca columns are not imported until they are given one.

A worktree linked to an issue shares one task with it.

## Changes

| Change | Result |
| --- | --- |
| The item moves in its application | The task moves |
| The task moves | The item moves, when that direction is on |
| The priority or due date changes in Linear | The task takes it |
| A worktree is deleted | Its task is deleted, unless it has notes, subtasks or other links |

"nx-todo → Linear" starts off, because a team sees those changes.

Changes to send are saved first and retried up to ten times. While one is waiting, the
status read from that application is ignored.

## Detaching

Detaching a link from a task does not change the original. If the item still belongs on
the board, the next check creates a task for it. Deleting the task does not.
