---
type: Policy
title: CLI tools decisions
description: Which command-line tools are nested in cli-tools and why life-cli is not.
tags: [cli-tools, decisions, submodules, privacy]
generated: { by: "omp/gemini-4-carbon", at: "2026-12-22T20:00:00Z" }
x-legacy-verification-date: "2026-12-10"
---

# Decisions

## 2026-12-10: nest public tools only

- leak-finder is nested as `tools/leak-finder`, pinned to `4b6d075`,
  because its `main` is empty and that commit holds the full source with
  48 passing tests.
- life-cli is not nested. The owner made `chirag127/life-cli` private
  (grill round 13, p1), and its history holds personal financial data.
  This repo and its site are public, and the site workflow checks out
  submodules with the default token, which cannot read another private
  repo. life-cli belongs in the workspace as a private submodule instead.
- Other public CLI repos (for example `chirag127/ndns`) may be added
  later with the steps in `../README.md`.

## 2026-12-11: site on Next.js 16 + Fumadocs

- The owner decided to move all umbrella sites from Astro Starlight
  (built by `chirag127/project-pages`) to Next.js + Fumadocs (grill round
  16, n4; build order in round 21).
- `site/` copies the finished agent-plugins umbrella site and its page
  generator (cli template). Features in `site.config.json` may be strings
  or `{ title, description }` objects; `globalOptions` and `checkCommand`
  also render.
- The shell is `@chirag127/layout` 0.2.0 (vendored tarball): collapsible
  sidebar that peeks on hover, settings gear, reduced-motion aware.
- Hosting stays the existing Cloudflare Pages project `cli-tools`
  (`https://cli-tools-ae9.pages.dev`), and every old URL keeps its path.
