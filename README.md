# nx-todo

One board for everything you work on. Each task opens the real thing: an Orca worktree, a
Linear issue, a WhatsApp chat, a document, a folder.

- Create a task in seconds from anywhere with `⌘⇧Space`.
- Orca worktrees and Linear issues appear, move and disappear on their own.
- Automations take care of the repetitive part.
- Everything stays on your Mac.

## Run it

Requires macOS, Node 20.19 or later and Rust (`brew install rust`).

```bash
npm install
npm run dev
```

`npm run build` creates the application in `desktop/src-tauri/target/release/bundle/`.

## Repository

```
desktop/    The application: Tauri 2, React and Rust
docs/       Documentation that covers more than one project
```

Where every file goes: [`docs/architecture/directory-structure.md`](docs/architecture/directory-structure.md).
