SIGMA F DAILY TIMES — FOUNDER / LANGUAGE / FONT FIX
Build: 2026-12-09

Changes in this build
1. English is now saved immediately when the language selector changes. The language preference is also queued for Google-account cloud sync when signed in, so the old Indonesian preference is less likely to overwrite it after a reload or sign-in.
2. Rewards localization is refreshed after Rewards renders, including the public profile panel and dynamically generated stats.
3. The profile stat labels use the selected interface language (for example, "day streak" and "badges" in English).
4. The Founder account is shown as "Founder" rather than the regular level title "Newcomer". When the Founder title cosmetic is equipped, the card displays "Architect of Sigma · Founder".
5. Section titles and profile headings explicitly use the restored Space Grotesk display font. Body copy remains DM Sans.
6. Asset query strings have been updated to reduce stale CSS/JS cache on mobile browsers.

Deployment
Upload the complete contents of this ZIP to the same Cloudflare Pages project and replace the previous site files. Keep worker.js and API secrets in their existing Cloudflare Worker configuration; this ZIP does not change the Worker endpoint or API secret.

After deployment
Open Settings and select English once if the old saved preference still shows Indonesian. The language is now saved immediately when the selector changes. Reload the site afterward.

Validation
- JavaScript syntax checked with Node.js for script.js, rewards.js, and locale-fix.js.
- ZIP archive integrity checked after packaging.
- CSS and HTML cache-busting references checked.
- Live browser rendering, Google Fonts availability, and Firebase cloud-sync behavior were not end-to-end tested in this environment.
