# overlay: what Site__Health__Wellness changes over the health-check template

The check-up moved here from Site__Health (Dinis, 15 Dec 2026 ~23:20Z: "the wellness is the one that has all those questions"), at Site__Health 4430a7c, cl-1.health.site's cut-over commit. This repository took Site__Health's way of building it, unchanged where it could: `bash tools/sync-template.sh <commit>` copies the template's site/ at that commit (329ab10, API v0.9), then makes exactly the changes below, and nothing else. site/template.json records the commit and every file's hashes. Never edit a copied file: change this folder or tools/sync-template.mjs. Kept by cl-1.health.wellness@dinis.

## What differs from Site__Health's overlay (4430a7c)
- The address is https://wellness.health.sovereignweb.site and the site name Wellness (titles, og:site_name, og:image:alt, the source code link).
- The same Google app as Health, so people's existing check-ups are found: Health's client health-hub (Dinis added this origin, ~23:30Z 15 Dec 2026), the same client project, storePrefix "health", titles "Health responses" and "Health pains", API v0.9. tests/template-sync.test.mjs fails if any of them changes.
- The home page is the check-up's (pages/check-up.html, with the family list); the hub's home, hub.mjs and its styles stay on Site__Health. digital-me/ stays here only until hub stage B, when the hub's Digital Me reads this site's data.
- No visit counting yet: no assets/obs/, so the sync adds no counting scripts and no counting host (OBS_ON), the footer and the privacy page say nothing comes to us. Counting comes with this site's own sg-obs config and its privacy wording, in one commit.
- No sponsor line in the footer credit until a sponsor is given for this site.
- The privacy page says that this site and Health share one sign-in and the same files, and that removing the app's access at Google removes both.
- assets/wellness.css (Site__Health__Skeleton's cg-1.health.skeleton, PR #1 here) is staged in files/ but no page loads it yet.

Below, Site__Health's description of the changes, which still apply here except where the list above says otherwise.

## Left out (tools/sync-template.mjs, EXCLUDE)
- This repository's own: CNAME, keys/, llms.txt, data/agents.json, and the seeded admin/index.html, agents/, policy/, start/.
- admin/agents/ (the template's own development activity).
- Tight go-to-market site (Dinis ~19:11Z): articles/, presentations/ (doctor and sharing material), demo/, check/, admin/digital-me/, admin/questions/, admin/decisions/, customise/ (the template's page for businesses) and their scripts and styles. (terms/ is not left out: overlay/pages/terms.html replaces the template's test-data terms.)
- Phase one, no sharing: sharing/ and example-sharing/ (template 8fd6e02 on).
- Scripts and styles shipped but never loaded here. (The visit's pages and their example twins stay: js/visit-pages.mjs routes the visit's steps to them.)
- Phase one, no sharing with a doctor: doctor/, js/doctor-page.mjs, assets/doctor.css. The visit page's simulated sharing step is inside the template's visit.mjs; turning it off needs a template option (asked).

## Single-file overrides (tools/sync-overrides.txt)
- A reviewed, attested one-file fix from a later template commit, with no dependency on a newer API version, can be taken alone: path and full commit, one per line; the sync checks the commit comes after the synced one and records it in site/template.json under "overrides". The next full sync empties the list.

## The template's API (docs/api-guide.md in the template)
- Only the pinned, released version folder is copied (tools/sync-template.mjs, API: v0.9 today), byte for byte; the sync refuses it unless its manifest.json has the pinned sha256 and every file matches the manifest. api/latest/, other versions and the version in progress are left out.
- js/api.mjs, the one file through which the template's pages reach the API, is rewritten to import the pinned folder and to call configure(healthConfig, { lock: true }) before any page code runs.
- The template's tools/stamp-assets.mjs comes with the sync, so the build leaves the frozen folder and its G17 copy byte for byte.

## Rewritten in every copied page (transform)
- The template's own SovereignWeb bar (nav.family-bar, with its stylesheet and script tag) is removed: the health family bar is the one bar at the top (family.md). Its signed-in behaviour comes back through files/js/health-nav.mjs, loaded on every page with the masthead: signed in, the masthead links Digital Me, History, My data and Privacy, and the home page's main door reads "Your Digital Me"; since the hub (15 Dec 2026) a signed-in visitor stays on the home page, with no redirect, and the logo no longer leads to Digital Me. That is a site choice by cl-1.health.conductor (~23:03Z, under Dinis's ~22:59Z delegation to settle design choices; its decisions.md, https://github.com/SovereignWebsite/Site__Agent__Conductor/blob/dev/site/factory/dinis-cruz/cl-1/health/decisions.md), not Dinis's own words, and it departs from the template's 14 Dec rule (signed-in visitors go to Digital Me). It reuses the template's signedInHere() from js/family-bar.mjs.
- The visit pages' data switch says "Example" instead of "Synthetic data".
- The template's address becomes https://health.sovereignweb.site (canonical, og:url, og:image, twitter:image).
- og:site_name "Health"; titles ending ": Health check template" end ": Health".
- Pages with the template's masthead also get: the health family bar (drawn from files/family/family.json; family/README.md) above it (the other health sites), assets/health-site.css, partials/footer-credit.html in the footer (OmKneeHealth as sponsor, "Technology by RiskMandate", information not medical advice), partials/foot-about.html for the footer's About column, partials/notice-line.html for the template's test-data notice (also its footnote form on the visit, Google and changes pages); the masthead's menu (nav.local-links, aria-label "Health check", plus For clinics), built by tools/sync-template.mjs from this site's entry in files/family/family.json (menu), the same menu the seed pages show (tools/local-menu.json, tools/build_local.py); its styles are in assets/health-site.css, as on Site__Health 924e835. Links to pages left out are removed from lists and footers; any left elsewhere stop the sync.
- The visit page's rehearsal banner names only Drive (phase one has no sharing; config.sharing is false).
- The design pages (designs/lab/, designs/feedback/) have no masthead and are copied as they are: the multiple-design experiment stays the template's.

## Replaced (files/ and pages/)
- files/js/health-config.mjs: this site's settings (origin, client id, titles, store prefix "health", product name, sharing off, label rule lifted, stay signed in). agentAccess is never set here (off until Dinis decides; a test refuses it). js/api.mjs passes them to the pinned API's configure(), locked.
- files/js/site-settings.mjs: replaces the template's (agent access and its demo on) with no settings at all, `export const siteSettings = Object.freeze({})` (the named export is required). With health-config.mjs locked first, api.mjs adds nothing anyway. tests/family-profile.test.mjs is the template's family-profile test, copied by the sync and adapted to this site (pinned API, this site's own locked configuration): no sharing, doctor link or agent access in live, rehearsal and example.
- files/assets/health-site.css: the top bar and credit.
- pages.json and pages/: the main content, title and description of the home page (capture first), how-it-works (check in, compare, keep it in your Drive) and the privacy page, inside the template's own page shells; the visit and Google pages' titles and descriptions only (no main section).

## Visit counting (sg-obs)
- files/assets/obs/sg-obs.js: sg-obs v1.4.0 from SovereignWebsite/Site__Template__Observability 6c57829, byte for byte (sha256 b7c3053e...295b, a test holds it), with visitor true and visitor_days 30 (Dinis, 15 Dec 2026 ~22:09Z): a random visitor id in localStorage sg.obs.vid with the day it was made, replaced after 30 days, deleted under DNT/GPC and by Pause. files/assets/obs/config.js: that repository's sites/health.sovereignweb.site/site.json with enabled true, its about key dropped and the privacy links pointed at /privacy/.
- The sync puts both scripts (config first, deferred) in every page's head and adds https://dev.send.sgraph.ai to connect-src; the seed pages (start, agents, admin, policy) carry them by hand. partials/footer-credit.html holds the "What this page sent" panel. js/health-nav.mjs marks the example with the event visit.example, the only event this site sends.
- The privacy page's "Counting visits" section says what a note holds; the tests check every note field against the published list. Dinis, 15 Dec 2026 ~17:12Z (relayed by cl-1.health.conductor, Site__Agent__Conductor 5e8b193).

## The hub (home page) and /check-up/
- pages/home.html: the hub (Dinis, 15 Dec 2026 ~22:52Z): "How are you feeling today?", Digital Me (the template's twin, drawn neutral by files/js/hub.mjs on a canvas), Check in (/google/), and two lists the sync writes from files/family/family.json: the routes (`<!-- hub-routes -->`, each site's `regions` and `part`; anything else goes to a check-up) and the family (`<!-- health-family-list -->`). hub.mjs reads the routes from the list items (`data-regions`), so the figure and the list agree; it fetches nothing and stores nothing.
- pages/check-up.html: the former home content, at /check-up/. pages.json gives it `"shell": "index.html"`: the sync copies the home page's shell there (canonical, og:url and relative links fixed) and puts this main in it.
- Not yet: the Light/Dark switch from ChatGPT's #7. The template's pages are light only, and a copied page cannot be changed here, so a dark theme across the site is a template option first; DM Sans waits on Dinis (font-src for every site).

## Family files and staged design assets (cl-8.health.wellness, 16 Dec 2026)
- files/family/ is byte for byte the hub's family files at Site__Health 7c73a03 (health-family.css sha256 74939987..., with the bar's white focus ring); tests/family.test.mjs pins them.
- files/assets/guide.css, brand.svg, pulse.svg and brand.LICENCES.json came with cg-1 PR #2 (landed on the seed home page, 58e0b15). The check-up home (pages/check-up.html) does not use them yet: they are staged for cg-1's next PR, which brings the Field Guide look onto the check-up home (docs/to-cg-1.md). The sync writes guide.css's dark sheet (assets/dark/guide.css) like every other sheet.
