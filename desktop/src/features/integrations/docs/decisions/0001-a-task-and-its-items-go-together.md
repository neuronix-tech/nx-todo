# 0001 A task and its items go together

## Problem

A task links to items in other applications: a worktree, an issue, a pull request. If deleting
the task left the item open in its application, the two would disagree. The item would be open
there and missing here, and nothing would show it. Over time that is work nobody tracks.

## Decision

Every open item nx-todo tracks has a task. Deleting a task deletes its items in their
applications, with the same press.

- Every integration implements `check_item` in `Integration`. For each item it says one of three
  things: which of its own actions closes it, why it cannot be closed from nx-todo and what fixes
  that, or that only its link is removed. It has no default, so an integration cannot be added without it.
- The actions that close items are ordinary item actions in `list_actions`, with their own codes.
  The delete warning, the task page, `⌘K` and automations use the same ones.
- The warning lists every item and what happens to it before anything is deleted. If one item
  cannot be closed, nothing is deleted. Each item that can be closed also has its own button, to
  close only that one and keep the task.
- nx-todo never decides for the person. It deletes or closes for real, or explains why it can't.
  It never moves an item to a status, like Canceled, in place of deleting it.
- An item that cannot be checked blocks the deletion, so a task is never deleted on a guess.
- The delete command checks again before it deletes, so no screen can skip the rule.

| Application     | Closed with                              | Blocks when                           |
| --------------- | ---------------------------------------- | ------------------------------------- |
| Orca            | Delete worktree, which keeps its branch  | It has changes that are not committed |
| Linear          | Delete issue                             | There is no Linear API key            |
| GitHub          | Close                                    | Someone else opened the pull request  |
| Google Calendar | Delete event, for an event still to come | Someone else organizes the event      |
| Link            | Only the link is removed                 | Never                                 |

## What nx-todo tracks

- The items linked to the tasks of a connected application, and the new items of the projects,
  teams or repositories chosen for it.
- Unchecking a project stops its new items. Its tasks stay, linked and updated, so they still
  delete their items.
- Disconnecting an application stops tracking it. Its tasks keep their links, and deleting one
  only removes the link, because nx-todo does not act in an application that is not connected.
- "Delete imported tasks" deletes the tasks of a project here and stops importing from it. Nothing
  changes in the application, because the project is no longer tracked.
- Removing an item from a task stops following that item. It is for wrong links.

## Consequences

- Deleting an issue needs a Linear API key, because Orca's Linear commands cannot delete. The key
  stays in the Mac's Keychain, and nx-todo checks it with Linear before saving it.
- If an application fails midway, the task stays with the items that are still open. What was
  already deleted is gone, and the message names it. Nothing has to be rolled back.
- Undo restores the task, not its deleted items. The warning says so. A deleted worktree keeps
  its branch, and Linear keeps deleted issues for 30 days.

## Alternatives not chosen

- Closing items without asking, then restoring them on undo. It needs workarounds where an
  application cannot delete, and a status chosen for the person.
- Refusing to delete a task until its items are deleted in each application by hand. A task with
  several items means a trip to each application, and people would uncheck projects or remove
  links to get around it, which leaves items untracked.
