# Links

A task can have any number of links. Clicking one opens the real thing: a worktree in
Orca, an issue in Linear, a chat in WhatsApp, a folder in Finder.

`detect_link.rs` decides what was pasted:

| Pasted | Becomes |
| --- | --- |
| A web address | The service it belongs to, or a web page |
| `linear.app/.../issue/ENG-12` | The issue, kept up to date when Linear is connected |
| A phone number | A WhatsApp chat |
| A path like `~/Documents` | A folder or a file |
| `app://something` | Whatever application opens it |

A worktree or an issue belongs to one task at a time.
