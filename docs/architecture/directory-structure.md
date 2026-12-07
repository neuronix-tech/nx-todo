# Directory structure

Where every file goes, in every project of this repository. These are rules, not a
list of what exists.

## The idea

Code is grouped by **what it is about** first, and by **what kind of file it is**
second. Everything about automations is in one folder, so it can be understood,
changed or deleted by opening that folder.

```
Wrong   components/automation-form.tsx
        utils/automation-helpers.ts

Right   features/automations/components/forms/automation-form.tsx
        features/automations/utils/describe-automation.ts
```

If the name of a file mentions something of the product, it belongs to a feature.

## Where does a file go?

1. It belongs to one feature: `features/<feature>/<kind>/`. This is the usual answer.
2. It belongs to no feature and three or more use it: the shared folder of its kind.
3. It talks to the desktop, the database or another application, and knows nothing
   about the product: `services/` in React, `core/` in Rust.
4. You are not sure: the closest feature.

Start in the feature and move a file up only when others really use it. Move it,
never copy it.

## No loose files

A file never sits directly in `features/`, `hooks/`, `lib/`, `config/`, `store/`,
`services/`, `types/` or `core/`. It goes in a folder named after its kind, even
when it is the only one.

```
Wrong   lib/dates.ts            hooks/use-draft-value.ts
Right   lib/format/dates.ts     hooks/forms/use-draft-value.ts
```

The kit needs two files in a fixed place: `lib/utils.ts` and `hooks/use-mobile.ts`.

## The interface: `desktop/src/`

```
app/          Start, routes and layouts. No product code.
features/     One folder per feature
components/   Shared pieces that know nothing about the product
  ui/           The kit. Never edited.
  data-display/ dialogs/ feedback/ forms/ layout/
hooks/        Shared hooks, by kind
lib/          Shared functions, by kind
store/        State used by unrelated features
services/     The connection with Rust
providers/    What wraps the whole application
config/       Navigation and other settings
types/        Types written by Rust
```

Inside a feature, use only the folders you need:

```
features/<feature>/
  components/   By kind: board/ cards/ dialogs/ forms/ list/ selectors/ badges/ ...
  pages/        Screens
  hooks/        queries/   services/   store/
  schemas/      types/     constants/  utils/   fixtures/
  docs/         What the feature does today
    decisions/  Why it works that way: 0001-name.md, numbers never reused
```

## Rust: `desktop/src-tauri/src/`

```
app/          Windows, tray, shortcuts and start
core/         What every feature needs: database, errors, events, processes
features/
  <feature>/
    commands.rs   What the interface can call
    models/       services/   repository/   workers/   tests/
```

A feature has the same name in Rust and in React.

## Files

- One thing per file. A file with two unrelated exports is two files.
- Names are in English and say what is inside: `create-task.ts`, `use-tasks.ts`,
  `task-dialog-store.ts`. Rust uses `snake_case`.
- Never `helpers`, `misc`, `common` or `utils` as a file name.
- Tests sit next to what they test.
- A folder with more than about ten files is grouped again.
