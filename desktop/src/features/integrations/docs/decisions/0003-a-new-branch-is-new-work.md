# 0003 A new branch is new work

## Problem

A worktree can change branch. After a pull request is merged, people often start the next piece of
work in the same worktree. The task kept the merged pull request and the Linear issue of the
previous branch, so the card said "Merged" about work that had just started.

## Decision

When the branch of a worktree changes, the items of the previous branch leave its task.

- What leaves: GitHub pull requests of the previous branch in the same repository, and the Linear
  issue the previous branch named, through Orca's linked issue or the key in the branch name, when
  the new branch names another one.
- Only the link is removed. The items stay as they are in GitHub and Linear, and they are not
  ignored, so going back to the previous branch attaches them again.
- The task's activity records each item that left, with the reason.
- Items attached by hand stay. The person chose them, and only the person removes them.
- A worktree without a branch changes nothing. Orca reports no branch during a rebase, and items
  would leave and come back.

When the task was imported from one of those items, like a task made from the Linear issue, the
item is what the task is about. The task keeps it, and the worktree moves to a task of its own, in
the column its Orca status maps to.

## Consequences

- The check runs in the Orca sync, which already compares each worktree with what is stored.
  Nothing new is asked to Orca, GitHub or Linear.
- A task made from a worktree keeps its name and its place when it changes branch. Only its items
  change.
- An issue that left a task can be imported again by the Linear sync, as a task of its own.

## Alternatives not chosen

- Asking before anything leaves. A branch change happens in the terminal, where nx-todo cannot
  ask, and a question in the app would wait for the next time the person opens it.
- Removing the items and marking them ignored. Going back to the branch would then lose them.
- Making a new task for every new branch. A task made from a worktree is about the worktree, and
  it would lose its notes, subtasks and place on the board.
