# Projects

A project belongs to nx-todo. It can have sources in connected applications: a project in Orca,
a repository in GitHub, or a team or project in Linear. Nothing is changed in those applications.

## Sources

Sources are managed from the Projects page, from the page of a project, or with `PR03` (add) and
`PR04` (remove). Every change can be undone.

- A source belongs to one project. Adding it to another project moves it.
- A task takes the project of its sources, the most specific first: Orca, a GitHub repository, a
  Linear project, a Linear team.
- A project chosen by hand for a task stays. Choosing the project of its sources makes the task
  follow them again.
- Adding a source moves its tasks in and removing it takes them out. It never imports anything.
- A task keeps its project when the item it came from is deleted in the other application.

## Primary source

A project has one primary source or none (`PR05`). In the sources of a project it is the choice
"Name and icon": from one of them, or "Set by me". Its name, icon and colour follow that source,
which is read every minute. Linear only gives a name.

A name or icon changed by hand stays until the one of the source is chosen again. If another
project has the same name, the project keeps its own. A project created from a source has it as
primary. Without a primary source the project keeps its name and icon.

## Icons

An icon can be changed from the Projects page or with `PR02`: a symbol, an emoji, one or two
letters, or an image. Images are kept on the Mac, so they show without internet. Only images that
Orca has itself, that are on GitHub, or that are a website's icon from Google's favicon service, as
Orca uses, are copied.

## Deleting

`PR06` or the menu of a project deletes it. Its tasks stay, without a project. Its sources stay
chosen, so their items keep arriving, without a project. To keep tasks and sources together,
merge the project into another one instead.
