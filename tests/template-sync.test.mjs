// Site__Health__Wellness is a white label of the health-check template (tools/sync-template.sh), the check-up moved here
// from Site__Health at its commit 4430a7c (cl-1.health.site's cut-over, 16 Dec 2026), with these tests adapted from its
// tests/template-sync.test.mjs. They fail the deploy if a synced file was edited by hand, if a page of the doctor view
// came back, if the overlay stopped applying, or if a setting that finds people's existing files in their Drive changed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('site/template.json', 'utf8'));
const walkJs = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walkJs(`${dir}/${e.name}`) : /\.m?js$/.test(e.name) ? [`${dir}/${e.name}`] : []);
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

test('the manifest pins one full template commit', () => {
  assert.match(manifest.template.commit, /^[0-9a-f]{40}$/);
  assert.equal(manifest.template.repository, 'https://github.com/SovereignWebsite/Site__Template__Health-Check');
});

test('every synced file is as the sync wrote it (no hand edits)', () => {
  const changed = Object.entries(manifest.files).filter(([p, f]) => !existsSync(`site/${p}`) || sha(`site/${p}`) !== f.written).map(([p]) => p);
  assert.deepEqual(changed, []);
});

test('copied files are byte for byte the template', () => {
  const differ = Object.entries(manifest.files).filter(([, f]) => f.how === 'copied' && f.template !== f.written).map(([p]) => p);
  assert.deepEqual(differ, []);
});

// Agent access and its demo stay off until Dinis decides (cl-1.health.conductor, 14 Dec 2026): this site's own
// site-settings.mjs (overlay) is empty, with the named export api.mjs imports. The template's family-profile test,
// adapted here by the sync (tests/family-profile.test.mjs), checks live, rehearsal and example.
test('site-settings.mjs is this site\'s own, empty, with the named export', async () => {
  assert.equal(manifest.files['js/site-settings.mjs'].how, 'overlay');
  const src = readFileSync('site/js/site-settings.mjs', 'utf8');
  assert.match(src, /export const siteSettings = Object\.freeze\(\{\}\);/);
  assert.doesNotMatch(src.replace(/^\s*\/\/.*$/gm, ''), /agentAccess|sharing/);
  const { siteSettings } = await import(new URL('../site/js/site-settings.mjs', import.meta.url));
  assert.deepEqual({ ...siteSettings }, {});
  assert.equal(manifest.tools['tests/family-profile.test.mjs'].how, 'transformed');
  assert.deepEqual(manifest.overrides, {});
});

test('phase one: no doctor view, articles or presentations, no link to them', () => {
  assert.equal(existsSync('site/doctor/index.html'), false);
  assert.equal(existsSync('site/articles'), false);
  assert.equal(existsSync('site/presentations'), false);
  for (const d of ['sharing', 'example-sharing', 'customise']) assert.equal(existsSync(`site/${d}`), false, d);
  assert.equal(existsSync('site/js/doctor-page.mjs'), false);
  for (const p of Object.keys(manifest.files).filter((p) => p.endsWith('.html'))) {
    assert.doesNotMatch(readFileSync(`site/${p}`, 'utf8'), /<a [^>]*href="[^"]*(doctor|articles|presentations|sharing|customise)\/[^"]*"/, p);
  }
});

test('the overlay applied: config, domain, credit', () => {
  const config = readFileSync('site/js/health-config.mjs', 'utf8');
  assert.match(config, /origin: 'https:\/\/wellness\.health\.sovereignweb\.site'/);
  assert.match(config, /storePrefix: 'health'/);
  for (const [p, f] of Object.entries(manifest.files).filter(([p]) => p.endsWith('.html'))) {
    const s = readFileSync(`site/${p}`, 'utf8');
    // The template's address appears only as a link to it ("based on the health check template"), never in a head.
    assert.doesNotMatch(s.split('<a href="https://health-check.template.sovereignweb.site/">').join(''), /health-check\.template\.sovereignweb\.site/, p);
    if (/<header class="mast">/.test(s)) {
      assert.match(s, /Technology by <a href="https:\/\/riskmandate\.ai\/">RiskMandate<\/a>/, p);
      assert.match(s, /aria-current="page">Wellness</, p);
      assert.doesNotMatch(s, /Please enter test data only/, p);
      assert.doesNotMatch(s, /Sponsored by/, `${p}: no sponsor named until one is given for Wellness`);
      assert.match(s, /<nav class="health-sites"/, p);
      assert.doesNotMatch(s, /<nav class="family-bar"/, `${p}: the template's own bar gives way to the health family bar`);
      assert.match(s, /<script type="module" src="\/js\/health-nav\.mjs"><\/script>/, `${p}: the signed-in navigation`);
      assert.equal((s.match(/<footer\b/g) || []).length, 1, `${p}: one footer`);
    }
    assert.notEqual(f.how, undefined);
  }
});

