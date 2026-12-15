# Wellness after the check-up move

This proposal stages one stylesheet. Nothing is wired into the seed. The local witness uses the keeper's Site__Health branch cl-1-health-site/hub-a3b at 528cee6 and its existing data-theme switch. Use the template's visit, history and check-up screens, including its generated dark CSS. Load /assets/wellness.css last via the overlay only on those screens once the Wellness keeper has moved the application. The file already contains its dark palette.

Keep API v0.9, form behaviour, branding, translations, question IDs, Drive, session state and family navigation under their existing owners. The Portuguese draft remains separate. There are no new questions or sample records in this patch.

Check both themes and phone widths on the rehearsal and example history. Verify the active step and keyboard focus, long question labels and large text before enabling. Re-run the sync, tests and accessibility checks after the real cut-over.
