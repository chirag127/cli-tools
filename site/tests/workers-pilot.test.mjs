// Local synthetic-export contract, not production/Pages parity.
// Run: WRANGLER_PATH=<installed wrangler package> node --test tests/workers-pilot.test.mjs
// No installs, builds, provider credentials, deployments, or remote bindings.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const site = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);

function get(url, path, { method = 'GET', headers = {} } = {}) {
  // Keep the raw request target: fetch/new URL would normalize traversal probes.
  return new Promise((resolveResponse, reject) => {
    const req = request({ hostname: '127.0.0.1', port: url.port, path, method, headers }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('error', reject);
      res.on('end', () => resolveResponse({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks),
      }));
    });
    req.setTimeout(5000, () => req.destroy(new Error('Local asset request timed out')));
    req.on('error', reject);
    req.end();
  });
}

// Cloudflare API and behavior references:
// https://developers.cloudflare.com/workers/wrangler/api/#createtestharness
// https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/
// https://developers.cloudflare.com/workers/static-assets/headers/
test('installed Wrangler/workerd serves the assets-only pilot locally', { timeout: 30000 }, async (t) => {
  const pilot = JSON.parse(await readFile(join(site, 'wrangler.pilot.jsonc'), 'utf8'));
  // Refuse added scripts, bindings, builds, or routes before passing this to Wrangler.
  assert.deepEqual(Object.keys(pilot).sort(), [
    'assets', 'compatibility_date', 'dev', 'name', 'preview_urls', 'routes', 'send_metrics', 'workers_dev',
  ].sort());
  assert.equal(pilot.workers_dev, false);
  assert.equal(pilot.preview_urls, false);
  assert.equal(pilot.send_metrics, false);
  assert.deepEqual(pilot.routes, []);
  assert.deepEqual(pilot.dev, { ip: '127.0.0.1', local_protocol: 'http' });
  assert.deepEqual(pilot.assets, {
    directory: './out', html_handling: 'force-trailing-slash', not_found_handling: '404-page',
  });

  const fixture = await mkdtemp(join(tmpdir(), 'workers-assets-pilot-'));
  const oldCwd = process.cwd();
  const oldFetch = globalThis.fetch;
  const settings = {
    WRANGLER_SEND_METRICS: 'false',
    WRANGLER_SEND_ERROR_REPORTS: 'false',
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
    CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false',
    WRANGLER_LOG_PATH: join(fixture, 'wrangler.log'),
  };
  const previous = Object.fromEntries(Object.keys(settings).map((key) => [key, process.env[key]]));
  let server;
  try {
    Object.assign(process.env, settings);
    globalThis.fetch = (input, init) => {
      const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
      assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname), 'Only loopback fetch is allowed');
      return oldFetch(input, init);
    };
    const files = {
      'out/index.html': '<!doctype html><title>Pilot home</title>',
      'out/projects/index.html': '<!doctype html><title>Pilot projects</title>',
      'out/404.html': '<!doctype html><title>Pilot missing</title>',
      'out/_next/static/chunks/pilot.mjs': 'export const pilot = true;\n',
      'out/pagefind/pagefind.js': 'export const pagefind = true;\n',
      'out/pagefind/pagefind.wasm': Buffer.from([0, 97, 115, 109, 1, 0, 0, 0]),
      'out/pagefind/pilot.pf_meta': Buffer.from([1, 2, 3]),
      'out/pagefind/pilot.pf_index': Buffer.from([4, 5, 6]),
      'out/pagefind/pilot.pf_fragment': Buffer.from([7, 8, 9]),
      'out/pagefind/pilot.pagefind': Buffer.from([10, 11, 12]),
      // Synthetic header rule only; does not assert the real export has this policy.
      'out/_headers': '/*\n  X-Content-Type-Options: nosniff\n',
      'outside.txt': 'OUTSIDE-ASSET-ROOT-SENTINEL',
    };
    for (const [path, content] of Object.entries(files)) {
      await mkdir(dirname(join(fixture, path)), { recursive: true });
      await writeFile(join(fixture, path), content);
    }
    await writeFile(join(fixture, 'wrangler.jsonc'), JSON.stringify(pilot));
    let wrangler;
    try {
      wrangler = require(process.env.WRANGLER_PATH ? resolve(oldCwd, process.env.WRANGLER_PATH) : 'wrangler');
    } catch (cause) {
      throw new Error('RUNTIME BLOCKER: provide WRANGLER_PATH pointing to an existing runnable Wrangler; no install is attempted', { cause });
    }
    server = wrangler.createTestHarness({ root: fixture, workers: [{ configPath: './wrangler.jsonc' }] });
    let url;
    try {
      ({ url } = await server.listen());
    } catch (cause) {
      throw new Error('RUNTIME BLOCKER: installed Wrangler/workerd could not start; routing acceptance is UNTESTED', { cause });
    }
    assert.equal(url.hostname, '127.0.0.1');

    await t.test('folder HTML and query-preserving 307 canonical redirects', async () => {
      for (const path of ['/', '/projects/']) {
        const response = await get(url, path);
        assert.equal(response.status, 200);
        assert.match(response.headers['content-type'], /^text\/html(?:;|$)/);
        assert.equal(response.body.toString(), files[`out${path}index.html`]);
      }
      for (const path of ['/projects', '/projects/index.html']) {
        const response = await get(url, `${path}?q=two%20words&tag=a&tag=b`);
        assert.equal(response.status, 307);
        assert.equal(response.headers.location, '/projects/?q=two%20words&tag=a&tag=b');
      }
      t.diagnostic('Workers documents 307. Browser preview helper uses 308; CLI helper uses 307. This is not helper equivalence.');
    });

    await t.test('module, WebAssembly, and Pagefind binary MIME types and bytes', async () => {
      const types = {
        '_next/static/chunks/pilot.mjs': /^(text|application)\/javascript(?:;|$)/,
        'pagefind/pagefind.js': /^(text|application)\/javascript(?:;|$)/,
        'pagefind/pagefind.wasm': /^application\/wasm(?:;|$)/,
        // Installed Miniflare omits unknown-extension MIME headers locally.
        // This records a runtime gap, not equivalence to the preview helpers.
        'pagefind/pilot.pf_meta': null,
        'pagefind/pilot.pf_index': null,
        'pagefind/pilot.pf_fragment': null,
        'pagefind/pilot.pagefind': null,
      };
      for (const [path, mime] of Object.entries(types)) {
        const response = await get(url, `/${path}`);
        assert.equal(response.status, 200, path);
        if (mime === null) assert.equal(response.headers['content-type'], undefined, path);
        else assert.match(response.headers['content-type'], mime, path);
        assert.deepEqual(response.body, Buffer.from(files[`out/${path}`]), path);
      }
      t.diagnostic('MIME GAP: local Miniflare omits Content-Type for Pagefind binary extensions; preview helpers use application/octet-stream. Production MIME is UNTESTED.');
    });

    await t.test('missing HTML and assets both return the custom HTML 404, never the home page', async () => {
      for (const path of ['/missing/', '/missing.html', '/_next/static/missing.mjs', '/pagefind/missing.pf_index']) {
        const response = await get(url, path);
        assert.equal(response.status, 404, path);
        assert.match(response.headers['content-type'], /^text\/html(?:;|$)/, path);
        assert.equal(response.body.toString(), files['out/404.html'], path);
        assert.equal(response.headers['x-content-type-options'], 'nosniff');
      }
    });

    await t.test('raw traversal requests cannot read a sibling of the asset root', async () => {
      for (const path of ['/../outside.txt', '/%2e%2e%2foutside.txt', '/..%5coutside.txt', '/%252e%252e%252foutside.txt']) {
        let response = await get(url, path);
        assert.equal(response.body.includes(Buffer.from(files['outside.txt'])), false, path);
        // Encoded separators may canonicalize before asset matching. Follow only
        // same-origin redirects, and require a final non-disclosing 404.
        for (let hop = 0; response.status === 307 && hop < 3; hop++) {
          const location = new URL(response.headers.location, url);
          assert.equal(location.origin, url.origin, path);
          response = await get(url, location.pathname + location.search);
          assert.equal(response.body.includes(Buffer.from(files['outside.txt'])), false, path);
        }
        assert.equal(response.status, 404, path);
      }
    });

    await t.test('default cache headers, conditional GET, HEAD, and synthetic header rules', async () => {
      const response = await get(url, '/projects/');
      assert.equal(response.headers['cache-control'], 'public, max-age=0, must-revalidate');
      assert.ok(response.headers.etag);
      assert.equal(response.headers['x-content-type-options'], 'nosniff');
      const cached = await get(url, '/projects/', { headers: { 'If-None-Match': response.headers.etag } });
      assert.equal(cached.status, 304);
      assert.equal(cached.body.length, 0);
      const head = await get(url, '/projects/', { method: 'HEAD' });
      assert.equal(head.status, 200);
      assert.equal(head.body.length, 0);
      assert.equal(head.headers['content-type'], response.headers['content-type']);
      const hidden = await get(url, '/_headers');
      assert.equal(hidden.status, 404);
      assert.equal(hidden.body.toString(), files['out/404.html']);
    });
  } finally {
    try {
      await server?.close();
    } finally {
      globalThis.fetch = oldFetch;
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      // Keep cwd outside the fixture: esbuild's process-wide service inherits it.
      await rm(fixture, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }
});
