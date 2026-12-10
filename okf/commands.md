---
type: Reference
description: Checks for cli-tools - config JSON check, local site build with project-pages, and the leak-finder test suite.
tags: [cli-tools, commands, ci]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
---

# Commands

There is no package manifest at the root, so there is no root build,
test or lint script.

## Site config check

```sh
node -e "JSON.parse(require('fs').readFileSync('site/site.config.json','utf8'));console.log('ok')"
```

Healthy output: `ok`.

## Local site build

From a checkout of `chirag127/project-pages` next to this repo, after
`git submodule update --init` here:

```sh
node bin/build-site.ts --repo ../cli-tools --config ../cli-tools/site/site.config.json --out <tmp dir> --strict-links
```

Healthy output ends with `Built 1 projects, ... project pages`. Write
the output outside this repo and delete it afterwards.

## leak-finder tests

In `tools/leak-finder`:

```sh
uv run --isolated --python 3.12 --extra dev python -m pytest -q
```

Healthy output (2026-12-10): `48 passed`. Plain `uv run pytest` fails on
this Windows machine with "Failed to spawn: pytest ... Access is denied",
so call pytest through `python -m`.

## Site deploy (CI)

Workflow `Deploy project site` (`.github/workflows/site.yml`) runs on a
push to `main` that changes `site/**`, `docs/**`, `tools/**`,
`.gitmodules`, `CHANGELOG.md` or the workflow file, and on manual
`workflow_dispatch`. It needs the repo secrets `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`. A healthy run ends green and updates
`https://cli-tools-ae9.pages.dev`.
