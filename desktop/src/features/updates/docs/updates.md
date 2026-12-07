The installed app checks for a new version a few seconds after it opens and every hour.

When there is one:

- A message offers it. "Update now" downloads it, installs it and restarts. The message can be
  closed, and it comes back one hour after it was closed and every time the app opens.
- The right end of the top bar says "Update detected" with the version and an "Install" button
  while the update waits. One click installs it and restarts. It goes away when a check finds no
  update. It has a fixed width, so whatever sits to its left in the top bar scrolls sideways
  instead of pushing it.

Settings shows the version and can check at once, and so does `SE05` in `⌘K`. When someone
checks, the message shows at once if there is an update, or "You have the latest version." if
there is none.

To restart, the app starts a small shell script and quits. The script waits until the old process has
ended, then opens the app again, so the Dock shows a single nx-todo the whole time. Restoring a backup
restarts the same way. If the old process is still there after ten seconds, the script opens the app anyway.

The development build never checks, and it has its own name, `nx-todo dev`, and its own data. The
installed app and the development build can be open at the same time.

## Publishing a version

1. Change `version` in `desktop/package.json` in a pull request.
2. Merge it. The "Release" workflow builds the app for Apple Silicon and Intel, signs the update
   and publishes it in the repository's Releases with `latest.json`, the file the app reads.

Updates are signed with a key that only the workflow and the owner's Mac have
(`~/.tauri/nx-todo.key`, its password in the Keychain as "nx-todo update key"). The app refuses an
update without that signature. If the key is lost, installed apps can't update anymore and have to
be downloaded again.

The app is not signed by Apple, so the first time macOS asks to confirm it in
System Settings → Privacy & Security → Open Anyway. Updates don't ask again.
