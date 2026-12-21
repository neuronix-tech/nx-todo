# nx-workflow project profile

Read by every `nx-workflow` skill before it does anything. Committed to the
repository so the whole team shares one profile. Edit it when the repository
changes: a new service, a moved directory, a new check.

## Repository

| Key | Value |
| --- | --- |
| integration-branch | `main` |
| linear-team | `NXC` |
| issue-title-format | `<type>: <what>`, with type one of feature, fix, chore |
| estimate-scale | `1, 2, 3, 5, 8` |

## Services

One row per application or service in the repository. `<f>` stands for a
feature name. Write `none` when the service has no such thing. Commands run
from the service root.

| Service | Root | Feature code | Feature docs | Feature tests | Fast check | Full verification |
| --- | --- | --- | --- | --- | --- | --- |
| desktop interface | desktop/ | src/features/<f>/ | src/features/<f>/docs/ | e2e/specs/ | `npm run typecheck` | `npm run check:interface && npm run test:e2e` |
| desktop core | desktop/src-tauri/ | src/features/<f>/ | none | src/features/<f>/tests/ | `cargo check` | `cd .. && npm run check:rust` |

## Off-limits paths

Never edited by any skill. Drift found here is reported, never fixed.

- docs/
- any CLAUDE.md
- any README.md

## Core paths

Only code that is dangerous to get wrong: authentication, permissions,
migrations, the settings module, production configuration. One glob per
line from the repository root.

- desktop/src-tauri/migrations/**
- desktop/src-tauri/src/core/db/connect.rs
- desktop/src-tauri/src/core/secrets/keychain.rs
- desktop/src-tauri/src/features/integrations/providers/google_calendar/sign_in.rs
- desktop/src-tauri/src/features/integrations/providers/google_calendar/refresh_token.rs
- desktop/src-tauri/src/features/integrations/providers/linear/api_key.rs
- desktop/src-tauri/capabilities/**
- desktop/src-tauri/tauri.conf.json
- desktop/src-tauri/tauri.release.conf.json
- .github/workflows/release.yml

## Local app

Used by `pr` to review the screens a change touches in a local browser. The
interface needs the Rust core, so it opens only in its own macOS window.

| Key | Value |
| --- | --- |
| start | `cd desktop && NX_TODO_DATA_DIR=$(mktemp -d) NX_TODO_SECURITY_PATH=/usr/bin/false NX_TODO_ORCA_PATH=/usr/bin/false NX_TODO_GITHUB_PATH=/usr/bin/false NX_TODO_CURL_PATH=/usr/bin/false npm run dev` |
| url | none |
| port | none; the interface always uses 1430, so one worktree runs at a time |
| database | `per-worktree` when started with `start`; a plain `npm run dev` shares one database between worktrees |
| integrations | `stubbed-by-start` |
| viewports | `1440x900, 1000x900` |
| accounts | none |
| admin | none; the application has no login |
| data | none |
| real-data | `no` |
| shared-ui | `desktop/src/components/`, `desktop/src/styles/globals.css`, `desktop/src/lib/colors/tones.ts`, `desktop/CLAUDE.md` (Rule 2) |
| screenshots-branch | `none` |

## Documentation rules

How feature docs are written in this repository. Keep, edit or extend.

- The doc describes what IS. Never a changelog, never "previously", never plans.
- No references to chat sessions, requests or issue keys.
- English prose; other languages only when quoting a rendered UI string.
- What a feature does and why goes in its `docs/` (root `CLAUDE.md`, Rule 1). Why a feature works the way it does goes in `docs/decisions/0001-name.md`, with numbers never reused (`docs/architecture/directory-structure.md`).
- Short, concrete sentences that describe what exists today. No filler words such as "seamless", "robust", "leverage", "powerful", "comprehensive", "enhance", "streamline". No emojis (root `CLAUDE.md`, Rule 2).
- Before a pull request, the docs of every feature that changed are correct and `npm run check` passes (root `CLAUDE.md`, Rule 5).
- Rust features keep their docs with the interface feature of the same name, under `desktop/src/features/<f>/docs/`.
