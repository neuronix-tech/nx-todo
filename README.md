# nx-todo

One board for everything you work on. Each task opens the real thing: an email, a chat,
an issue, a document, a folder.

- Create a task in seconds from anywhere with `⌘⇧Space`.
- Work from the apps you connect appears, moves and disappears on its own.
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
