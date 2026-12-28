# Integrations

Orca, Linear and GitHub turn the items you choose into tasks and keep both sides equal. Linear is
read through Orca's connection and GitHub through the `gh` command, so none needs a key. Google
Calendar gives your tasks a time in your calendar. See "Google Calendar".

## Kinds

Every integration has one kind or both. Its card in Integrations shows them as a badge with one
of three variants: "Items", "Property" or "Items/Property". Every badge has the same hint, which
lists both kinds with their meaning, so the difference is always visible.

| Kind     | What the task gets                                               | Where it shows on a task | Integrations               |
| -------- | ---------------------------------------------------------------- | ------------------------ | -------------------------- |
| Items    | Things to open and work in: an issue, a worktree, a chat, a file | The "Apps" section       | Orca, Linear, GitHub, Link |
| Property | A value of the task that the app keeps, like when it's scheduled | A row in its properties  | Google Calendar            |

- An integration declares its kinds with `kinds` in `Integration`. Items is the default.
- `is_property` in `Integration` says whether one of its items is a Property. By default only the
  items of an integration that is only Property are. An integration with both kinds decides it
  for each item.
- To choose the kind of a new integration, ask: does it give the task things to open, or a value
  of the task? Things to open are Items. A value is Property, and it gets its own row in the
  properties of a task.
- An integration whose second job is small takes only the kind of its main job. Linear syncs a
  due date, but its main job is the issue, so it is Items. An integration with two real jobs, like
  pages to open and a value of the task, has both kinds and the badge "Items/Property".
- An integration that fits neither is a new kind. Add it to this table with its badge label, and
  decide where it shows on a task, before building it.
- Items are attached with `A` and searched inside the app. A Property is set from its row, its
  shortcut or its transaction, and is never searched or attached.
- A Property item is not an app of the task: it does not show under "Apps", does not count in
  the app filters, the sidebar or "No app", and `O`, `⌘Enter` and "Move to another task" skip it.
  It is still an item of the task, so deleting or merging the task acts on it too.
- A Property integration declares one action with a time, or another value, to change it, and one
  without a value that removes it. Its row uses them.
- On a task the word is "Apps". "Source" is only for projects, where it means where their tasks
  are imported from.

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

Google Calendar imports nothing. The events linked to tasks are checked every 2 minutes.

Each external status matches a status here, or is not imported. Orca does not share the
names of custom columns, so they can be named in its settings.

A custom column of Orca is not imported until someone matches it to a status. A column for worktrees
that are kept but not worked on, like the main ones that Orca cannot delete, matches Inactive. The
column decides, so a main worktree in "In progress" is a task in progress.

The same work is one task, whatever comes first. See `duplicates.md`.

## Following a branch

A task with a branch in a GitHub repository gets the pull request of that branch, by itself. Today
that is a task with an Orca worktree: Orca says which repository the worktree belongs to, and
GitHub is asked every 2 minutes, or with `⌘R`, for the newest pull request of its branch.

- The pull request is attached as one more source of the task. It is a real GitHub item: its
  actions, details and comments work, and the task moves when it is merged or closed.
- It needs GitHub connected and the "Same branch" rule on. Shared branches, like `main`, are never
  followed.
- A pull request that is already in another task stays there. One removed from a task by hand
  does not come back.
- While its pull request is open, a branch is not asked again. After it closes, a newer pull
  request of the same branch is attached too.
- A worktree that changes branch starts new work. The pull request of its previous branch, in the
  same repository, and the Linear issue that branch named leave the task, and the activity says
  so. The new branch's pull request and issue are attached as usual. Going back to the previous
  branch brings its items back.
- When the task was imported from that pull request or issue, the task keeps it, and the worktree
  moves to a task of its own.
- Items attached by hand stay. A worktree without a branch, during a rebase for example, keeps
  everything.

A pull request shows the icon GitHub uses for its stage, green when open, violet when merged and
red when closed, and a mark for what needs attention: failing checks, conflicts, a review. Orca
worktrees show the Orca logo and what their agent does. Every icon and when it shows is in
`resources/docs/status-marks.md`.

Why it works this way is in `decisions/0002-a-task-follows-its-branch.md` and
`decisions/0003-a-new-branch-is-new-work.md`.

## Syncing now

`⌘R`, or `IN02` in `⌘K`, syncs every connected app at once: it sends the changes that wait, reads
each app and reloads what the screen shows. It works from any page, also while typing.

The right side of the top bar shows the state of all apps together. In a narrow window it gets
shorter, down to its icon:

| State            | What it shows                                                        |
| ---------------- | -------------------------------------------------------------------- |
| Syncing          | "Syncing..." with a wave of amber squares                            |
| Everything is up | "Synced 2 minutes ago", counted from the app that synced longest ago |
| An app failed    | "Linear could not sync" in red. The hint shows the error.            |

Clicking it syncs too. Pressing `⌘R` again while a sync runs does nothing more. A failed sync also
shows a message with the error. Without a connected app, the top bar has no state, and `⌘R` reloads
the tasks and says that there was nothing to sync.

