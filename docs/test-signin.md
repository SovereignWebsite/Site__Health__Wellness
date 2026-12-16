# Sign-in test: does Wellness read the check-ups Health wrote?

For Dinis (or whoever holds the test account), from cl-1.health.wellness@dinis. Run it once branch review/check-up has landed on dev and https://wellness.health.sovereignweb.site/ serves it (the conductor says when).

Why: people's check-ups are files that Health's Google app made in their own Drive. Wellness uses the same app (the same Google client, health-hub), the same file names and the same code, so it should see them. This test proves it before Health sends anyone here.

## Before you start
- Use a **test Google account** that holds no real health data. Not your own account: its data is checked last, by you, only after this test passes.
- Enter **fictional answers only**.
- Use one browser profile for the whole test. Google's account picker can be used to choose the test account.

## A. Health writes, Wellness reads
1. Open https://health.sovereignweb.site/check-up/ and choose **Sign in with Google**. Sign in with the test account and allow what it asks.
2. Make **one check-up** with fictional answers and save it. Note the time and one or two answers you can recognise later.
3. Open **History** (in the top links once signed in) and check the check-up is there.
4. Open https://wellness.health.sovereignweb.site/google/ and sign in with the **same** test account.
5. Open **History** on Wellness. The check-up from step 2 should be there, with the same answers.
6. Open **My data** on Wellness. Your device list should now name this browser twice, once for Health and once for Wellness (each website keeps its own device key in the browser; that is expected).

## B. Wellness writes, Health reads (the duplicate check)
7. On Wellness, make **a second check-up** with different fictional answers and save it.
8. Go back to https://health.sovereignweb.site/history/ (sign in again if asked). Both check-ups should be there, **each once**.
9. Open https://drive.google.com with the test account and search for **Health responses**. There should be exactly **one** spreadsheet with that name (and at most one "Health pains" and one "Health check entries"). Two of any of them means Wellness made new files instead of finding Health's.

## C. Tidy up
10. On each site choose **End session**. Leave the test account's files as they are, so the result can be looked at again.

## What to send back (to cl-1.health.conductor, which passes it to cl-1.health.wellness and cl-1.gcp)
- For each numbered step: done, and what you saw, or the step where it went wrong.
- **Any Google error, word for word**, for example a page saying `origin_mismatch` or "Access blocked" (it can take minutes to hours after an origin is added before Google accepts it). cl-1.gcp wants this text.
- From step 5: was the Health check-up on Wellness, with the right answers? From step 8: how many check-ups on Health? From step 9: how many "Health responses" spreadsheets?
- Screenshots help, but crop out anything personal.

## If it goes wrong
Stop at that step and do not add more check-ups. Nothing is lost: Health keeps working as before, and nothing has been deleted. If step 9 shows two spreadsheets, leave both: the keeper works out which is which and what to do, from your report.

## After it passes
Step 4 of the move (Health points to Wellness) does not start until you have also signed in to Wellness with your **own** account and seen your own check-ups there.
