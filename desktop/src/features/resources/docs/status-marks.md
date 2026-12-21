# Status marks

Every source of a task, on a card and on the task page, says what it is and what is happening
with it, so nobody has to open the other app to find out.

## How a source reads

A pull request with failing checks, as it shows on a card:

| Icon                                               | Name   | Mark                                                      |
| -------------------------------------------------- | ------ | --------------------------------------------------------- |
| ![Open](images/pull-request/pull-request-open.svg) | app#42 | ![Checks failing](images/pull-request/checks-failing.svg) |

| Part | What it says                                                                     |
| ---- | -------------------------------------------------------------------------------- |
| Icon | Which app the source is in. When the item has stages, the stage instead.         |
| Name | The item: a pull request number, an issue key, or the state when it has no name. |
| Mark | What is happening now. A source has one mark at most.                            |

On a card, the hint of a source says everything in words: "Open GitHub · app#42 · Checks failing".
On the task page, the state is written next to the mark.

## Kinds of mark

| Mark                                     | Means                                 | Used for                                          |
| ---------------------------------------- | ------------------------------------- | ------------------------------------------------- |
| ![Wave](images/marks/wave.svg)           | Something runs now and ends by itself | An agent working, checks running, a sync          |
| ![Icon](images/marks/agent-finished.svg) | A state someone should notice         | Finished, blocked, waiting for you, approved      |
| ![Dot](images/marks/dot.svg)             | A status name that comes from the app | The workflow status of a Linear issue             |
| None                                     | Nothing needs attention               | An open pull request that waits for its reviewers |

## Colours

The colour says how urgent a mark is. Every colour comes from `lib/colors/tones.ts`.

| Colour | Means                                        | Examples                                      |
| ------ | -------------------------------------------- | --------------------------------------------- |
| Red    | Something failed, blocks the work or is gone | Checks failing, conflicts, a deleted worktree |
| Orange | Someone asked for a change                   | Changes requested                             |
| Amber  | Something runs                               | Agent working, checks running                 |
| Blue   | Someone asks you for something               | Review requested                              |
| Green  | Done well, or ready                          | Open, approved, agent finished                |
| Violet | Merged                                       | A merged pull request                         |
| Grey   | Neutral: not started, closed or no meaning   | Draft, a Linear status                        |

## Orca worktree

The icon is the Orca logo ![Orca](images/apps/orca.svg). The mark says what its agent does.

| Mark                                                 | State           | When                                          |
| ---------------------------------------------------- | --------------- | --------------------------------------------- |
| ![Agent working](images/marks/wave.svg)              | Agent working   | The agent writes or runs something            |
| ![Agent finished](images/marks/agent-finished.svg)   | Agent finished  | The agent ended its turn                      |
| ![Agent needs you](images/marks/agent-needs-you.svg) | Agent needs you | The agent waits for an answer or a permission |
| None                                                 | No agent        | Nothing runs in the worktree                  |

When the worktree has the same name as its task, the card shows the state as its name: "Agent
working".

## GitHub pull request

The icon is the stage of the pull request, with the icons and colours of GitHub. It takes the place
of the GitHub logo ![GitHub](images/apps/github.svg).

| Icon                                                   | Stage  | When                          |
| ------------------------------------------------------ | ------ | ----------------------------- |
| ![Open](images/pull-request/pull-request-open.svg)     | Open   | It can be reviewed and merged |
| ![Draft](images/pull-request/pull-request-draft.svg)   | Draft  | It was marked as a draft      |
| ![Merged](images/pull-request/pull-request-merged.svg) | Merged | It was merged                 |
| ![Closed](images/pull-request/pull-request-closed.svg) | Closed | It was closed without merging |

While it is open or a draft, the mark says what needs attention. When several are true, the first
in this list wins, because it is what blocks the merge the most:

| Mark                                                            | State              | When                                      |
| --------------------------------------------------------------- | ------------------ | ----------------------------------------- |
| ![Has conflicts](images/pull-request/has-conflicts.svg)         | Has conflicts      | It cannot be merged until they are solved |
| ![Checks failing](images/pull-request/checks-failing.svg)       | Checks failing     | A check of its last commit failed         |
| ![Changes requested](images/pull-request/changes-requested.svg) | Changes requested  | A reviewer asked for changes              |
| ![Checks running](images/marks/wave.svg)                        | Checks running     | Checks run on its last commit             |
| ![Review requested](images/pull-request/review-requested.svg)   | Review requested   | Someone asked you to review it            |
| ![Approved](images/pull-request/approved.svg)                   | Approved           | A reviewer approved it                    |
| None                                                            | Waiting for review | It needs a review that nobody gave yet    |
| None                                                            | Open               | Nothing else is true                      |

A merged or closed pull request has no mark: what happened before it ended no longer matters.

The agent uses circled icons and the review uses plain ones, so a finished agent never looks like
an approved pull request on the same card.

## Deleted items

An item that no longer exists in its app has a dashed outline and a soft tint in red, and its icon
faded. It has no mark and cannot be opened: an icon there would look like a button. The hint
and the task page say it in words: "Worktree deleted", "Issue deleted", "Pull request deleted" or
"Event deleted". When the item has the name of its task, the card says it too. This takes the place of
any other state. The classes are in `constants/ended-item.ts`.

## Linear issue

The icon is the Linear logo ![Linear](images/apps/linear.svg). The task page shows the workflow
status of the issue with a grey dot ![Dot](images/marks/dot.svg), because each team names its own
statuses and nx-todo does not know what they mean. Cards show no mark.

## Links

A link shows the icon of its service, like WhatsApp, Figma or a folder, and no mark.

## Adding a state

- Each app says in `utils/resource-state.ts` which state its sources are in. Pull requests have
  their own rules in `utils/pull-request-state.ts`.
- A state has a label, a colour and a mark. It can also replace the app icon with a stage icon.
  The shape is in `types/resource-state.ts`.
- Use the wave only for something that runs and ends by itself. Waiting for a person is never a
  wave.
- Use an icon for a state a person should notice. Use a dot only for a status name with no meaning
  nx-todo knows.
- Give the same meaning the same icon and colour everywhere. Look in this guide before choosing a
  new one. Icons come from `@tabler/icons-react`.
- When several states can be true, order them by what blocks the work the most, and show only the
  first.
- An item that ended drops its attention mark.
- Write the label so it reads alone in a hint: "Checks failing", not "Failing".
- Add the state to this guide with its icon. The images are in `images/`, exported from the same
  icon with its colour.
- Cover it in `utils/pull-request-state.test.ts` or `utils/resource-state.test.ts`, and on the board
  in `e2e/specs/pull-request-state.spec.ts` or `e2e/specs/agent-state.spec.ts`.
