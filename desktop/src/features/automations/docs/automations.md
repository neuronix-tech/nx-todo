# Automations

An automation has one trigger, optional conditions and one or more actions, which run in
order. If an action fails, the rest do not run and the reason is shown in Recent runs.

Triggers come from tasks, Orca and Linear. Importing existing work when an application is
first connected does not count as "Worktree is created" or "Issue is assigned to me", but
it does count as "Task is created".

An automation never starts itself again through the changes it makes.
