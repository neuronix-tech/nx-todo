# Automations

An automation has one trigger, optional conditions and one or more actions, which run in
order. If an action fails, the rest do not run and the reason is shown in Recent runs.

Triggers and actions come from tasks and from each connected application. A disconnected
one does not offer its own. An action on an item, like moving a Linear issue, runs on every
item of that application in the task. Importing existing work when an
application is first connected only counts as "Task is created".

"Run command" runs in your shell for up to five minutes. It receives the task as
`NX_TASK_ID`, `NX_TASK_CODE` and `NX_TASK_TITLE`.

"Notify me" needs the permission in Settings. Clicking its notification opens the task.

An automation never starts itself again through the changes it makes. A status it sets in
another application does not move the task or start other automations.
