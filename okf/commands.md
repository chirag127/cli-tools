---
type: Reference
description: Commands for cli-tools; no build, test or lint exists yet, and the project site deploys only through CI.
tags: [cli-tools, commands, ci]
generated: { by: claude-code, at: 2026-12-10 }
---

# Commands

## Build, test, lint

None exist. The repository has no package manifest or scripts. Add each
command here with an example of healthy output when the first tool lands.

## Site config check

```sh
node -e "JSON.parse(require('fs').readFileSync('site/site.config.json','utf8'));console.log('ok')"
```

Healthy output: `ok`.

## Site deploy (CI)

Workflow `Deploy project site` (`.github/workflows/site.yml`) runs on a
push to `main` that changes `site/site.config.json`, `docs/**`,
`CHANGELOG.md` or the workflow file, and on manual `workflow_dispatch`.
It needs the repo secrets `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`. A healthy run ends green and updates
`https://cli-tools-ae9.pages.dev`.
