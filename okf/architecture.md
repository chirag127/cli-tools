---
type: Architecture
description: cli-tools is an umbrella repo; each tool is a submodule under tools/, and site/site.config.json drives one Cloudflare Pages project site.
tags: [cli-tools, architecture, site, submodules]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
---

# Architecture

Tracked files (2026-12-10):

- `README.md`, `AGENTS.md`, `LICENSE` (MIT), `okf/`.
- `.gitmodules` and `tools/leak-finder`: submodule
  `https://github.com/chirag127/leak-finder.git`, pinned to commit
  `4b6d075` ("docs: comprehensive README + topics", 2026-08-13).
- `site/site.config.json`: data for the project site. It follows the
  schema in `chirag127/project-pages` and lists one project,
  `leak-finder` (`type: cli`, `path: tools/leak-finder`).
- `.github/workflows/site.yml`: calls the reusable workflow
  `chirag127/project-pages/.github/workflows/deploy-site.yml@main` with
  `project-name: cli-tools`, `production-branch: main`,
  `submodules: "true"`.
- `.gitignore`: ignores `site/dist` and `.wrangler/` (local build output).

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

The page build lives in `project-pages`, not here. The site URL is
`https://cli-tools-ae9.pages.dev`. Its pages for each tool sit under
`/<slug>/` (home, install, commands, docs, changelog, privacy, terms).

Remote: `https://github.com/chirag127/cli-tools.git`, branch `main`.
