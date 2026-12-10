# cli-tools

Umbrella repo for command-line tools. It holds no tool code of its own.
Each tool is a submodule under `tools/`, and one combined project site
describes all of them.

## Layout

- `README.md`: repo overview and tool table.
- `tools/leak-finder`: submodule `chirag127/leak-finder`, pinned to
  `4b6d075` (its `main` is empty; that commit has the full source).
- `site/site.config.json`: content for the combined project site
  (Cloudflare Pages, `https://cli-tools-ae9.pages.dev`).
- `.github/workflows/site.yml`: deploys the site through the reusable
  workflow `chirag127/project-pages/.github/workflows/deploy-site.yml@main`
  with `submodules: "true"`.
- `okf/`: knowledge bundle (OKF v0.3). Start at `okf/index.md`.

## Commands

There is no package manifest at the root. Checks:

| Job | Command |
| --- | --- |
| Config check | `node -e "JSON.parse(require('fs').readFileSync('site/site.config.json','utf8'));console.log('ok')"` |
| Site build (from a project-pages checkout) | `node bin/build-site.ts --repo ../cli-tools --config ../cli-tools/site/site.config.json --out <tmp dir> --strict-links` |
| leak-finder tests (in `tools/leak-finder`) | `uv run --isolated --python 3.12 --extra dev python -m pytest -q` |

Healthy output:

```text
ok
Built 1 projects, ... project pages, into ...
48 passed
```

Use `python -m pytest`, not `pytest`: on this Windows machine the
`pytest.exe` shim fails with "Access is denied".

Site deploy runs in CI only: a push to `main` that touches `site/**`,
`docs/**`, `tools/**`, `.gitmodules`, `CHANGELOG.md` or the workflow, or a
manual `workflow_dispatch`.

## Constraints

- Public repo: no private details in any commit (no local user paths,
  work emails, internal hosts or secrets). Scan with betterleaks before
  each push.
- Only public tools go here. `chirag127/life-cli` is private and is not
  a submodule of this repo.
- Default branch is `main`. Branches exist only while a PR is open.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- `site/dist/` and `.wrangler/` are local build output and stay ignored.
- Site secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) live only
  in GitHub Actions secrets.
- Keep the site config, README and OKF notes in sync when a tool is added.

## Knowledge

- Read `okf/index.md` first (architecture, commands, decisions).
- Follow OKF v0.3. Update or delete stale notes in place; never mark them
  deprecated and never create `log.md`.
