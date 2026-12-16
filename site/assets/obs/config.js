// sg-obs config for wellness.health.sovereignweb.site, from SovereignWebsite/Site__Template__Observability
// sites/wellness.health.sovereignweb.site/site.json at df8d134 (cl-1.observability@dinis, 16 Dec 2026), with enabled true
// and its about key dropped, as Site__Health made its own. The lane tokens and the key are public on purpose: a token can
// only append to its lane, the key can only encrypt. Loaded before assets/obs/sg-obs.js (v1.4.0, byte for byte).
// visitor true and visitor_days 30: a random visitor id that links this browser's visits (pseudonymous, not anonymous),
// replaced after 30 days, deleted under DNT/GPC and by Pause. Dinis said yes to sg-obs for this site, with the same
// settings as health.sovereignweb.site (16 Dec 2026, in cl-1.observability's session).
window.SG_OBS_CONFIG = {
 "enabled": true,
 "site": "wellness.health.sovereignweb.site",
 "hosts": [
  "wellness.health.sovereignweb.site"
 ],
 "endpoint": "https://dev.send.sgraph.ai",
 "vault_id": "mhtfzv6w",
 "lanes": [
  "8e7558178172c701d61a882af64bbb3f3273003a26abce7ba19900a2b07d3b4a",
  "10516152df7c9f3d3813928a8264da5ada0488787adb21f0dada7b5f40b88c32",
  "44d52aee92fa5f3cb9e5401d519d49a168cc58706beb4b9d36b8b7fa560e74f9",
  "624077f7fe96eb70ac0b916269328bbf919606422c95b23ae03adaec43a24bd1",
  "77f623d61d1373bd5fde357f81dcaa1eaed33fd424e22479ce50ad5a6c2abcbe",
  "6264796b4eda1dd7fc5560f1afb2b466325cf1e449c88fe2d5f6c0abcb953da5",
  "200aec9d8e1db73c16cb35ba8e86bac5a67f05f16dede25ce4a62ae13a4648fd",
  "9c37dfb2d44fbd7b86c5c13a072fdbf384f31e5d08765695044c62a5d995a0c0"
 ],
 "recipient": {
  "fingerprint": "sha256:224a30dce69b1531",
  "encrypt": "-----BEGIN PUBLIC KEY-----\nMIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEAtTmRjr/4h5BOYaxzssJw\nESW1/Jhd6cFRBuukOQHkr+0689rU/GQ4IMaY2f2B+C7J8bGruEvIfDrKTZTdL8gE\nXW076+hCcWhs3UJgdZEXCXIWEVNoaOVP9Valec5VlNDZmtT6R3++Ftv8t2N32knw\nRzNM3MlE19plgQJdLS6aeR16M5fLWXVqrbM89UJNs/4v/TfAPowlcxI0zfBURgn4\nmrXWYpejgVodEkbp1yBORl4XbKURDZkpw6RTmVsUyuNlvNEzSkyksJXiObgD9RrW\npjWTm+ESeQfrBe6XpHQBCvTYf0NnAX/DhvC2e2C5uVCglPlT1CbKXCpDJCPTldYy\n8glwiWR92V3j5Arc4pOZcIXUTpBwHtBPSkzt1sJLBAI1QSn0ssoMJ/5Gy9vutvmc\n81zGAK0N1YZxhExPK+Qv0Qs3+WmnbAOeA8xnu7BQcr2J/mSLWvnmKWxdS3CdpFa4\nAK2DsaMO460BMBUWiHPD5Q0jwTOY20gINF3K7QOqpghlxdecdvDkjTbo2O7JdGpz\nDWYfYGeV6Eqm9FXfmDkjUCFhqmkBZylEu5ki/WnKWlRG+jvcu/Che07wn9rFasbH\nrvus/4OXYUig5vB6zD+A9oHMRivIAb5uT90CmJKr8CGONC2whDl/Rcnz97L986Nl\n6qCIPaUO8fh5e9kbWgtFTGMCAwEAAQ==\n-----END PUBLIC KEY-----\n"
 },
 "cap": 4,
 "pause_key": "sg.obs.off",
 "about_url": "/privacy/#counting",
 "privacy_url": "/privacy/",
 "event_cap": 20,
 "country": true,
 "visitor": true,
 "visitor_days": 30
};
