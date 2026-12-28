---
okf_version: "0.3"
title: cli-tools knowledge
description: Durable knowledge for the cli-tools umbrella repository, which nests public command-line tools as submodules and builds one project site for them.
license: MIT
---

# cli-tools knowledge

Repository-local durable knowledge lives in this plain Markdown bundle.
The always-loaded summary is `../AGENTS.md`.

- Keep this index lean; link focused notes for verified facts, decisions, gotchas, and reproducible checks.
- Keep source context and uncertainty with each note; never store secrets or full transcripts.
- Update supported facts in place. Preserve provenance and verification history; use OKF deprecation with a successor when retiring or moving a concept. Never create or append to `log.md`.
- Shared workspace guidance and cross-repository navigation live in the parent workspace OKF index.

## Child repositories

- [leak-finder](../tools/leak-finder/okf/index.md): local bank-statement analysis, commands, and privacy boundaries.

The umbrella owns the shared project site and catalog. Child repositories own their
implementation and knowledge. When publication is requested, commit and push child
changes before updating the umbrella gitlink.

## Topics

- [architecture](architecture.md): repository layout, submodules and the project-site deploy.
- [commands](commands.md): checks, the local site build and the tool tests.
- [decisions](decisions.md): which tools are nested here and why.
