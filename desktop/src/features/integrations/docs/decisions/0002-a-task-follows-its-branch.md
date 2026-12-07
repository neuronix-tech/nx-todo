# 0002 A task follows its branch

## Problem

A task with a worktree says what the agent does, but not what happens to the code after it leaves
the Mac: whether a pull request was opened, whether its checks pass, whether someone reviewed it,
whether it was merged. People open GitHub to find out, which is the trip nx-todo exists to save.

The pull request was only on the task when GitHub imported it: when it was yours or asked for your
review, and its repository was chosen. A pull request in another repository, or opened by someone
else on your branch, was never followed.

## Decision

A task follows the branch of its sources. When a source has a branch in a GitHub repository, the
newest pull request of that branch is attached to the task as a GitHub source.

- The worktree says where its code lives. Orca gives the remote of each repository, and the
  worktree keeps it in `remote`, like `github.com/acme/app`. Any integration that knows a branch and
  its remote can fill the same two fields, and its tasks follow their branch with no other change.
- GitHub asks for all the branches in one request, during its own sync. Nothing waits for it.
- The pull request carries its checks, its review and its conflicts. The interface turns them into
  the icon GitHub uses for its stage and one mark for what needs attention, so a card answers
  "what happened" without opening anything.
- It is gated by the "Same branch" rule, because it is the same idea: a worktree and a pull request
  of one branch are one task.

## Consequences

- The pull request is an ordinary source. `GH07`, `GH08` and `GH11` work on it, it shows on the
  task page, and its status moves the task, like any imported pull request.
- Deleting the task closes the pull request when it is yours, and is blocked with a reason when
  someone else opened it, as decision 0001 says. The warning lists it before anything happens.
- A branch with no pull request is asked again every 2 minutes. The request is one call for all of
  them, so it stays cheap.
- A repository that GitHub cannot read only leaves its branches without a pull request.

## Alternatives not chosen

- Showing the pull request inside the worktree mark. It would hide a real item behind another one:
  no actions, no comments, and nothing for Linear or later integrations to share.
- Asking Orca for the pull request. Orca's command line does not give it, and nx-todo would depend
  on what Orca shows instead of on GitHub.
- Importing every pull request of every chosen repository. It would add tasks nobody asked for.
