# nx-todo

One board for everything you work on. Each task opens the real thing: an email, a chat,
an issue, a document, a folder.

**nx-todo is local first.** It runs on your Mac and keeps your data there, in a database
that is yours. There is no server and no account, and it works without internet. Data leaves
your Mac only for the apps you connect.

**It is built for speed, with your hands on the keyboard.** Inspired by Raycast: call it, type
a few letters, press `Enter` and go back to work.

**It is the hub of all your work.** Connect your apps and use them from here: search inside
them, attach what you find to a task, change it and comment on it without leaving. Every
action has a code, like `TA05`, that you can type in `⌘K`.

| Keys | What they do |
| --- | --- |
| `⌘⇧Space` | Create a task from any application |
| `⌘K` | Find anything, or run any action. Type "urgent" and the task becomes urgent. |
| `⌘1` to `⌘6` | Go to a page. `Esc` goes up one level. |
| `C` | Create a task |
| `⌘F` `F` | Search or filter the open page |
| `S` `P` `D` | Change the status, priority or due date of the selected task |
| `A` | Attach something from your apps |
| `⌘Enter` | Open the real thing behind the task |
| `?` | See every shortcut. Change them in Settings. |

- Choose what to import from your apps. After that, a change on either side shows on the other.
- Automations take care of the repetitive part.

## Run it

Requires macOS, Node 20.19 or later and Rust (`brew install rust`).

```bash
npm install
npm run dev
```

`npm run dev` reads `desktop/.env.local` when it exists. In an Orca worktree, the setup script
writes it so the worktree's app uses its own copy of the data.

`npm run build` creates the application in `desktop/src-tauri/target/release/bundle/`.

## Repository

```
desktop/    The application: Tauri 2, React and Rust
docs/       Documentation that covers more than one project
```

Where every file goes: [`docs/architecture/directory-structure.md`](docs/architecture/directory-structure.md).
