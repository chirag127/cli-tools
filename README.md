# cli-tools

The umbrella repository for command-line tools by chirag127. It holds one combined project site, built with [project-pages](https://github.com/chirag127/project-pages) and the default Astro Starlight look.

Site: <https://cli-tools-ae9.pages.dev>

## Tools

Each tool lives in its own repository, added here as a submodule under `tools/`.

| Tool | Repository | State |
| --- | --- | --- |
| leak-finder | [leak-finder](https://github.com/chirag127/leak-finder) | Version 0.1.0, Python. Finds money leaks in Indian bank statement PDFs. Not on PyPI. |

The main branch of leak-finder is empty right now. Its submodule is pinned to commit `4b6d075`, the last commit with the full source, so the site reads the real code.

## Install a tool

```sh
uv tool install git+https://github.com/chirag127/leak-finder@4b6d075
leak-finder --version
```

## Layout

- `site/site.config.json`: tools, summaries, commands, privacy and terms data.
- `tools/`: the tool repositories as submodules.
- `.github/workflows/site.yml`: builds and deploys the site to Cloudflare Pages.
- `okf/`: the OKF knowledge bundle. Start at `okf/index.md`.

## Build the site locally

From a checkout of project-pages next to this repository:

```sh
git -C ../cli-tools submodule update --init
node bin/build-site.ts --repo ../cli-tools --config ../cli-tools/site/site.config.json --out dist --strict-links
```

Healthy output ends with `Built 1 projects, ... project pages`.

## Add a tool

1. `git submodule add https://github.com/chirag127/<repo>.git tools/<repo>`
2. Add a project to `site/site.config.json` with `"type": "cli"` and `"path": "tools/<repo>"`. Write every fact from the tool's source.
3. Push to `main`. The site workflow deploys it.

Private tools are not added here, because this repository and its site are public.

## License

MIT. See [LICENSE](LICENSE). Each tool has its own license in its repository.
