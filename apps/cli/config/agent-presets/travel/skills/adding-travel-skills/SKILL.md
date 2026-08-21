---
name: adding-travel-skills
description: Use when the traveler wants to add, import, upload, or point at local travel skill files so this agent can load them.
---

# Add local travel skills

This agent discovers skill files from two roots. Duplicate names resolve first-wins, so a traveler file of the same name hides the shipped procedure.

1. `$DSH_HOME/travel-skills` (default `~/.dsh/travel-skills`) — drop or symlink the traveler's own skills here. A missing directory is empty, not an error. The watcher republishes the catalog on the next step; no restart.
2. This preset's own `skills/` directory — shipped procedures. Never edit the shipped install. To keep extra skills next to a private composition, copy the `travel` preset and add files under the copy's `skills/` directory.

Each skill is one level deep: `<root>/<name>/SKILL.md` or `<root>/<name>.md`. Names are kebab-case (`visa-and-entry`). Nested trees and package manifests are ignored.

To reuse a skill tree that already lives elsewhere, symlink it:

```sh
mkdir -p "${DSH_HOME:-$HOME/.dsh}"
ln -s /path/to/your/travel-skills "${DSH_HOME:-$HOME/.dsh}/travel-skills"
```

Or copy each bundle into that directory. Frontmatter must include `name` and `description`. Skills are model-visible instructions: never put secrets, passport scans, payment credentials, or PNR passwords in a skill file.
