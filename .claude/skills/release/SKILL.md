---
name: release
description: Release what is on main as a new version of nx-todo. Use when I say "release", "publish a version" or "ship a new version".
---

# Release

Publishing a version means changing `version` in `desktop/package.json` and merging it to
`main`. The "Release" workflow (`.github/workflows/release.yml`) then builds, signs and
publishes it. `desktop/src/features/updates/docs/updates.md` explains the rest.

Asking for this skill is my permission to push the release branch and open its pull request.
It is never permission to merge.

## 1. Check main

- `git fetch origin --tags`. Work from `origin/main`.
- If the working tree has changes, stop and tell me. Otherwise run
  `git switch --detach origin/main` and `npm run check`. It must pass. The checks of each
  pull request ran before it was merged, so only this proves that `main` works with all of
  them together.
- The end-to-end tests use port 1431, which other worktrees also use. If it is taken, wait
  until it is free and run them again.
- `gh run list --workflow Release --branch main --limit 1` must not show a failure.
- If anything failed, stop and tell me what.

## 2. Choose the version

- The last release is the highest `v*` tag. List the changes with
  `git log <tag>..origin/main --format=%s`.
- If there are none, stop and say there is nothing to release.
- Any `feature:` raises the minor version (`0.1.1` → `0.2.0`). Otherwise raise the patch
  version (`0.1.1` → `0.1.2`).
- Show me the list of changes and the proposed version, and wait for me to confirm or give
  another one.

## 3. Open the pull request

- Create a Linear issue in the NXC team titled `Release v<version>`, with the list of
  changes as its description, assigned to me.
- Create the branch `<user>/nxc-<number>-release-<version>` from `origin/main`, with the
  version written with hyphens, such as `andrescampuzano/nxc-242-release-0-2-0`. The
  pre-push hook rejects dots. `<user>` is the prefix of my other branches.
- In `desktop/`, run `npm version <version> --no-git-tag-version`. It changes
  `package.json` and `package-lock.json` only.
- Commit with the title `chore: Version <version>`, push and open a pull request to `main`
  with the same title. The body lists the changes and links the Linear issue.

## 4. Wait for the checks

- `gh pr checks <number> --watch`.
- If a check fails, tell me which and stop.
- When all pass, tell me the pull request is ready to merge, with its link. Do not merge it.

## 5. Follow the release

- Wait until I say it is merged, then confirm with `gh pr view <number> --json state`.
- Find the "Release" run started by the merge with
  `gh run list --workflow Release --branch main --limit 1` and follow it with
  `gh run watch <id>`. It takes about ten minutes.
- If it fails, show me the failing step from `gh run view <id> --log-failed`.
- When it passes, run `gh release view v<version> --json url,assets` and tell me the version
  is published, with the release link and the `.dmg` download link.
