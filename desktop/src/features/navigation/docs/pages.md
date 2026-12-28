# Pages

The sidebar only has pages. Filters and search are inside each page.

| Section                        | Pages                                                           |
| ------------------------------ | --------------------------------------------------------------- |
| Tasks                          | Tasks, and one for each status                                  |
| Due                            | Late, Today, Soon and Next 7 days                               |
| Saved views                    | The filters someone saved                                       |
| Priority, Tags, Apps, Projects | One for each                                                    |
| Below                          | Projects, Views, Automations, Integrations, Alarms and Settings |

A task belongs to the apps it is linked to. Attaching or removing an item moves it between
their pages, and a task with nothing attached is in "No app".

## Tabs

| Tab       | Shows                       | Key |
| --------- | --------------------------- | --- |
| Active    | Not started and In progress | `1` |
| Backlog   | The backlog                 | `2` |
| Inactive  | What exists but is not work | `3` |
| All tasks | Every category              | `4` |

Tasks and each project, tag, priority and app page have them. Pages that already choose the status, the
Due pages, the daily priorities and saved views do not. Active is the first one shown, and each page remembers its last tab.
Each tab of a page keeps its own layout and filters, so changing Backlog to a list leaves Active
and All tasks as they were. The numbers of the sidebar count what each
page shows, with its tab.

"Merged, worktree deleted" is a page without a place in the sidebar. `TA24` opens it with its tasks selected.
What it means is in `features/integrations/docs/integrations.md`.

"Daily priorities" is another page without a place in the sidebar. `VI05` and the notification of each day open
it. What it shows is in `features/daily-priorities/docs/daily-priorities.md`.

## Moving between pages

Only one page is open at a time. A task created in a page takes what that page is about: its
status, priority, tag, project or today's date.

A page has no title. Its first row has the search and the actions, and the breadcrumbs when it is
inside another page. A list of tasks has a second row for what is shown: the tabs on the left, and
the filter and the layout on the right. Nothing opens in a sheet from the side.

The bar on top has the name, the button that hides the sidebar and the arrows to go back and
forward. Its actions are together on the right, after the only line that divides the bar: "Focus
list", the state of the apps, the merged tasks to review and the update that waits. An action has no
border of its own, so it does not look like a tab. The space on the left is free for tabs.

- `⌘F` searches the open page. `⌘K` finds anything.
- `F` filters. With the keyboard it closes after one filter, with the mouse it stays open.
- Each list remembers its own tab, layout, filters and collapsed groups. They are in the
  database, so they stay after closing the application and are in the backups.
- Every page remembers where it was scrolled: each tab and layout of a list, each board column and
  calendar day, each task page and each other page. Coming back shows the same place. A key or a
  click while it returns there stops it. Scroll positions last until the application closes.
- The order of tasks is the same in every page and only changes by moving them. See
  `features/tasks/docs/tasks.md`.
- `⌘1` to `⌘7` go to a page, `Esc` goes up one level, `⌘←` and `⌘→` go back and forward. In a text field they move the cursor instead.
- The keys listed in Settings can be changed there. Keys someone chose for an action win over the same
  keys that come with another one, which then needs other keys.
- `[` hides the sidebar and `⌘⌥P` collapses its sections.
