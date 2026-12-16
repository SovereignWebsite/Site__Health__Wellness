// This site's settings for the template's API (overlay; kept by cl-1.health.wellness@dinis in Site__Health__Wellness
// overlay/files/, from Site__Health 4430a7c, where cl-1.health.site kept it). js/api.mjs passes them, once and locked, to
// configure() from the pinned API version's site-config.mjs, which checks every key and refuses an unknown one. No
// secrets belong here: an OAuth client ID is public by design.
// The check-up moved here from Site__Health (Dinis, 15 Dec 2026 ~23:20Z). People's check-ups are in their own Drive,
// made by Health's Google app with the drive.file and drive.appdata scopes, so this site must be the same app with the
// same names, or it cannot see them: the same client project, storePrefix "health", spreadsheetTitle "Health responses"
// and painTitle "Health pains", and the same API version (v0.9). Change none of them without a migration plan.
// clientId: Health's own Web client, health-hub, in the sovereign-web-platform project (created by Dinis 13 Dec 2026;
// Site__Agent__GCP clients.json), with the same scopes; Dinis added https://wellness.health.sovereignweb.site to its
// authorised JavaScript origins (~23:30Z, 15 Dec 2026, confirmed by cl-1.gcp). A different client would be a different
// app to Google and could not see people's files. A fictional test account proves this site reads what Health wrote
// before Health points anyone here (plan steps 3 and 4).
// sharing false: phase one has no sharing with a doctor or anyone (Dinis, 13 Dec 2026 ~18:46Z).
// responseLabel and labelRule null: the synthetic-only rule is lifted for the live sites, where people keep their own
// data in their own Drive (Dinis, 13 Dec 2026 ~18:46Z). visitLabel stays generic: the label column is clear text.
// staySignedIn: Dinis, 14 Dec 2026 ~00:35Z, "yes, keep sign-in across reloads on all sites".
export const healthConfig = Object.freeze({
  mode: 'demo',
  origin: 'https://wellness.health.sovereignweb.site',
  clientId: '374618197906-vkv41iaj8igqjvj87q4mrg7dbdf7bqfo.apps.googleusercontent.com',
  clientProject: '374618197906',
  spreadsheetTitle: 'Health responses',
  painTitle: 'Health pains',
  storePrefix: 'health',
  productName: 'Health check',
  sharing: false,
  responseLabel: null,
  visitLabel: 'Check-up',
  labelRule: null,
  staySignedIn: true,
});
