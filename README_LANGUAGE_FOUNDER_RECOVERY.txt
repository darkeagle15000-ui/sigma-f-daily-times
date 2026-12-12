SIGMA F DAILY TIMES — LANGUAGE & FOUNDER RECOVERY

This archive is based on the previously supplied SHOP_REWARDS_LIVE_STREAK build. It retains the existing 33-item catalog, four public bundles, Founder Vault cosmetics, virtual Founder Infinite Coins behavior, and streak features.

Fixes in this archive:
- Repaired the localization script: a large set of Rewards / Shop translations had been placed inside the dynamic-pattern array instead of the translation dictionary. This stopped the localization script at runtime. The translations are now in the correct dictionary.
- Added bilingual Founder Vault descriptions and Founder access status text.
- Preserved the original Founder UID check; Founder-only items remain hidden from other accounts.
- Shared Founder profiles retain the Founder rank.
- Applied Space Grotesk to Rewards / Shop / Streak headings and DM Sans to body copy.
- Updated cache-busting query strings.

IMPORTANT FOUNDER ACCESS NOTE
The Founder Vault is conditional on Firebase Authentication returning the original founder Google account UID already used by this project. The package does not erase or replace Founder items. If the Founder Vault is not visible after deploy, sign out and sign back in with the original Google account. A different Google account or a signed-out browser will not receive Founder access.

DEPLOY
1. Extract this ZIP.
2. Upload all extracted files to Cloudflare Pages, replacing the previous deployment files.
3. Wait for the deployment to finish.
4. Open the site in a fresh tab or refresh it; the updated cache-busting version will request the repaired scripts.
5. Set Settings > Interface and news language > English.
6. Open Sigma Rewards. Confirm the Founder Vault panel appears when signed into the original founder account.

TESTS
JavaScript syntax checks, archive integrity, file-presence checks, translation-map placement checks, and Founder UID / Founder Vault source checks were run. A full live-browser / Firebase authentication test was not available in this environment.
