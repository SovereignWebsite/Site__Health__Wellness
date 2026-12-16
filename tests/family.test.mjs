// The health family (Site__Health 3b60e77 overlay/files/family, attested by Semgrep; roll-out by cl-1.health.conductor,
// 16 Dec 2026) and the family CSP on every page. After Site__Health__Shoulder review/family-csp (94d8850, 4a6852a,
// cl-1.google.dev gen 8 review SH-1: the whole CSP value is checked, not a prefix).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');
const sha = (p) => createHash('sha256').update(readFileSync(join(root, p))).digest('hex');
const pages = (dir) => readdirSync(join(root, dir)).flatMap((n) => {
  const p = join(dir, n);
  return statSync(join(root, p)).isDirectory() ? pages(p) : n === 'index.html' ? [p] : [];
});
// This site's own seed pages; the pages the sync writes are checked by tests/template-sync.test.mjs.
const all = ['site/start/index.html', 'site/agents/index.html', 'site/admin/index.html', 'site/policy/index.html'];

test('the family files are byte for byte Site__Health 60eaf7b (the hub\'s Wellness cut-over, attested Site__Agent__Security f83aef7)', () => {
  const pins = {
    'site/family/family.json': 'c464d249a6f8372db2ec2c3ca42df266c20844792f725733f5b1b418210bf9a3',
    'site/family/health-family.css': 'cacf305f2d064d68fa89ea6b5bf80f092b6bd03c81d33e8f4d098b7766dbc8a0',
    'site/family/health-family.mjs': '282ad6929e2d03b08c6cc59c3ca73f3754983c30538f86d41ccc05c3f06b8fea',
    'site/family/fonts/DMSans_400Regular.woff': '526a747ed43de2b823a6678ca214cb691be0a75b9ed8fc40cd92e8809b881427',
    'site/family/fonts/DMSans_700Bold.woff': '0d9f38fa8d524dacae577263afa3df290c80deef2ae0b0c211800013881c4a79',
    'site/family/fonts/OFL.txt': '9af36190332437f5ecd09974de43c1f7c77a310a996cdd8ceb25628b458840e1',
  };
  for (const [p, h] of Object.entries(pins)) assert.equal(sha(p), h, p);
  assert.deepEqual(readdirSync(join(root, 'site/family')).sort(), ['family.json', 'fonts', 'health-family.css', 'health-family.mjs']);
  assert.deepEqual(readdirSync(join(root, 'site/family/fonts')).sort(), ['DMSans_400Regular.woff', 'DMSans_700Bold.woff', 'OFL.txt']);
});

test('every page carries one family bar, and nothing links My Knee Score', () => {
  for (const p of all) {
    const h = read(p);
    assert.equal(h.split('<link rel="stylesheet" href="/family/health-family.css">').length, 2, p);
    assert.equal(h.split('<script type="module" src="/family/health-family.mjs"></script>').length, 2, p);
    assert.equal(h.split('<nav class="health-sites" aria-label="Health family" data-health-family></nav>').length, 2, p);
    assert.ok(!h.toLowerCase().includes('mykneescore'), p);
  }
});

test('the home page lists the family: live sites linked, the others named but not linked', () => {
  const h = read('site/index.html');
  const start = h.indexOf('<ul class="health-family-list">');
  assert.ok(start > 0);
  const sec = h.slice(start, h.indexOf('</ul>', start));
  for (const s of JSON.parse(read('site/family/family.json')).sites) {
    assert.ok(sec.includes(s.name), s.id);
    assert.equal(sec.includes(`<a href="${s.url}">${s.name}</a>`), s.live === true, s.id);
  }
});

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'";

test('every page has one family CSP, whole value, and no inline style, script or handler', () => {
  for (const p of all) {
    const h = read(p);
    assert.equal((h.match(/http-equiv="Content-Security-Policy"/g) || []).length, 1, p);
    const csp = h.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/);
    assert.ok(csp, p);
    assert.equal(csp[1], CSP, p);
    assert.ok(!/<style[\s>]/.test(h) && !/\sstyle="/.test(h) && !/\son[a-z]+="/.test(h), p);
    for (const m of h.matchAll(/<script\b([^>]*)>/g)) assert.match(m[1], /\ssrc="/, p);
  }
});

test('the local menu is Wellness\'s menu in family.json, and every seed page with header.top shows it (cg-1 PR #3)', () => {
  const fam = JSON.parse(read('site/family/family.json'));
  const menu = fam.sites.find((s) => s.id === 'wellness').menu;
  assert.deepEqual(JSON.parse(read('tools/local-menu.json')), menu);
  const seed = pages('site').filter((p) => /<header class="top(?: guide-head)?">/.test(read(p)));
  assert.ok(seed.length >= 4, 'admin, agents, policy and start (the home is the check-up\'s masthead page)');
  for (const p of seed) {
    const h = read(p);
    for (const [title, url] of menu.links) assert.ok(h.includes(`href="${url}"`) && h.includes(`>${title}</a>`), `${p}: ${title}`);
    assert.ok(h.includes('<link rel="stylesheet" href="/assets/local-nav.css">'), p);
  }
});

test('the masthead pages show the same menu, built by the sync from family.json, with For clinics', () => {
  const menu = JSON.parse(read('site/family/family.json')).sites.find((s) => s.id === 'wellness').menu;
  const nav = '<nav class="local-links" aria-label="Health check">' + menu.links.map(([t, u]) => `<a href="${u}">${t}</a>`).join('') + '</nav>';
  const mast = pages('site').filter((p) => !p.startsWith('site/api') && read(p).includes('<header class="mast'));
  assert.ok(mast.length >= 10, `${mast.length} masthead pages`);
  for (const p of mast) {
    const h = read(p).replace(/ aria-current="page"/g, '');
    assert.ok(h.includes(nav), `${p}: the menu`);
    assert.ok(h.includes(`<a class="clinic" href="${menu.clinic[1]}">${menu.clinic[0]} <span aria-hidden="true">↗</span></a>`), `${p}: For clinics`);
  }
});
