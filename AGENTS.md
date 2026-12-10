# cli-tools

Planned umbrella repo for command-line tools. It holds no tool code yet.
Today it tracks only a README, the OKF bundle and a project-site config.

## Layout

- `README.md`: short repo overview.
- `site/site.config.json`: content for the combined project site
  (Cloudflare Pages, `https://cli-tools-ae9.pages.dev`).
- `.github/workflows/site.yml`: deploys the site through the reusable
  workflow `chirag127/project-pages/.github/workflows/deploy-site.yml@main`.
- `okf/`: knowledge bundle (OKF v0.3). Start at `okf/index.md`.

## Commands

There is no package manifest, so there are no build, test or lint
commands yet. Add them here, with healthy output, when the first tool lands.

Site deploy (CI only, no local command in this repo):

- Trigger: a push to `main` that touches `site/site.config.json`,
  `docs/**`, `CHANGELOG.md` or `.github/workflows/site.yml`, or a manual
  `workflow_dispatch`.
- Healthy result: the `Deploy project site` run on GitHub Actions ends
  green and the Pages URL serves the updated page.

Check the JSON config locally before a push:

```sh
node -e "JSON.parse(require('fs').readFileSync('site/site.config.json','utf8'));console.log('ok')"
```

Healthy output: `ok`.

## Constraints

- Public repo: no private details in any commit (no local user paths,
  work emails, internal hosts or secrets). Scan with betterleaks before
  each push.
- Default branch is `main`. Branches exist only while a PR is open.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- `site/dist/` and `.wrangler/` are local build output and stay ignored.
- Site secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) live only
  in GitHub Actions secrets.
- Keep the site config, README and OKF notes in sync when a tool is added.

## Knowledge

Detailed notes live in `okf/index.md` (architecture, commands).
