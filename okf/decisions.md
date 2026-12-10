---
type: Decision
description: Which command-line tools are nested in cli-tools and why life-cli is not.
tags: [cli-tools, decisions, submodules, privacy]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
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
