---
type: Architecture
description: The cli-tools repository holds no tool code yet; it tracks a README, this OKF bundle and a Cloudflare Pages project-site config.
tags: [cli-tools, architecture, site]
generated: { by: claude-code, at: 2026-12-10 }
---

# Architecture

Tracked files (checked with `git ls-files`, 2026-12-10):

- `README.md`, `AGENTS.md`, `okf/`.
- `site/site.config.json`: data for the project site. It follows the
  schema in `chirag127/project-pages` and lists one project, `cli-tools`,
  with empty features and commands and a privacy/terms block that says no
  data is handled.
- `.github/workflows/site.yml`: calls the reusable workflow
  `chirag127/project-pages/.github/workflows/deploy-site.yml@main` with
  `project-name: cli-tools`, `production-branch: main`, `submodules: "false"`.
- `.gitignore`: ignores `site/dist` and `.wrangler/` (local build output).

The site URL is `https://cli-tools-ae9.pages.dev`. The page build itself
lives in `project-pages`, not here. [LIKELY] A local `site/dist/` folder
shows it renders as an Astro Starlight site.

There is no package manifest, source folder, scripts or tests. The scope
of the tools is not recorded. [GUESS] The name suggests a collection of
command-line utilities.

Remote: `https://github.com/chirag127/cli-tools.git`, branch `main`.
