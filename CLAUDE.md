# nx-todo

A personal command center: one board with everything you work on, where each
task opens the real thing (a worktree, an issue, a chat, a file).

**This is a local-first project, like Orca.** The application and its data live on
the user's Mac. Every change respects this:

- The database on the Mac is the source of truth. There is no nx-todo server, cloud
  or account.
- Everything works without internet, except what talks to a connected application.
- The interface reads and writes local data first. Syncing happens in the background.
- Data leaves the Mac only for an application the user connected.
- A future server or mobile app is optional. The desktop application never needs it.

**It is made for people who work fast and keep their hands on the keyboard.** Raycast
is the reference: call it, type a few letters, press `Enter`, go back to work. The
person already knows what they want, so the application must not slow them down:

- Design the keys first and the screen second. The mouse works, but is never needed.
- Count the steps. A frequent action is one shortcut, or a few letters and `Enter`.
- Let people type to find things instead of remembering where they are.
- Choose the likely answer for them, so `Enter` is often enough.
- Keep up with fast hands. A key pressed before the screen is ready still counts.
- Show the shortcut next to its action, so each click teaches the faster way.

**It is the hub of all the person's work, and integrations are its core.** They plan and
act here, and move between nx-todo and their other applications without noticing the jump:

- An integration is a live piece of the other application, never a link to it. Its
  information is read here, changed here and commented on here.
- To attach something, people choose a connected application and then search inside it.
  "Link" is one more integration, for what has no integration of its own.
- An integration declares once what can be done with its items. The task page, `⌘K` and
  automations all use that list, so nothing works in one of them and not in the others.
- Opening an item lands on that exact item. A change on either side shows on the other.

**Everything a person can do is a transaction in `⌘K`.** It has a code, like `TA05`: two
letters for the area and two digits that are never reused. It acts on the task the person
is on, or asks which one, and finishes the job. A transaction that only leads to a screen
where the work is still to be done is a bug. A feature is not finished without its own.

Content has its own page with breadcrumbs. It never opens in a sheet from the side. The
sidebar stays. Tabs, information in the Mac's menu bar and a hotkey that acts on the current
window come later: leave room for them and wait to be asked.

This root holds independent projects, each in its own folder with its own
`package.json` and `CLAUDE.md`. Read the one for the project you are changing.

```
desktop/    The application: Tauri 2, React and Rust
docs/       Documentation that covers more than one project
```

A new project (crons, a website, a server, a mobile app) is a new folder here.
It never goes inside `desktop/`.

# Rule 1: No code comments

**Never write a comment in code. No exceptions.** No `//`, `/* */`, `{/* */}`,
`///`, `#`, `--`, JSDoc, TODO, section dividers or commented-out code, in any
language or configuration file that allows them.

- If code needs explaining, rename things or split it until it does not.
- What a feature does and why goes in its `docs/`.
- What changed goes in the commit message.
- `npm run lint` fails on any comment. Never silence it.

# Rule 2: Write plainly

This applies to names, interface text, documentation, commits and pull requests.

- Short, concrete sentences that describe what exists today.
- No filler or inflated words: "seamless", "robust", "leverage", "powerful",
  "comprehensive", "enhance", "streamline".
- No emojis, no history ("now", "previously", "new"), no references to a chat or
  to whoever asked for the change.

# Rule 3: Use it before you say it works

**A change is finished when you have run the application and used the change the
way a person would.** Types and tests passing is not enough. `desktop/CLAUDE.md`
explains how. If you could not check something, say so.

# Rule 4: Structure comes first

Everything is organized by what it is about, then by what kind of file it is.
Never drop files in a shared folder because it is "just one for now". The rules
are in `docs/architecture/directory-structure.md`. Read them before you create,
move or rename a file.

# Rule 5: Git

- Branches: `<user>/<team>-<number>-<slug>`. Pull requests go to `main`.
- Titles: `<type>: <what>`, with type `feature`, `fix` or `chore`.
- Before a pull request, the docs of every feature you changed are correct and
  `npm run check` passes.

# Rule 6: Publish only when asked

**Never create a pull request, push a branch or merge unless I ask for it in that
message.** Finishing a change, a passing check or an earlier yes is not asking.
