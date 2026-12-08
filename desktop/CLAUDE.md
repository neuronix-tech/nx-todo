# nx-todo desktop

Tauri 2 application. `src/` is the interface (React 19, TypeScript, Tailwind 4).
`src-tauri/` is everything else (Rust, SQLite): data, sync, automations, windows.

```
npm run dev      Run the application
npm run check    Types, lint, tests and Rust checks
npm run build    Build nx-todo.app
```

The rules of the root `CLAUDE.md` apply here, starting with **no code comments**.

# Rule 1: Speed and keyboard

Creating a task is `C`, type, `Enter`. Every feature is held to that standard.

- Everything works without a mouse. A new action gets a shortcut, listed in
  `features/navigation/constants/shortcuts.ts`.
- The interface never waits for Orca, Linear or any other application. It updates
  first and syncs in the background.
- Actions that can be undone happen at once and offer Undo. Only actions that
  cannot be undone ask for confirmation.
- A feature that makes a common action slower is redesigned.

# Rule 2: Interface standard

The look is NX-Platform's: same tokens, same kit, same Manrope type, light and
dark. `src/components/ui/` is copied from its kit. **Never edit it.**

- Look for an existing component before you build one, in this order: the
  feature, `src/components/`, `src/components/ui/`. If one exists, use it.
- Never style a control by hand when the kit has a variant for it.
- Colors come from the theme tokens or from `lib/colors/tones.ts`.
- Icons come from `@tabler/icons-react`. The same action has the same icon
  everywhere.
- The icon and mark of a source, like an agent working or a pull request merged, follow
  `features/resources/docs/status-marks.md`. A new or changed state updates that guide, with
  its icon.
- Button labels have two words at most. The screen already says what they act on.
- One primary button per group, and only for the reason the screen exists.
- Every icon button has a `Hint` with a verb and an object, and the same text as
  `aria-label`.
- Text that can be cut off uses `TruncatedText`.
- An empty area says why it is empty and what to do: `NoDataEmptyState` when there
  is nothing yet, `EmptyFilterState` when filters hide everything.
- Waiting uses `DataLoading` or the button's `isLoading`. Nothing flashes or jumps.
- A disabled control says how to enable it. If it can never be used, do not show it.
- Nothing clips, overlaps or scrolls sideways by accident, from 900 px wide.
- The interface is in English, in sentence case.

# Rule 3: React code

- One component, hook, store, schema or service per file, named after the file.
  Only `src/components/` may export a component with its own parts.
- Import from the file itself. No `index.ts` files that re-export.
- Data from Rust is read with TanStack Query, through one function per command in
  the feature's `services/`. Mutations use `useDesktopMutation`.
- Moving and changing tasks update the cache first. See `use-change-task.ts`.
- Dialog and view state lives in Zustand stores.
- Functions go above the JSX, never inside it.
- Types shared with Rust live in `src/types/bindings/`. `cargo test` writes them.

# Rule 4: Rust code

- A command in `commands.rs` only receives arguments and calls a service.
- `services/` holds what the application does, `repository/` holds the SQL and
  `models/` holds the data. `mod.rs` files only list modules.
- Anything that can fail returns `AppResult`. The message of an `AppError` is read
  by a person: it says what happened and what to do.
- A change to the database is a new file in `migrations/`. Never edit one that
  was released.

# Rule 5: No shortcuts around checks

Never use `any`, `as unknown as`, `!`, `@ts-ignore`, `eslint-disable`,
`#[allow]`, `unwrap()` or a weaker configuration to make a check pass. Fix the
cause. `expect()` is for tests.

# Rule 6: Connected applications

An integration implements `Integration` in
`src-tauri/src/features/integrations/models/integration.rs` and is listed in
`registry.rs`. Nothing else needs to know it exists.

- The same thing in two applications is one task.
- Connecting an application only reads. It never moves anything anywhere.
- A change that came from an application is never sent back to it.
- A missing item is removed after two checks, never because of one empty answer.
- Syncing on its own to where other people can see it, like Linear, is off until the
  user turns it on.
- `search_items` finds anything in the application, not only what is assigned to the
  user. `read_details` returns what the task page shows of an item.
- `list_actions` declares what can be done with an item and its transaction codes, and
  `run_action` does it. The task page, `⌘K` and automations are built from them: never
  write a control, a transaction or an automation step for a single integration.
- A change that the application refuses is an error the user reads, never a success.
- Deleting a task deletes its items in their applications. Each integration declares, in
  `check_item`, which of its `list_actions` closes an item or why it cannot. See
  `features/integrations/docs/decisions/`.

What has no integration is attached with "Link". Its icon comes from `detect_link.rs`
and `resources/constants/providers.tsx`.

# Rule 7: How to check your work

1. Run it with its own data, so you never touch the real board:
   `NX_TODO_DATA_DIR=$(mktemp -d) npm run dev`
2. Use the change with the keyboard, then with the mouse. Orca's `computer`
   command can do it in the background and take screenshots.
3. Look at it in light and dark, at 1440 and 1000 px wide, with many tasks, with
   none, and with very long titles.
4. Do it fast, and do it twice. Press the next key before an animation ends.
5. Never test changes on real Linear issues or on worktrees you did not create.
   `src-tauri/src/features/integrations/tests/` has a fake Orca for that.
6. Run `npm run check`.