## Changes

| Change                                            | Result                                                                  |
| ------------------------------------------------- | ----------------------------------------------------------------------- |
| The item moves in its application                 | The task moves                                                          |
| The task moves                                    | The worktree or issue moves, when that direction is on                  |
| The priority, due date or labels change in Linear | The task takes them                                                     |
| The description changes in Linear or GitHub       | The task takes it, unless it was edited here                            |
| The main item of the task is renamed              | The task takes the new name, when that direction is on                  |
| A worktree of the main work is renamed            | The task takes the new name, when that direction is on                  |
| The task is renamed                               | The worktrees of the main work take the name, when that direction is on |
| A pull request is merged or closed                | The task moves                                                          |
| A pull request is opened for the branch of a task | It is attached to that task                                             |
| A worktree changes branch                         | The items of its previous branch leave the task                         |
| A worktree is deleted                             | It stays as "Worktree deleted". See below                               |

### Items that disappear

An item that its app stops listing is checked twice before nx-todo believes it. Then it stays on the
task as a mark, like "Worktree deleted", without actions. It no longer counts as an app of
the task. If it comes back with the same branch, it is live again. An empty answer from an app
removes nothing.

A deleted worktree also says something about the work:

| What the task has                                                          | Result                                                 |
| -------------------------------------------------------------------------- | ------------------------------------------------------ |
| Every worktree deleted, a merged pull request, none open and no open issue | Finished. The task moves to Done                       |
| The same, with a linked issue still open                                   | It stays, with the mark                                |
| Every worktree deleted, with a pull request open                           | It stays. Review is still going on                     |
| Every worktree deleted, with its pull requests closed and none merged      | It stays, with the mark                                |
| Every worktree deleted, without a pull request, with text or other links   | It stays, with the mark                                |
| Every worktree deleted and nothing else                                    | It is deleted, when "Delete tasks automatically" is on |
| A worktree is still there                                                  | Nothing changes                                        |

- A merge alone never finishes a task. Deleting the worktree is what people do when they are done, so
  both together are enough.
- "Move finished tasks to Done", in the Orca settings, starts on. When it is off, the task stays where it is.
- The move shows a message with Undo, and the activity says why. The task counts as finished since the
  worktree was deleted.
- An issue counts only while its app is connected.
- Reopening the task wins. The rule waits for something new to happen.
- Deleting a worktree from nx-todo follows the same rule.

nx-todo never writes its own conclusion on a task. The card shows the facts, a merged pull request and
a deleted worktree, and the person decides.

Tasks whose worktree was deleted before this rule existed are never moved by it. The top bar says how
many are merged with a deleted worktree. "Review", or `TA24`, opens them all selected, and `⌘Enter` marks them done.

Each integration says with `work_state` what an item means for the work. The rule is in
`services/judge_work.rs` and knows no app by name.

### Names

Items that are the same work count as one: a worktree, the pull request of its branch and the
Linear issue it links to. The main work of a task is its only one. When there are more, it is the
one with the item from the app the task came from, and a task created here with more than one has
none. Links count; calendar events do not.

The main item is the item of the main work from the app the task came from, or the first one
attached. Its name is the task's name. A worktree of the main work follows the task both ways,
because nx-todo renames worktrees. Linear issues and pull requests are never renamed from here. The activity of the task says who
renamed it and to what.

| Task came from | Its issue is renamed in Linear | Its worktree is renamed in Orca | It is renamed here   |
| -------------- | ------------------------------ | ------------------------------- | -------------------- |
| Orca           | Nothing changes                | The task follows                | The worktree follows |
| Linear         | The task and worktree follow   | The task follows                | The worktree follows |

"nx-todo → Linear" starts off, because a team sees
those changes. Changes to send are saved first and retried up to ten times.

## Attaching

`A` on a task shows the connected applications. After choosing one, people search inside it:
first what is theirs, then everything else. Pasting a link attaches it at once. "Link" is an
integration that is always ready, for pages, files, folders and chats.

## What can be done with an item

| Item                  | Actions                                                                              |
| --------------------- | ------------------------------------------------------------------------------------ |
| Linear issue          | `LI04` Status, `LI05` Priority, `LI06` Due date, `LI07` Comment, `LI08` Delete issue |
| Orca worktree         | `OR04` Column, `OR05` Comment, `OR06` Delete worktree                                |
| GitHub pull request   | `GH07` Comment, `GH08` Approve, `GH11` Close                                         |
| Google Calendar event | `GC04` Change time, `GC05` Delete event. On a task, its row in the properties        |

They are on the task page, in `⌘K` with their code, and as steps of an automation. Each
integration declares its own, and those of a disconnected one disappear. The task page also
shows the details and comments of the item, updated every 30 seconds.

## Creating

A worktree in Orca and an issue in Linear can be created from a task, already linked:

