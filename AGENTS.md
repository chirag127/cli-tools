# cli-tools

Umbrella repo for command-line tools. It holds no tool code of its own.
Each tool is a submodule under `tools/`, and one combined project site
describes all of them.

Read [repository knowledge](./okf/index.md) and [workspace rules](C:/ws/AGENTS.md).
Each tool owns its leaf bundle. When publication is requested, commit and push
child changes before updating the umbrella gitlink.

## Layout

- `README.md`: repo overview and tool table.
- `tools/leak-finder`: submodule `chirag127/leak-finder`, pinned to
  `4b6d075` (its `main` is empty; that commit has the full source).
- `site/`: the project site. Next.js 16 static export, Fumadocs MDX and the
  `@chirag127/layout` shell (vendored tarball), same pattern as the
  agent-plugins umbrella site. Served on Cloudflare Pages at
  `https://cli-tools-ae9.pages.dev`.
  - `site/site.config.json`: tools, commands, privacy and terms data.
  - `site/scripts/prepare.ts`: generates the MDX pages, sitemap and
    `llms.txt` (gitignored output).
- `.github/workflows/site.yml`: checks, builds and deploys `site/out` to
  the Pages project `cli-tools`.
- `okf/`: knowledge bundle (OKF v0.3). Start at `okf/index.md`.

## Commands

Run `git submodule update --init` first. Site commands run in `site/`
(pnpm 12.28.0, Node.js 24.2 or later):

| Job | Command |
| --- | --- |
| Install | `pnpm install --frozen-lockfile` |
| Typecheck | `pnpm typecheck` |
| Lint | `pnpm lint` |
| Test | `pnpm test` |
| Build | `pnpm build` |
| JS budget | `pnpm check:budget` |
| Preview | `pnpm preview` |
| leak-finder tests (in `tools/leak-finder`) | `uv run --isolated --python 3.12 --extra dev python -m pytest -q` |

Healthy output:

```text
pnpm lint      Checked N files in ...ms. No fixes applied.
pnpm test      Tests  N passed (N)
pnpm build     postbuild: N routes present, 404.html and Pagefind present, ...
leak-finder    48 passed
```

`pnpm install` can take many minutes on this machine when other sessions
run installs and builds at the same time. It is slow, not stuck: run it in
the background with `--reporter=append-only` and a log file.

Use `python -m pytest`, not `pytest`: on this Windows machine the
`pytest.exe` shim fails with "Access is denied".

Site deploy runs in CI only: a push to `main` that touches `site/**`,
`tools/**`, `.gitmodules` or the workflow, or a manual `workflow_dispatch`.

## Constraints

- Public repo: no private details in any commit (no local user paths,
  work emails, internal hosts or secrets). Scan with betterleaks before
  each push.
- Only public tools go here. `chirag127/life-cli` is private and is not
  a submodule of this repo.
- Default branch is `main`; keep its history linear. Short-lived PR-topic
  branches may prepare a PR before it is open. This permission does not authorize
  automatic commits, pushes, worktrees, PR publication, or deployments. Do not
  switch a shared checkout with unrelated work or another active owner.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- Build output (`site/out`, `site/.next`, generated content) and
  `.wrangler/` stay ignored.
- Site secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) live only
  in GitHub Actions secrets.
- Keep the site config, README and OKF notes in sync when a tool is added.

## Knowledge

- Read `okf/index.md` first (architecture, commands, decisions).
- Follow OKF v0.3. Update supported facts in place. Preserve provenance and verification history; use OKF deprecation with a successor when retiring or moving a concept. Never create or append to `log.md`.
