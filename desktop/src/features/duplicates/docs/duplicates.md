# Duplicates

The same work is one task, and people decide what is the same.

## By itself

Two rules join tasks after a sync. Both are in Integrations and can be turned off.

- **Same issue:** an issue, and the worktrees and pull requests linked to it or that name it in
  their branch.
- **Same branch:** a worktree and a pull request of one branch of a repository, except branches that everyone
  shares, like `main`.
  When GitHub is connected, the pull request of the branch of a worktree is also attached to its
  task, even if it was never imported. See "Following a branch" in `integrations.md`.

A task with its own notes, subtasks or text is never joined into another by itself. Two like that
show "This may be a duplicate", with "Merge tasks" and "Not a duplicate".

## By hand

| Action                                              | Where                             |
| --------------------------------------------------- | --------------------------------- |
| Merge two tasks                                     | `M`, `TA14` or the menu of a task |
| Move a source to another task, or to one of its own | `TA15` or the menu of the source  |
| Add a source                                        | `A`                               |
| Remove a source                                     | The menu of the source            |

Merging keeps the text, notes, subtasks, tags and sources of both. `⌘Z` undoes a merge or a move.
Nothing changes in the other applications.

A source that someone moved, attached or kept apart stays there: the rules never move it.