- in the new task form, with "Apps" or `⌘⇧A`, together with the task,
- in "Apps" on a task (`A`), and with "New worktree" and "New issue" on its page,
- with `OR01` and `LI01` in `⌘K`, and as automation steps.

The first screen of "Apps" lists the likely places under "Create a new one", and typing finds any
of them. Each repository shows its logo from Orca, the same one its projects show, or a folder in
its colour when it has none. The likely place is the repository or team that is a source of the
task's project, then the last three places used, the most recent first. `OR01`, `LI01` and the
buttons on the task page list them in that order, so `Enter` picks the likely one.

A worktree is created as Orca creates it: its name is the task's title, its branch follows Orca's
settings, and the repository's setup script runs as that repository says. When the task has a
Linear issue, the worktree is linked to it. The task moves to the status of the worktree's column.

A message says what is being created. When it is ready, "Open" in the message opens the new item:
the worktree in Orca, or the issue in Linear. A refusal from the application is an error message,
and the task stays without the item.

## Google Calendar

Turning Google Calendar on opens Google's sign-in in the browser. After "Allow", nx-todo comes
back to the front and says it is connected. "Cancel" in the waiting message, or "Cancel" on
Google's page, stops it. The sign-in stays in the Mac's Keychain. Turning it off signs out and
deletes nothing in the calendar.

A task has one time in the calendar, shown as "Scheduled" in its properties and as a clock next to
its due date on the card. `⇧C` on a task, `GC01` in `⌘K`, or "Schedule" in its properties asks
when. On a task that is already scheduled, the same keys change its time and keep its length.

| Answer                         | Event                                                               |
| ------------------------------ | ------------------------------------------------------------------- |
| `Enter`                        | The next free hour between 9 AM and 6 PM, today or on the next days |
| The second and third choices   | The first free hour on the due date, and tomorrow                   |
| The last choice                | All day on the due date, or today, without blocking time            |
| "fri 3pm", "tomorrow 10:30"    | That time, for one hour                                             |
| "dec 15 9am 2h", "mon for 30m" | That length. A day without a time takes its first free hour         |
| "all day"                      | All day                                                             |

A typed time that overlaps another event says so before `Enter`. A bare hour from 1 to 7 is
afternoon. Free hours come from the busy times of the main calendar, read every minute.

The event goes to the main calendar with the title of the task. The × next to the time removes it
from the calendar at once and offers Undo, which creates it again at the same time. `GC04` and
`GC05` do the same from `⌘K`. Moving it in Google Calendar shows here at the next sync. An event
deleted there leaves the mark "Event deleted" after two syncs, and the task stays.

### The Google client ID

Google signs in only apps registered in a Google Cloud project. nx-todo reads its client ID and
secret from `NX_TODO_GOOGLE_CLIENT_ID` and `NX_TODO_GOOGLE_CLIENT_SECRET`, first when it starts and
then from the values built in. `desktop/.env.example` lists them.

- `npm run dev` reads them from `desktop/.env.local`, which git ignores. Copy `.env.example` to
  start it.
- The "Release" workflow builds them in from the repository secrets of the same names, and stops
  before building when one is missing.
- `npm run build` on a Mac builds in the ones it finds in its environment.

Without them, turning Google Calendar on says that this copy has no client ID.

To create one: in Google Cloud, create a project, enable the Google Calendar API, set up the OAuth
consent screen with the scopes `calendar.events` and `calendar.readonly`, and create an OAuth
client of type "Desktop app". While the app is in testing, only the test users added there can
sign in. Why it works this way is in `decisions/0002-google-sign-in-on-the-mac.md`.

## Deleting a task and its items

Deleting a task deletes its items in their applications with the same press. Each integration
says, with `check_item`, what happens to an item: it is closed with one of its actions, it blocks
the deletion with a reason, or only its link is removed.

| Item                  | Closed with            | Blocks when                           |
| --------------------- | ---------------------- | ------------------------------------- |
| Orca worktree         | `OR06` Delete worktree | It has changes that are not committed |
| Linear issue          | `LI08` Delete issue    | There is no Linear API key            |
| GitHub pull request   | `GH11` Close           | Someone else opened it                |
| Google Calendar event | `GC05` Delete event    | Someone else organizes it             |

- Only the link is removed for links, items already closed, events that already happened, the main folder of a repository,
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

### Deleting only the worktrees

Marking tasks as done offers to delete their worktrees and nothing else. A worktree is an item whose
`work_state` is `Working`, so the rule names no application. The same `check_item` says whether it can
be deleted, and the same action deletes it.

- Unlike deleting a task, a worktree that blocks does not stop the others.
- An item that would only lose its link, like the main folder of a repository, is left out.
- Syncing waits while each worktree is deleted, so it never sees one half done.

What the person sees is in `features/tasks/docs/tasks.md`.

## Detaching and projects

Detaching an item does not change it in its application. nx-todo stops following it until it is
attached again. How projects get their tasks is in `projects/docs/projects.md`.
