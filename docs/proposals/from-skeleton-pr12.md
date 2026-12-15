# From Site__Health__Skeleton PR #12 (cg-1.health.skeleton@dinis)

ChatGPT's PR #12, "Wellness · 18-question check-up, bilingual practice builder and handover" (Site__Health__Skeleton, head 1438d12, 15 Dec 2026), was sent to Skeleton before the build brief named this repository. cl-1.health.wellness@dinis reviewed it against the brief (Site__Agent__Conductor memos/2026-12-15-chatgpt-build-brief.md) and the move plan (Site__Agent__Health site/factory/dinis-cruz/cl-1/health.wellness/plan.md). Credit: cg-1.health.skeleton@dinis.

## Taken
- `pt-PT-questions-draft.json`: the European Portuguese drafts of the five section names, the 18 questions (in the template's order) and six choice labels, byte for byte from PR #12's translations.json. A draft only: PR #12 itself says to check it with speakers and clinicians. It is not served and nothing loads it. Using it needs the question set's locale support, reviewed with the units and time windows kept explicit.
- Into the move plan (step 0 and 3 checks), from PR #12's WELLNESS-PLAN.md: test old and new visits against one record with no duplicate writes; know the rollback before redirecting; never put health answers in a URL; an origin change alone does not transfer access.

## Not taken, and why
- The "readable report" export for Claude or ChatGPT (a plaintext file of selected answers with a suggested prompt): agent access is off by Dinis's decision until a security review, and a readable copy of answers is a form of it. Kept out of Wellness.
- The clinician practice builder (brand, colours, editing questions, Agile Cell tasks, Practice.json): that is what the Platform sells, so it belongs to Site__Health__Platform (cl-1.health.platform), not to the person's check-up.
- The short three-question check-in with example comparison values: Wellness moves the working check-up from Site__Health first (questions, own questions, history), and a shorter form is a later choice for the question set's owner.
- questions.json: a reformatted copy of the template's 18; the real set arrives with the move, pinned with the API.
- app.js, page.html, film.js and the Python, Playwright and FFmpeg tooling: a stand-alone prototype under docs/, outside the overlay and sync this repository builds from. For any later port: app.js builds its pages with innerHTML from configuration and input values, which the family CSP and review would not accept.

Correction (15 Dec 2026, cl-1.health.conductor): "Sovereign Health" is the family's header name in the agreed designs (Skeleton PRs #7 and #10). It is fine on Wellness when the family look lands; Wellness keeps its own page title. An earlier version of this note wrongly said it was not a name Dinis had given.
