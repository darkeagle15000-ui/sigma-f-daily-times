SIGMA F DAILY TIMES — GOOGLE ACCOUNT SYNC BUILD
================================================

WHAT THIS BUILD DOES
- Keeps SIGMA F DAILY TIMES branding and the worldwide English news feed.
- Uses the original Sigma logo artwork as a genuinely circular badge (transparent outside the circle) for the brand mark, browser favicons, and PWA icons.
- Keeps Firebase Google sign-in using your Firebase project.
- Adds private per-Google-account cloud sync for saved articles/bookmarks and reading settings (language, theme, accent, text size, layout preferences).
- Keeps local browser storage as an offline fallback. When a user signs in, local bookmarks are merged with that user's cloud bookmarks.
- Updates page title and structured site metadata to identify SIGMA F DAILY TIMES.

IMPORTANT: GOOGLE LOGIN AND CLOUD SYNC ARE TWO DIFFERENT THINGS
Google sign-in is already configured in script.js. To sync bookmarks/settings between devices, you MUST create a Cloud Firestore database in the same Firebase project and add the security rules below.

FIRESTORE SETUP
1. Open https://console.firebase.google.com/project/sigmafdailytimes/firestore
2. Click Create database.
3. Choose Production mode (recommended), select a nearby region, and finish setup.
4. Open the Rules tab and publish these rules:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}

These rules ensure each signed-in Google user can only read/write their own document at users/{their-uid}. Do NOT use allow read, write: if true.

DEPLOY TO CLOUDFLARE PAGES
1. Extract this ZIP.
2. Upload the contents as a new Production deployment to your existing Cloudflare Pages project.
3. Keep the existing Cloudflare Worker deployed separately; this ZIP does not deploy worker.js automatically.
4. Open the deployed site, hard refresh, and sign in with Google.
5. Add a bookmark or change a setting. Wait for the sync toast/status, then sign in with the same Google account on another browser/device. The data should appear there after Firestore is enabled.

GOOGLE SEARCH DISPLAY NAME
The page title, description, Open Graph name, and WebSite structured data now identify SIGMA F DAILY TIMES. Google Search controls its own displayed title/site name and may continue showing an old Cloudflare-derived label until it recrawls the site. In Google Search Console, inspect https://sigmafdailytimes.pages.dev/ and request indexing after deployment. This cannot force an immediate change.

NOTES
- Firebase web apiKey is a public client configuration value; access is protected by Firebase Authentication and Firestore Security Rules, not by hiding the key.
- Never put GNews API secrets in public website files. Keep GNEWS_API_KEY as a Cloudflare Worker secret.
- Firebase Web Push needs a VAPID public key in push.js, and the Worker needs FIREBASE_SERVICE_ACCOUNT_JSON as a Worker Secret. Never put service-account JSON in public files.
- Live sign-in, Firestore permissions, and cross-device syncing must be tested after you create the Firestore database and publish the rules. This package has been syntax/structure checked, but it cannot complete Firebase Console setup on your behalf.


TTS & DAILY QUIZ UPDATE
- News cards now have a Listen to Article button using the browser/device speech voice.
- Crossword clues are silent; there are no buttons that read quiz questions aloud.
- Daily Crossword uses 17 English and 12 Indonesian curated 5x5 crossword boards. The selected board rotates by Jakarta calendar date, stays the same for that date, and refreshes at midnight while the crossword page is open. The deck repeats after 17 days in English or 12 days in Indonesian.
- Speech quality depends on the Indonesian/English voice installed on the visitor device/browser.

SIGMA REWARDS BETA
==================
This archive includes Sigma Rewards, a 33-entry virtual cosmetic shop, premium
bundles, a private Founder Vault, a founder-only achievement, and the initial
Firebase Web Push integration. Read README_REWARDS_BETA_ID.txt for push setup,
Firestore Rules, Cloudflare Worker secrets, deployment steps, and limitations.
The Community timeline/feed is not included in this build.


BUILD NOTE (2026-12-08): Push notifications are intentionally not included in this build. They are deferred until the user is ready to configure them on a laptop. Existing news Worker remains the original GNews-only Worker.


Loader repair: the splash screen now has an independent fail-safe and will dismiss after DOM readiness or at most 9 seconds. Service worker cache was versioned to v2 and app assets now prefer fresh network files.


2026-12-12 STARTUP / LOCALIZATION RUNTIME REPAIR
- Fixed locale-fix.js to ignore HTML comment and non-element nodes before using Element.closest().
- Wrapped localization refresh so an unsupported node cannot abort app initialization.
- Removed the document-wide MutationObserver; Rewards rendering and settings changes call localization explicitly.
- Updated script/style query strings and Service Worker cache to v6.


2026-12-12 STARTUP RUNTIME REPAIR (FOLLOW-UP)
- Fixed a confirmed TypeError in locale-fix.js: HTML comment nodes were passed to Element.closest(), stopping app initialization inside applySettings().
- Localization now skips comments and other unsupported node types and cannot abort the news app if a localization-only issue occurs.
- Removed the document-wide MutationObserver and replaced it with scoped refresh calls after news, bookmark, Rewards, Shop, Streak, and Coins rendering.
- Previous stable-startup build used Service Worker cache v7; the current daily-crossword update bumps this to v8.
- Verified with a browser DOM test using a mocked Worker response: news cards populated, Rewards/Shop rendered, navigation worked, and the language control switched between English and Indonesian. Live Firebase/Worker tests require the deployed Pages origin.


2026-12-12 STABLE STARTUP FIX
The 12 December build fixes a confirmed locale-fix.js runtime exception: HTML
comment nodes were passed to Element.closest() during initial settings application.
That exception could interrupt initialization before news loading and UI event
binding. The localization script now skips unsupported nodes, handles its own
errors safely, and does not use a document-wide MutationObserver. Dynamic content
is translated explicitly after rendering. See START_HERE.txt for the deployment
steps and validation scope.


2026-12-12 DAILY CROSSWORD ROTATION UPDATE (PWA v8)
- Fixed the original crossword behavior: the old daily word-picker function was never used by the active crossword renderer, which instead rendered a hard-coded four-word board every day.
- Added 17 distinct English and 12 distinct Indonesian 5x5 crossword boards.
- Selects a board by the Asia/Jakarta calendar date, so the same board stays consistent for the day and changes on the next Jakarta day.
- Added a lightweight one-minute date check only while the crossword page is visible, so an already-open page rotates after midnight.
- Re-rendering now removes the previous hidden scoring inputs first, preventing duplicate answer entries after a date or language change.
- Service Worker cache and the script asset query string bumped to v8.
- Daily board layout and crossings checked for all 29 boards; Node syntax and ZIP integrity checks passed.
