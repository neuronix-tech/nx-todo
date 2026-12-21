# Editor

The description and the notes of a task are markdown, edited as they look.

macOS marks spelling mistakes but does not correct them: its corrections change names and code, and
take the first `Esc`. With the `/` menu open, `Esc` closes only the menu.

| Action               | How                                                         |
| -------------------- | ----------------------------------------------------------- |
| Insert a block       | `/`, then type its name                                     |
| Format text          | Select it, or write markdown: `# `, `- `, `[] `, `**bold**` |
| Add a link           | Paste it over the selected text                             |
| Open a link          | Click it                                                    |
| Add an image         | Paste it, drop it on the text, or `/image`                  |
| Paste without format | `⌘⇧V`                                                       |

It saves half a second after the last change, and when the text loses focus. Opening a text
never rewrites it: if nothing changed, what was saved stays exactly as it was.

## What it reads

Everything Linear and GitHub write: headings, lists, checklists, tables, code, quotes,
`> [!NOTE]` callouts and `+++` collapsible sections. Text in angle brackets stays as text.

## Images

While an image is dragged over the text, a line shows where it will go: above or below the paragraph
under the pointer, or into an empty line. It lands there on its own line, as `![name](...)` in the
markdown. A pasted image goes after the paragraph with the cursor, so it never splits a sentence. Pasted images are saved in the database, so backups include them. Images of a Linear issue
are downloaded the first time they show. Any other image shows as a link. Pasted images are
left out of the Linear issues created from a task.
