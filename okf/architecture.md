---
type: Architecture
title: CLI tools architecture
description: cli-tools is an umbrella repo; each tool is a submodule under tools/, and site/ is a Next.js 16 static export with Fumadocs content deployed to one Cloudflare Pages project.
tags: [cli-tools, architecture, site, submodules]
generated: { by: "omp/gemini-4-carbon", at: "2026-12-22T20:00:00Z" }
x-legacy-verification-date: "2026-12-11"
---

# Architecture

Tracked files (2026-12-11):

- `README.md`, `AGENTS.md`, `LICENSE` (MIT), `okf/`.
- `.gitmodules` and `tools/leak-finder`: submodule
  `https://github.com/chirag127/leak-finder.git`, pinned to commit
  `4b6d075` ("docs: comprehensive README + topics", 2026-08-13).
- `site/`: the project site, same pattern as the agent-plugins umbrella
  site (Next.js 16 static export, Fumadocs MDX, `@chirag127/layout` shell
  from `site/vendor/chirag127-layout-0.2.0.tgz`, Tailwind 4, Pagefind).
  - `site/site.config.json`: one project, `leak-finder` (`type: cli`,
    `path: tools/leak-finder`). Same schema as `chirag127/project-pages`.
  - `site/scripts/prepare.ts` and `site/scripts/lib/`: build-time page
    generation (port of the project-pages cli template). It writes
    `content/docs/**.mdx`, `lib/generated/site.json` and the files in
    `public/` (sitemap, robots, `llms*.txt`). All of it is gitignored.
  - `site/app/`: home, `/projects/`, `/compare/`, `/changelog/` and the
    catch-all doc route `[...slug]`.
- `.github/workflows/site.yml`: checks, builds and deploys `site/out` to
  the Cloudflare Pages project `cli-tools`.
- `.gitignore`: ignores `site/dist` and `.wrangler/` (old local output).

## leak-finder pin

The leak-finder commit `9dbc1ab` ("chore: sync before VM migration",
2026-11-26) deleted all 27 files, so its `main` tree is empty. The pin
points at the last full commit. The site's install commands use the same
commit: `uv tool install git+https://github.com/chirag127/leak-finder@4b6d075`.
leak-finder is not on PyPI (`https://pypi.org/pypi/leak-finder/json`
returned 404 on 2026-12-10), although its own README shows a PyPI badge.

When leak-finder `main` gets its code back, move the pin to the new tip
and change the install commands to the plain repo URL.

## Site

The site URL is `https://cli-tools-ae9.pages.dev`. Every URL of the old
Starlight site still works (each page is a folder with `index.html`):
`/`, `/projects/`, `/compare/`, `/changelog/` and, for each tool,
`/<slug>/` plus `install`, `commands`, `docs`, `features`, `usage`,
`configuration`, `changelog`, `privacy`, `terms`, `source` and `support`.
`site/tests/content.test.ts` checks that list.

Remote: `https://github.com/chirag127/cli-tools.git`, branch `main`.
