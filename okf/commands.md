---
type: Reference
title: CLI tools commands
description: Checks for cli-tools - site install, typecheck, lint, test, build, JS budget and preview in site/, plus the leak-finder test suite.
tags: [cli-tools, commands, ci]
generated: { by: "omp/gemini-4-carbon", at: "2026-12-22T20:00:00Z" }
x-legacy-verification-date: "2026-12-11"
---

# Commands

There is no package manifest at the root. The site has its own
`site/package.json` (pnpm 12.28.0, Node.js 24.2 or later). Run
`git submodule update --init` first: the pages read `tools/leak-finder`.

## Site checks (in `site/`)

| Job | Command | Healthy output |
| --- | --- | --- |
| Install | `pnpm install --frozen-lockfile` | `Done in ...` |
| Typecheck | `pnpm typecheck` | no errors, exit 0 |
| Lint | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Test | `pnpm test` | `Tests  N passed (N)` |
| Build | `pnpm build` | ends with `postbuild: N routes present, ...` |
| JS budget | `pnpm check:budget` | every page under 300 KB gzip first-load JS |
| Preview | `pnpm preview` | serves `out/` on a local port |

`pnpm build` runs `scripts/prepare.ts` (writes the MDX pages, sitemap and
`llms.txt`), `next build --webpack`, Pagefind and `scripts/postbuild.ts`.
Postbuild fails when a route has no `index.html` or `out/` holds more than
19,000 files.

## Slow install on this machine (2026-12-11)

`pnpm install` took many minutes here, and an earlier build gave up on it as
"stalled". It was not stalled: the log (`--reporter=append-only`) showed
`downloaded 0` and steady progress of about one package per second. All
packages came from the local store; the slow part was linking files while
about 25 other pnpm installs and Next.js builds ran at once, with Defender
real-time scanning on. Run the install in the background with
`--reporter=append-only > <log>` and watch the log instead of waiting on it.

## leak-finder tests

In `tools/leak-finder`:

```sh
uv run --isolated --python 3.12 --extra dev python -m pytest -q
```

Healthy output (2026-12-10): `48 passed`. Plain `uv run pytest` fails on
this Windows machine with "Failed to spawn: pytest ... Access is denied",
so call pytest through `python -m`.

## Site deploy (CI)

Workflow `Project site` (`.github/workflows/site.yml`) runs on a push to
`main` that changes `site/**`, `tools/**`, `.gitmodules` or the workflow
file, and on manual `workflow_dispatch`. Pull requests run the checks
without deploying. It runs install, typecheck, lint, test, build and the
JS budget, then `wrangler pages deploy site/out --project-name=cli-tools`.
It needs the repo secrets `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`. A healthy run ends green and updates
`https://cli-tools-ae9.pages.dev`.
