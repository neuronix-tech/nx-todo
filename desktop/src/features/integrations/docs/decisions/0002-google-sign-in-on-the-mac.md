# 0002 Google sign-in on the Mac

## Problem

Google Calendar has no command line like `gh` or Orca, and no personal API key like Linear. An app
reaches a calendar only through Google's sign-in, and Google shows that sign-in only to apps
registered with a client ID. nx-todo has no server to keep a secret or receive Google's answer.

## Decision

nx-todo signs in the way Google describes for desktop apps.

- The client ID is built into nx-todo, so a person only turns Google Calendar on and clicks
  "Allow". Nobody creates a Google Cloud project to use it.
- Google's page opens in the browser. Its answer comes back to a port on `127.0.0.1` that
  nx-todo opens only for that sign-in, and the exchange uses PKCE and a random state, so the
  code is useless to anyone else.
- The refresh token stays in the Mac's Keychain. The access token lives only in memory and is
  renewed when it expires.
- nx-todo asks for `calendar.events`, to create, move and delete its events, and
  `calendar.readonly`, to read busy times and the name of the main calendar.
- Turning Google Calendar off deletes the refresh token.

## Consequences

- Everything still runs on the Mac. Data goes only to Google.
- The secret of a desktop client is not secret, as Google says for installed apps. Its safety
  comes from PKCE and from the person approving the sign-in.
- Until the Google Cloud app is verified, Google shows a warning and only its test users can
  sign in.

## Alternatives not chosen

- Each person pastes their own client ID, like the Linear API key. Every person would need a
  Google Cloud project, which is not simple.
- Writing to the Mac's Calendar app, which syncs to Google. It needs no Google setup, but it is
  not a live piece of Google Calendar: no busy times of other calendars, no links to events, and
  it works only when the Google account is added to the Calendar app.
