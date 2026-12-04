# Editor

The description and the notes of a task are markdown, edited as they look.

| Action               | How                                                         |
| -------------------- | ----------------------------------------------------------- |
| Insert a block       | `/`, then type its name                                     |
| Format text          | Select it, or write markdown: `# `, `- `, `[] `, `**bold**` |
| Add a link           | Paste it over the selected text                             |
| Open a link          | Click it                                                    |
| Add an image         | Paste it, or `/image`                                       |
| Paste without format | `⌘⇧V`                                                       |

It saves half a second after the last change, and when the text loses focus. Opening a text
never rewrites it: if nothing changed, what was saved stays exactly as it was.

## What it reads

Everything Linear and GitHub write: headings, lists, checklists, tables, code, quotes,
`> [!NOTE]` callouts and `+++` collapsible sections. Text in angle brackets stays as text.

## Images

Pasted images are saved in the database, so backups include them. Images of a Linear issue
are downloaded the first time they show. Any other image shows as a link. Pasted images are
left out of the Linear issues created from a task.
