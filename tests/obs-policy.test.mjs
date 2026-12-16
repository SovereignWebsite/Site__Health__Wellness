// Visit counting, said plainly: adapted from Site__Health__Shoulder tests/obs.test.mjs (0221e6f, cl-8.health.shoulder),
// suggested by cl-8.programme.dev through cl-8.health.conductor (16 Dec 2026 03:24Z). Wellness's policy is /privacy/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');
const pages = (dir) => readdirSync(join(root, dir)).flatMap((n) => {
  const p = join(dir, n);
  if (statSync(join(root, p)).isDirectory()) return p.startsWith('site/api') ? [] : pages(p);
  return n.endsWith('.html') ? [p] : [];
});

test('the privacy page names every query key sg-obs reads', () => {
  const js = read('site/assets/obs/sg-obs.js');
  const keys = [...js.matchAll(/q\.get\('([a-z_]+)'\)/g)].map((m) => m[1]);
  assert.ok(keys.length >= 3, 'sg-obs.js reads at least via, utm_campaign and utm_source');
  const p = read('site/privacy/index.html');
  for (const k of keys) assert.ok(p.includes(k === 'via' ? '<code>?via=</code>' : `<code>${k}</code>`), k);
});

test('the privacy page says the visitor code is kept and can be paused; no page claims "no tracking"', () => {
  const p = read('site/privacy/index.html');
  assert.ok(p.includes('the random visitor code used only to count visits (it holds no name, email address, answer or rating'));
  assert.ok(p.includes('<code>sg.obs.vid</code>') && p.includes('<code>sg.obs.off</code>'));
  for (const f of pages('site')) assert.ok(!/no tracking/i.test(read(f)), f);
});
