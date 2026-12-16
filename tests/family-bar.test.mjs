// The family bar is styled only by /family/health-family.css: no stylesheet of this site's own touches .health-sites,
// so the bar keeps its teal band, its links and its text (no generated "Sovereign" or other content). Adapted from
// Site__Health b52b7df (HB-R1, after the cl-8 review of cg-1 41de2e8, F1 and F2); here after cg-1 PR #2 (W2-1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
const sheets = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? sheets(`${dir}/${e.name}`) : e.name.endsWith('.css') ? [`${dir}/${e.name}`] : []);

test('no stylesheet under site/assets/ styles the family bar', () => {
  const files = sheets(`${root}site/assets`);
  assert.ok(files.length >= 1);
  for (const f of files) assert.ok(!strip(readFileSync(f, 'utf8')).includes('.health-sites'), `${f}: the bar is styled only in /family/health-family.css`);
});

test('the site\'s own stylesheets follow the family theme attribute (data-theme), not another one', () => {
  for (const f of sheets(`${root}site/assets`)) assert.ok(!/data-appearance/.test(readFileSync(f, 'utf8')), f);
});

test('no site focus rule reaches the family bar', () => {
  // cl-8.programme.dev FR-1 (as Elbow's ED-R1, ed787ad): a bare ":focus-visible" under body also outlined the bar's
  // links in rust, about 1.6:1 on the teal. Focus rules of this site's own sheets must name their part of the page.
  // This site's own sheets: overlay/files/assets/ (built to site/assets/), or site/assets/ while there is no overlay.
  // The template's synced sheets are the template keeper's; the family's own bar focus rule outranks their bare ones.
  const own = existsSync(`${root}overlay/files/assets`) ? readdirSync(`${root}overlay/files/assets`).filter((n) => n.endsWith('.css')).map((n) => `${root}site/assets/${n}`) : sheets(`${root}site/assets`);
  assert.ok(own.length >= 1);
  for (const f of own) {
    for (const rule of strip(readFileSync(f, 'utf8')).split('}')) {
      const sel = rule.split('{')[0];
      if (!sel.includes(':focus-visible')) continue;
      for (const s of sel.split(/,(?![^(]*\))/)) {
        if (!s.includes(':focus-visible')) continue;
        assert.ok(!/^\s*(body|html|:root)?(:has\([^)]*\))?\s*:focus-visible/.test(s), `${f}: ${s.trim()}`);
      }
    }
  }
});

test('the family file gives the bar\'s links their own focus ring (white on the teal)', () => {
  // WD-R4: besides banning bar rules elsewhere, check the family file keeps the bar's own focus ring (Site__Health 7c73a03).
  const css = strip(readFileSync(`${root}site/family/health-family.css`, 'utf8'));
  assert.match(css, /\.health-sites a:focus-visible \{[^}]*outline:2px solid #fff/);
});
