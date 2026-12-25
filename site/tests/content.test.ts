import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderPrivacy, renderTerms } from '../scripts/lib/legal.ts';
import { esc, mdToMdx, stripStarlightImports } from '../scripts/lib/text.ts';
import type { ProjectConfig } from '../scripts/lib/types.ts';
import { buildSite, loadConfig } from '../scripts/prepare.ts';

// URLs of the old Starlight site (https://cli-tools-ae9.pages.dev/sitemap-0.xml, 2026-12-11) that must keep working.
const OLD_URLS = [
  '/',
  '/projects/',
  '/compare/',
  '/changelog/',
  '/leak-finder/',
  '/leak-finder/changelog/',
  '/leak-finder/commands/',
  '/leak-finder/configuration/',
  '/leak-finder/docs/',
  '/leak-finder/features/',
  '/leak-finder/install/',
  '/leak-finder/privacy/',
  '/leak-finder/source/',
  '/leak-finder/support/',
  '/leak-finder/terms/',
  '/leak-finder/usage/',
];

describe('site content', () => {
  const { site } = buildSite(loadConfig());

  it('keeps every old URL path', () => {
    for (const url of OLD_URLS) expect(site.routes).toContain(url);
  });

  it('has privacy and terms pages for every tool', () => {
    expect(site.projects.length).toBeGreaterThanOrEqual(1);
    for (const project of site.projects) {
      const slugs = project.pages.map((page) => page.slug);
      expect(slugs).toContain('privacy');
      expect(slugs).toContain('terms');
      expect(slugs[0]).toBe('');
    }
  });

  it('has no duplicate routes', () => {
    expect(new Set(site.routes).size).toBe(site.routes.length);
  });
});

describe('stagnant file review', () => {
  const repoRoot = resolve(import.meta.dirname, '..', '..');

  it('covers standard build/output ignores in root .gitignore', () => {
    const gitignore = readFileSync(join(repoRoot, '.gitignore'), 'utf8');
    for (const pattern of ['node_modules/', '.next/', 'out/', 'dist/', '*.log', '.DS_Store']) {
      expect(gitignore).toContain(pattern);
    }
  });

  it('uses a recent legal lastUpdated date in site.config.json', () => {
    const config = JSON.parse(readFileSync(join(repoRoot, 'site', 'site.config.json'), 'utf8'));
    const updated = config.projects[0].legal.lastUpdated;
    const days = (Date.now() - new Date(updated).getTime()) / (1000 * 60 * 60 * 24);
    expect(days).toBeLessThan(7);
  });

  it('does not reference a stale workspace path in AGENTS.md', () => {
    const agents = readFileSync(join(repoRoot, 'AGENTS.md'), 'utf8');
    expect(agents).not.toContain('C:/ws/');
  });
});

describe('text helpers', () => {
  it('escapes MDX-sensitive characters in config text', () => {
    expect(esc('a <b> {c} *d*')).toBe('a &lt;b&gt; \\{c\\} \\*d\\*');
  });

  it('keeps code but escapes braces and tags in Markdown', () => {
    const out = mdToMdx('Use `<tool>` and {x} <https://a.b>\n\n```\n{ "k": 1 } <x>\n```');
    expect(out).toContain('`<tool>`');
    expect(out).toContain('\\{x\\}');
    expect(out).toContain('[https://a.b](https://a.b)');
    expect(out).toContain('{ "k": 1 } <x>');
  });

  it('drops Starlight component imports', () => {
    expect(stripStarlightImports("import { Aside } from '@astrojs/starlight/components';\n\nText")).toBe('Text');
  });
});

describe('legal pages', () => {
  const project: ProjectConfig = {
    slug: 'demo',
    name: 'demo',
    type: 'cli',
    repoUrl: 'https://github.com/example/demo',
    summary: 'Demo.',
    legal: {
      lastUpdated: '2026-12-09',
      dataCollected: [],
      dataStored: [],
      dataSent: 'needs review',
      retention: 'Nothing is kept.',
      permissions: [],
    },
  };

  it('shows the given date and flags needs-review fields', () => {
    const privacy = renderPrivacy(project, project.legal as NonNullable<ProjectConfig['legal']>);
    expect(privacy).toContain('Last updated: 2026-12-09');
    expect(privacy).toContain('Needs review');
  });

  it('links terms to the privacy policy on this site', () => {
    expect(renderTerms(project, project.legal as NonNullable<ProjectConfig['legal']>)).toContain('(/demo/privacy/)');
  });
});