test('the privacy page says what Dinis asked for', () => {
  const s = readFileSync('site/privacy/index.html', 'utf8');
  assert.match(s, /special category data under UK GDPR/);
  assert.match(s, /information, not medical advice/i);
  assert.match(s, /id="delete">Deleting</);
  assert.match(s, /does not share your data with anyone, including doctors/);
  assert.match(s, /None of your health data/);
});

// cl-1.google.dev, review of bf4d8ba (M1): before 9ffd155 the template hard-coded its own origin and app data file
// names in its JavaScript, so a Google client here would have used the health check's key and sheet.
test('no Google client id while any synced script still names the template domain', () => {
  const config = readFileSync('site/js/health-config.mjs', 'utf8');
  const clientId = (config.match(/clientId:\s*'([^']*)'/) || [])[1];
  assert.notEqual(clientId, undefined, 'health-config.mjs names a clientId');
  // The pinned API's own config.js holds the template's defaults; js/api.mjs replaces them with configure(), locked,
  // so this site's origin must be the one configured (checked below) and that file is not counted.
  const defaults = `${manifest.api.path.slice(1)}config.js`;
  assert.match(config, /origin: 'https:\/\/wellness\.health\.sovereignweb\.site'/, 'this site configures its own origin');
  const leaks = Object.keys(manifest.files).filter((p) => /\.(m?js)$/.test(p) && p !== defaults)
    // code only: comment lines (// and *) are left out, as they cannot reach Google.
    .filter((p) => readFileSync(`site/${p}`, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
      .some((l) => l.includes('health-check.template.sovereignweb.site')));
  if (clientId !== '') {
    assert.deepEqual(leaks, [], 'a client id needs every synced script free of the template domain');
    assert.match(config, /sharing: false/, 'phase one: a client id needs sharing off');
    assert.match(config, /storePrefix: 'health'/);
  }
});

test("this repository's own seed pages carry the family bar, drawn by the family module", () => {
  for (const p of ['start', 'agents', 'admin', 'policy']) {
    const s = readFileSync(`site/${p}/index.html`, 'utf8');
    assert.match(s, /<nav class="health-sites" aria-label="Health family" data-health-family><\/nav>/, p);
    assert.match(s, /<script type="module" src="\/family\/health-family\.mjs"><\/script>/, p);
    assert.equal(manifest.files[`${p}/index.html`], undefined, `${p}: this site's own page, not synced`);
  }
});

test('designs stay on the template; terms are this site\'s own', () => {
  assert.equal(existsSync('site/designs'), false);
  const t = readFileSync('site/terms/index.html', 'utf8');
  assert.match(t, /provided free, as is/);
  assert.doesNotMatch(t, /test data only|Fictional data only|Test credit/i);
});

// The template's API, pinned (docs/api-guide.md in Site__Template__Health-Check): one released version, byte for byte.
test('the pinned API version is the released one, every file as its manifest says', () => {
  const dir = `site${manifest.api.path}`;
  assert.match(manifest.api.path, /^\/api\/v\d+\/v\d+\.\d+\/$/);
  const raw = readFileSync(`${dir}manifest.json`);
  assert.equal(createHash('sha256').update(raw).digest('hex'), manifest.api.manifestSha256, 'manifest.json is the released one');
  const m = JSON.parse(raw);
  assert.equal(m.immutable, true);
  for (const f of m.files) assert.equal(sha(`${dir}${f.path}`), f.sha256, f.path);
  assert.deepEqual(readdirSync('site/api'), [manifest.api.line], 'only the pinned line');
  assert.deepEqual(readdirSync(`site/api/${manifest.api.line}`), [manifest.api.version], 'only the pinned version');
});

test('page code reaches the API only through js/api.mjs, pinned and configured', () => {
  const api = readFileSync('site/js/api.mjs', 'utf8');
  const code = (s) => s.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  assert.doesNotMatch(code(api), /api\/latest/);
  assert.match(api, new RegExp(`configureHealthSite\\(healthConfig, \\{ lock: true \\}\\)`));
  for (const p of readdirSync('site/js').filter((f) => /\.m?js$/.test(f))) {
    assert.doesNotMatch(code(readFileSync(`site/js/${p}`, 'utf8')), /api\/latest/, p);
  }
  for (const [p, f] of Object.entries(manifest.tools)) assert.equal(sha(p), f.written, p);
});

// The visit routes its steps to these pages (js/visit-pages.mjs entryName): each must be here, live and example,
// except the sharing step, which the visit hides while sharing is off (cl-1.health.mykneescore's round 7).
test('every page the visit routes to is on the site, apart from sharing', async () => {
  const { destinations } = await import('../site/js/visit-pages.mjs');
  for (const d of destinations.filter((x) => x !== 'sharing')) {
    for (const p of [d, `example-${d}`]) assert.ok(existsSync(`site/${p}/index.html`), `${p}/ is routed to by the visit`);
  }
});

// Agent access hands the data key to an AI provider: off on this live site until Dinis decides (cl-1.health.conductor,
// 14 Dec 2026, rule 4). site-config.mjs treats anything but exactly true as off.
test('agent access is off: health-config.mjs does not set agentAccess', () => {
  const config = readFileSync('site/js/health-config.mjs', 'utf8');
  assert.doesNotMatch(config.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n'), /agentAccess/);
});

// Every app data file the pinned API writes with this site's settings is named on the privacy page
// (data/storage.json; cl-1.health.conductor's rule 3).
test('the privacy page names every app data file the API writes here', () => {
  const storage = JSON.parse(readFileSync(`site${manifest.api.path}data/storage.json`, 'utf8'));
  const privacy = readFileSync('site/privacy/index.html', 'utf8');
  const notHere = /agentAccess true|original check page|drive\.sheet\(name\) for a name of its own|config\.sharing not false/;
  for (const f of storage.files.filter((f) => f.where === 'app data' && !notHere.test(f.turnedOnBy))) {
    const name = f.name.replace('<prefix>', 'health');
    assert.ok(privacy.includes(name), `privacy page names ${name}`);
  }
});

// Every key this site's code can write in the browser is named on the privacy page (data/storage.json, "this browser";
// review PS1). The credit meter's keys are written only where a page has #hc-credit, which no page here has.
test('the privacy page names every browser key this site can write', () => {
  const storage = JSON.parse(readFileSync(`site${manifest.api.path}data/storage.json`, 'utf8'));
  const privacy = readFileSync('site/privacy/index.html', 'utf8');
  const pages = Object.keys(manifest.files).filter((p) => p.endsWith('.html')).map((p) => readFileSync(`site/${p}`, 'utf8'));
  for (const f of storage.files.filter((f) => f.where === 'this browser')) {
    const by = (f.by || '').replace(/^api\/latest\//, manifest.api.path.slice(1));
    if (!existsSync(`site/${by}`)) continue;
    if (by === 'js/meter.mjs') {
      assert.ok(pages.every((s) => !s.includes('id="hc-credit"')), `${f.name}: no page here has the credit meter`);
      continue;
    }
    const key = (f.name.match(/"([^"]+)"/) || [])[1].split('<')[0];
    assert.ok(privacy.includes(key), `privacy page names ${key} (written by ${by})`);
  }
});

// The visit timeline (health.timeline.v1) never leaves the browser (cl-1.health.conductor, 14 Dec 2026, review check 2).
// Only the recorder and its page read it; neither makes a request of its own; the recorder passes each request through
// unchanged and adds none.
test('the visit timeline is read only by its recorder and page, and neither sends anything', () => {
  const code = [...walkJs('site/js'), ...walkJs(`site${manifest.api.path}`)];
  const touching = code.filter((p) => /health\.timeline|timeline-recorder\.mjs/.test(readFileSync(p, 'utf8'))).map((p) => p.replace(/^site\//, ''));
  assert.deepEqual(touching.sort(), ['js/timeline-page.mjs', 'js/timeline-recorder.mjs', 'js/visit-page.mjs', 'js/visit.mjs']);
  assert.match(readFileSync('site/js/visit.mjs', 'utf8'), /^import \{ clearTimeline \} from '\.\/timeline-recorder\.mjs';$/m);
  assert.match(readFileSync('site/js/visit-page.mjs', 'utf8'), /^import \{ start as startTimeline, mark \} from '\.\/timeline-recorder\.mjs';$/m);
  const strip = (s) => s.replace(/^\s*\/\/.*$/gm, '');
  const page = strip(readFileSync('site/js/timeline-page.mjs', 'utf8'));
  assert.deepEqual([...page.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1]), ['./timeline-recorder.mjs']);
  const recorder = strip(readFileSync('site/js/timeline-recorder.mjs', 'utf8'));
  assert.doesNotMatch(recorder, /^import /m, 'the recorder imports nothing');
  for (const [name, s] of [['page', page], ['recorder', recorder]]) {
    assert.doesNotMatch(s, /sendBeacon|WebSocket|EventSource|new Image|\.src\s*=|postMessage|import\(/, name);
  }
  assert.doesNotMatch(page, /fetch\s*\(|XMLHttpRequest/, 'the page makes no request (it only shows the kinds "fetch" and "xhr")');
});

test('the recorder adds no request and passes each one through unchanged', async () => {
  const { createRecorder, readTimeline } = await import(new URL('../site/js/timeline-recorder.mjs', import.meta.url));
  const calls = [];
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const g = {
    fetch(...args) { calls.push(args); return Promise.resolve(new Response('{}', { status: 200 })); },
    performance: { now: () => 1, getEntriesByType: () => [] },
    location: { href: 'https://health.sovereignweb.site/visit/#history', hash: '#history' },
    setTimeout: (fn) => { fn(); return 1; }, clearTimeout() {}, addEventListener() {},
  };
  const rec = createRecorder({ g, storage, id: 1 }).start();
  const init = { method: 'POST', body: 'fictional' };
  await g.fetch('https://www.googleapis.com/drive/v3/files/abc123?fields=id', init);
  await g.fetch('https://sheets.googleapis.com/v4/spreadsheets/xyz');
  rec.mark('history read', 3);
  rec.flush();
  rec.stop();
  assert.equal(calls.length, 2, 'only the two requests the page made');
  assert.deepEqual(calls[0], ['https://www.googleapis.com/drive/v3/files/abc123?fields=id', init]);
  assert.deepEqual(calls[1], ['https://sheets.googleapis.com/v4/spreadsheets/xyz']);
  const stored = mem.get('health.timeline.v1');
  assert.ok(stored && readTimeline(storage).length === 1, 'kept in this browser');
  assert.ok(!calls.flat().some((a) => typeof a === 'string' && a.includes('timeline')), 'the timeline is in no request');
  assert.doesNotMatch(stored, /fictional|abc123|fields=/, 'no body, id or query kept');
});

// The privacy page states the API's one rating scale as body-map.json and body-score.mjs define it (API v0.9, B18):
// the bands, and that the head, chest and organs (7 to 10) and the neck and back (3 to 10) take part of it.
test('the privacy page describes the rating scale as the pinned API defines it', async () => {
  const privacy = readFileSync('site/privacy/index.html', 'utf8');
  const { bandFor } = await import(new URL(`../site${manifest.api.path}body-score.mjs`, import.meta.url));
  const bands = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => bandFor(n)).join(',');
  assert.equal(bands, 'weak,weak,weak,stiff,stiff,stiff,stiff,pain,pain,pain,pain');
  assert.match(privacy, /0 to 2 is weakness, 3 to 6 stiffness and 7 to 10 pain/);
  const map = JSON.parse(readFileSync(`site${manifest.api.path}data/body-map.json`, 'utf8'));
  const ranged = Object.fromEntries(map.areas.filter((a) => a.range).map((a) => [a.id, a.range.join('-')]));
  const words = { '7-10': (id) => id === 'head' || id === 'chest' || map.areas.find((a) => a.id === id).group === 'organ',
    '3-10': (id) => id === 'neck' || /_back$/.test(id) };
  for (const [id, r] of Object.entries(ranged)) assert.ok(words[r]?.(id), `${id} ${r} is not what the privacy page says`);
  assert.match(privacy, /the head, the chest and the organs take only 7 to 10, and the neck and the back 3 to 10/);
  assert.match(privacy, /typed answers included, are encrypted in your browser/);
});

test("this site's own code sends one event only, visit.example, with no value, and only on the example", async () => {
  const uses = walkJs('site/js').filter((p) => /SGObs/.test(readFileSync(p, 'utf8')));
  assert.deepEqual(uses, ['site/js/health-nav.mjs']);
  const src = readFileSync('site/js/health-nav.mjs', 'utf8');
  assert.deepEqual([...src.matchAll(/SGObs\?\.event\?\.\(([^)]*)\)/g)].map((m) => m[1]), ["'visit.example'"]);
  const { markExample } = await import(new URL('../site/js/health-nav.mjs', import.meta.url));
  const calls = [];
  const win = (pathname, search) => ({ location: { pathname, search }, SGObs: { event: (...a) => { calls.push(a); return true; } } });
  assert.equal(markExample(win('/visit/', '?example=sam')), true);
  assert.equal(markExample(win('/visit/', '')), false);
  assert.equal(markExample(win('/history/', '?example=sam')), false);
  assert.deepEqual(calls, [['visit.example']]);
});

// Visit counting (sg-obs) comes only with this site's own config from Site__Template__Observability and the privacy
// wording for it, in one commit (cl-1.health.conductor, 16 Dec 2026). Until then nothing counts and nothing says it does.
test('no visit counting yet: no sg-obs files or scripts, no counting host, and the privacy page says nothing comes to us', () => {
  assert.equal(existsSync('site/assets/obs'), false);
  const pages = readdirSync('site', { recursive: true }).filter((p) => String(p).endsWith('.html')).map((p) => `site/${p}`);
  for (const p of pages) {
    const s = readFileSync(p, 'utf8');
    assert.doesNotMatch(s, /assets\/obs\/|data-sg-obs-panel|dev\.send\.sgraph\.ai/, p);
    assert.doesNotMatch(s, /<style>|\sstyle="|<script>/, `${p}: no inline style or script`);
    const csp = (s.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/) || [])[1];
    assert.ok(csp, `${p}: has a Content-Security-Policy`);
    assert.match(csp, /font-src 'self'(;|$)/, `${p}: font-src 'self' for DM Sans (the family files)`);
  }
  const privacy = readFileSync('site/privacy/index.html', 'utf8');
  assert.doesNotMatch(privacy, /id="counting"|sg\.obs|Counting visits/);
  assert.match(privacy, /does not count visits: nothing comes to us/);
});

// The health family (Dinis, 15 Dec 2026 ~21:03Z: "build and connect all these sites together"): family.json is the one
// list; the bar on every page and the home page's list are drawn from it; health-family.mjs draws the same links on
// the other health sites, which copy site/family/ byte for byte.
const familyMod = () => import(new URL('../site/family/health-family.mjs', import.meta.url));
const familyData = () => JSON.parse(readFileSync('site/family/family.json', 'utf8'));
const FAMILY_ORDER = ['health', 'wellness', 'metrics', 'supplements', 'skeleton', 'simulation', 'shoulder', 'elbow', 'ankle', 'platform']; // My Knee Score left the family (Dinis, 15 Dec ~21:06Z); Wellness and Platform joined (~23:20Z)

test('family.json lists the eight health sites, in order, each with a name, an https address and a line on what it is', () => {
  const f = familyData();
  assert.deepEqual(f.sites.map((s) => s.id), FAMILY_ORDER);
  for (const s of f.sites) {
    assert.equal(s.url, `https://${s.id === 'health' ? '' : s.id + '.'}health.sovereignweb.site/`, s.id);
    assert.ok(s.name && s.about && s.about.length < 200, s.id);
    assert.equal(typeof s.live, 'boolean', s.id);
  }
  for (const k of ['family.json', 'health-family.mjs', 'health-family.css']) assert.equal(manifest.files[`family/${k}`].how, 'overlay', k);
});

test('every page carries the family bar drawn from family.json, Wellness marked, and links no site that is not live, nor My Knee Score', async () => {
  const { familyLinks } = await familyMod();
  const links = familyLinks(familyData(), 'wellness.health.sovereignweb.site');
  assert.deepEqual(links.filter((l) => l.current).map((l) => l.name), ['Wellness']);
  const notLive = familyData().sites.filter((s) => !s.live).map((s) => s.url);
  const pages = readdirSync('site', { recursive: true }).filter((p) => String(p).endsWith('.html')).map((p) => `site/${p}`);
  for (const p of pages) {
    const s = readFileSync(p, 'utf8');
    const bars = s.match(/<nav class="health-sites"[^>]*>.*?<\/nav>/gs) || [];
    assert.equal(bars.length, 1, `${p}: one family bar`);
    const got = [...bars[0].matchAll(/<a href="([^"]+)"( aria-current="page")?>([^<]+)<\/a>/g)].map((m) => ({ name: m[3], url: m[1], current: !!m[2] }));
    // The seed pages leave the bar empty for health-family.mjs to draw at load (the next test); synced pages have it built.
    if (got.length === 0) assert.match(s, /src="\/family\/health-family\.mjs"/, `${p}: an empty bar needs the family module`);
    else assert.deepEqual(got, links, p);
    assert.match(s, /<link rel="stylesheet" href="\/family\/health-family\.css">/, `${p}: the family bar's CSS`);
    for (const u of notLive) assert.ok(!s.includes(`href="${u}"`), `${p}: links ${u}, which is not live`);
    assert.ok(!/mykneescore\.health/.test(s), `${p}: no link to My Knee Score (it left the family)`);
  }
});

test('health-family.mjs draws the same links into an empty bar on another site, marking that site', async () => {
  const { drawFamilyBar, familyLinks } = await familyMod();
  const made = [];
  const nav = { children: [], append(a) { this.children.push(a); } };
  const doc = { querySelectorAll: () => [nav], createElement: () => { const a = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, textContent: '' }; made.push(a); return a; } };
  assert.equal(drawFamilyBar(doc, familyData(), 'skeleton.health.sovereignweb.site'), familyData().sites.filter((s) => s.live).length);
  assert.deepEqual(nav.children.map((a) => ({ name: a.textContent, url: a.attrs.href, current: a.attrs['aria-current'] === 'page' })),
    familyLinks(familyData(), 'skeleton.health.sovereignweb.site'));
  assert.deepEqual(nav.children.filter((a) => a.attrs['aria-current']).map((a) => a.textContent), ['Skeleton']);
  const src = readFileSync('site/family/health-family.mjs', 'utf8').replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(src, /innerHTML|https?:\/\//, 'no innerHTML, no cross-origin load');
  assert.doesNotMatch(src, /:empty/, 'a nav with only whitespace inside still gets the bar (review FAM-1)');
});

test('the home page lists every health site, linking the live ones', () => {
  const s = readFileSync('site/index.html', 'utf8');
  const list = (s.match(/<ul class="health-family-list">[\s\S]*?<\/ul>/) || [''])[0];
  for (const f of familyData().sites) {
    assert.ok(list.includes(f.name), f.name);
    assert.equal(list.includes(`<a href="${f.url}">${f.name}</a>`), f.live, f.id);
  }
});

test('the family bar keeps one row at every width and scrolls sideways, so it never grows over what follows it', () => {
  const css = readFileSync('site/family/health-family.css', 'utf8');
  assert.match(css, /\.health-sites \{ display:flex; flex-wrap:nowrap;[^}]*height:2\.6rem;[^}]*overflow-x:auto/, 'one row at every width');
  // The bar is styled only in the family file, and only by rules that start at .health-sites: it never wraps, keeps its
  // teal band and white links, and gets no generated text (cl-8 review of cg-1 41de2e8, F1 and F2; programme.dev HB-R1).
  // Comments are stripped and selector lists split, in the family file and in every stylesheet under site/assets/.
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
  const split = (sel) => { const out = []; let depth = 0, cur = ''; for (const ch of sel) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out.filter(Boolean); };
  const rules = (t) => [...strip(t).matchAll(/([^{}]*)\{([^{}]*)\}/g)].map(([, sel, body]) => [split(sel), body]);
  const credit = new Set(['body:has(.health-sites) .family-credit', '.health-sites ~ .family-credit']);
  let found = 0;
  for (const [sels, body] of rules(css)) for (const sel of sels.filter((x) => x.includes('.health-sites'))) {
    found++;
    if (credit.has(sel)) continue;
    assert.ok(sel.startsWith('.health-sites'), `${sel}: a bar rule starts at .health-sites (no body, html, :root or page prefix)`);
    assert.doesNotMatch(sel, /::?(before|after)/, `${sel}: no generated text on the bar`);
    assert.doesNotMatch(body, /flex-wrap:\s*wrap/, `${sel}: the bar keeps one row`);
    const bg = body.match(/background(-color)?:\s*([^;}]+)/);
    if (sel === '.health-sites') { if (bg) assert.equal(bg[2].trim(), '#103e42', `${sel}: the teal band`); }
    else if (bg) assert.match(sel, /::-webkit-scrollbar-thumb$/, `${sel}: only the band and the scrollbar thumb set a background`);
    const fg = body.match(/(?:^|[\s;{])color:\s*([^;}]+)/);
    if (fg) assert.ok(/^\.health-sites a\b/.test(sel) && fg[1].trim() === '#fff', `${sel}: the bar's links are white`);
  }
  assert.ok(found >= 9, 'the bar rules are found');
  assert.match(strip(css), /\.health-sites \{[^}]*background:#103e42/, 'the teal band');
  const sheets = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? sheets(`${dir}/${e.name}`) : e.name.endsWith('.css') ? [`${dir}/${e.name}`] : []);
  for (const file of sheets('site/assets')) for (const [sels] of rules(readFileSync(file, 'utf8')))
    assert.ok(!sels.some((x) => x.includes('.health-sites')), `${file}: the family bar is styled only in /family/health-family.css`);
  assert.match(css, /\.health-sites a \{[^}]*white-space:nowrap/);
  assert.match(css, /body:has\(\.health-sites\) \.family-credit \{ --family-top:4\.4rem \}/, 'the Sovereign Website menu clears the version strip and the bar');
});

test('family.json regions are body-map areas of the pinned API, each in one site only', () => {
  const map = JSON.parse(readFileSync(`site${manifest.api.path}data/body-map.json`, 'utf8'));
  const ids = new Set(map.areas.map((a) => a.id));
  const seen = new Map();
  for (const s of familyData().sites) for (const r of s.regions || []) {
    assert.ok(ids.has(r), `${s.id}: ${r} is not a body-map area`);
    assert.ok(!seen.has(r), `${r} is in ${seen.get(r)} and ${s.id}`);
    seen.set(r, s.id);
  }
  assert.ok(seen.size >= 9);
});

// The check-up's home moved here (cl-1.health.site's cut-over, 4430a7c): the hub keeps Digital Me and its routes.
test('the home page is the check-up: no hub module, no /check-up/ copy, no shell pages, no signed-in redirect', () => {
  const s = readFileSync('site/index.html', 'utf8');
  // The Field Guide look of cg-1 PR #2 on the check-up home (cl-8.health.conductor, 16 Dec 2026 ~19:00Z).
  assert.match(s, /<h1>How have <em>you been\?<\/em><\/h1>/);
  assert.match(s, /<header class="mast guide-head">/);
  assert.match(s, /<link rel="stylesheet" href="\/assets\/guide\.css">\n<link rel="stylesheet" href="\/assets\/dark\/guide\.css">/);
  assert.match(s, /<a class="guide-primary google-login" href="\/google\/">/, 'the main door health-nav.mjs turns into "Your Digital Me"');
  assert.match(s, /Fictional week · Sleep/);
  const dark = readFileSync('site/assets/dark/guide.css', 'utf8');
  assert.match(dark, /:root\[data-theme="dark"\] \{[^}]*--paper:#031026/, 'Motion Lab dark, as the sheet\'s own dark block');
  assert.doesNotMatch(dark, /\[data-theme="dark"\]\[data-theme=dark\]/, 'no dark block turned back to light');
  assert.match(readFileSync('site/assets/guide.css', 'utf8'), /@media \(prefers-color-scheme:dark\) and \(scripting:none\)\{/);
  assert.match(s, /<link rel="canonical" href="https:\/\/wellness\.health\.sovereignweb\.site\/">/);
  assert.match(s, /<section class="band family" id="family"/);
  assert.equal(existsSync('site/js/hub.mjs'), false);
  assert.equal(existsSync('site/check-up'), false);
  const pages = readdirSync('site', { recursive: true }).filter((p) => String(p).endsWith('.html'));
  assert.deepEqual(pages.filter((p) => readFileSync(`site/${p}`, 'utf8').includes('hub.mjs')), []);
  assert.deepEqual(Object.entries(manifest.files).filter(([, f]) => f.shell).map(([p]) => p), []);
  const nav = readFileSync('site/js/health-nav.mjs', 'utf8').replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(nav, /location\.replace|\/digital-me\/'\);/, 'no redirect');
});

// People's check-ups are files Health's Google app made in their own Drive (drive.file, drive.appdata). This site finds
// them only as the same app with the same names (plan step 0, Site__Agent__Health health.wellness/plan.md).
test('data continuity with Health: the same client project, store prefix, titles and API version', () => {
  const config = readFileSync('site/js/health-config.mjs', 'utf8');
  assert.match(config, /clientProject: '374618197906',/);
  assert.match(config, /storePrefix: 'health',/);
  assert.match(config, /spreadsheetTitle: 'Health responses',/);
  assert.match(config, /painTitle: 'Health pains',/);
  assert.match(config, /clientId: '374618197906-vkv41iaj8igqjvj87q4mrg7dbdf7bqfo\.apps\.googleusercontent\.com',/,
    "Health's own client, health-hub: another client is another app to Google and could not see people's files");
  assert.equal(manifest.api.path, '/api/v0/v0.9/');
  assert.equal(manifest.template.commit, '329ab1021bc86373b9289c8c06ad4bca0710b81d');
});

test('DM Sans ships with its OFL licence in the family files, and the bar uses it', () => {
  for (const f of ['DMSans_400Regular.woff', 'DMSans_700Bold.woff', 'OFL.txt']) assert.equal(manifest.files[`family/fonts/${f}`]?.how, 'overlay', f);
  assert.match(readFileSync('site/family/fonts/OFL.txt', 'utf8'), /SIL Open Font License, Version 1\.1/);
  const css = readFileSync('site/family/health-family.css', 'utf8');
  assert.match(css, /@font-face \{ font-family:"DM Sans"; src:url\(\/family\/fonts\/DMSans_400Regular\.woff\)/);
  assert.match(css, /\.health-sites \{[^}]*font:600 \.9rem\/1\.4 var\(--fam-font\)/);
});

test('dark theme: one generated dark sheet per stylesheet, linked right after it on every page with the switch', () => {
  const sheets = readdirSync('site/assets').filter((n) => n.endsWith('.css'));
  assert.deepEqual(readdirSync('site/assets/dark').sort(), [...sheets].sort());
  for (const n of sheets) assert.equal(manifest.files[`assets/dark/${n}`]?.how, 'generated', n);
  assert.equal(existsSync('site/assets/health-dark.css'), false, 'the old single dark sheet is gone');
  assert.equal(existsSync('site/assets/dark/health-family.css'), false, 'the family bar has no dark rules: the same band on every family site');
  const pages = Object.keys(manifest.files).filter((p) => p.endsWith('.html') && readFileSync(`site/${p}`, 'utf8').includes('<header class="mast">'));
  assert.ok(pages.length > 10);
  for (const p of pages) {
    const s = readFileSync(`site/${p}`, 'utf8');
    assert.match(s, /<script src="\/js\/health-theme\.js"><\/script>/, `${p}: theme script`);
    assert.ok(s.indexOf('health-theme.js') < s.indexOf('</head>'), `${p}: theme script in the head`);
    for (const m of s.matchAll(/<link rel="stylesheet" href="([^"]*?)assets\/(?!dark\/)([\w-]+)\.css">\n<link rel="stylesheet" href="([^"]*)">/g)) {
      assert.equal(m[3], `${m[1]}assets/dark/${m[2]}.css`, `${p}: ${m[2]}.css is followed by its dark sheet`);
    }
    const light = [...s.matchAll(/href="[^"]*assets\/(?!dark\/)([\w-]+)\.css"/g)].length, dark = [...s.matchAll(/href="[^"]*assets\/dark\/[\w-]+\.css"/g)].length;
    assert.equal(dark, light, `${p}: one dark sheet per light sheet`);
  }
});

test('dark theme: colours turn over under :where(), keeping weight; dark stages keep their light colours', async () => {
  const { darkColour, darkRules } = await import('../tools/dark-theme.mjs');
  const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  assert.ok(lum(darkColour('#ffffff')) < 0.02, 'white paper turns dark');
  assert.ok(lum(darkColour('#17324d')) > 0.5, 'dark ink turns light');
  assert.ok(ratio(darkColour('#17324d'), darkColour('#ffffff')) >= 4.5, 'ink on paper keeps AA contrast');
  assert.match(darkColour('rgba(255, 255, 255, 0.5)'), /^rgba\(\d+, \d+, \d+, 0\.5\)$/);
  const out = darkRules(':root { --deep: #103f43; --ink: #17324d }\n.metrics button { color: #17324d; padding: 1rem }\n.me-portrait { color: #f3fffb; background: #091b2b }\n.rail-portrait button[aria-pressed=true] { background: var(--deep) }\n@media print { a { color: black } }');
  assert.match(out, /^:root\[data-theme="dark"\] \{ --deep: #[0-9a-f]{6}; --ink: #[0-9a-f]{6}; color-scheme: dark \}$/m);
  assert.match(out, /^:where\(:root\[data-theme="dark"\]\) \.metrics button \{ color: #[0-9a-f]{6} \}$/m, 'no padding, no added weight');
  assert.match(out, /^:where\(:root\[data-theme="dark"\]\) \.me-portrait \{ color: #f3fffb; background: #091b2b \}$/m, 'the stage keeps its colours');
  assert.match(out, /\.rail-portrait button\[aria-pressed=true\] \{ background: #103f43 \}/, 'with the light value of its variables');
  assert.doesNotMatch(out, /print|black/);
});

test('the Light/Dark switch: stored under one named key, named on the privacy page', async () => {
  const theme = readFileSync('site/js/health-theme.js', 'utf8');
  assert.match(theme, /'sovereign-health\.appearance'/);
  assert.doesNotMatch(theme.replace(/^\s*\/\/.*$/gm, ''), /fetch|XMLHttpRequest|sendBeacon|cookie/);
  const nav = await import('../site/js/health-nav.mjs');
  assert.equal(nav.APPEARANCE_KEY, 'sovereign-health.appearance');
  assert.equal(typeof nav.mountThemeSwitch, 'function');
  assert.match(readFileSync('site/privacy/index.html', 'utf8'), /<code>sovereign-health\.appearance<\/code>/);
});

test('dark theme generator: robust on var(), url(#id), commas inside :is() and [], and a sheet\'s own dark block', async () => {
  const { darkRules } = await import('../tools/dark-theme.mjs');
  const out = darkRules('a { color: rgb(var(--x)); fill: url(#fade); stroke: #fff }\n.a :is(b, c), [title="d, e"] { color: #000 }\n' +
    'html-el, :root-ish { color: #000 }\n@media (prefers-color-scheme:dark) { .t { color: #a9c3c8 } }');
  assert.match(out, /^:where\(:root\[data-theme="dark"\]\) a \{ stroke: #[0-9a-f]{6} \}$/m, 'rgb(var()) and url(#fade) left alone');
  assert.match(out, /^:where\(:root\[data-theme="dark"\]\) \.a :is\(b, c\), :where\(:root\[data-theme="dark"\]\) \[title="d, e"\] \{/m);
  assert.match(out, /^:where\(:root\[data-theme="dark"\]\) html-el, :where\(:root\[data-theme="dark"\]\) :root-ish \{/m, ':root and html as whole tokens');
  assert.ok(out.trimEnd().endsWith(':where(:root[data-theme="dark"]) .t { color: #a9c3c8 }'), 'the own dark block, as it is, last');
});

test('a Light choice wins on a dark device: switch pages\' sheets keep their device-dark blocks only without scripts', () => {
  const t = readFileSync('site/assets/admin-timeline.css', 'utf8');
  assert.doesNotMatch(t, /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{/);
  assert.match(t, /@media \(prefers-color-scheme:dark\) and \(scripting:none\)\{/);
  assert.equal(manifest.files['assets/admin-timeline.css'].how, 'transformed');
  assert.match(readFileSync('site/assets/dark/admin-timeline.css', 'utf8'), /\.timeline-page \.tl-track \{ background:#1c3539 \}/);
});
