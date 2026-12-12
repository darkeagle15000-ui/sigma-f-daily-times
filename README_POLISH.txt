SIGMA F DAILY TIMES — LANGUAGE & FONT FIX (2026-12-09)
======================================================

Changes in this build:
1. locale-fix.js (NEW): translates additional static and dynamically generated text on Rewards, Day Streak, Sigma Coins, Rewards Shop, public profiles, login, and audio controls. It reacts to language changes and catches content re-rendered by the Rewards script.
2. index.html: loads locale-fix.js after script.js and rewards.js; Google Fonts now loads DM Sans and Space Grotesk.
3. style.css and polish.css: restore DM Sans for body text and Space Grotesk for headings, including page headings.
4. rewards.js: uses English weekday names and month formatting when English is selected.

The existing news, bookmark, crossword, account, rewards, shop, founder, and Worker logic is otherwise retained. News headlines and summaries supplied by GNews remain provider content and may follow the source article language; the interface translation does not rewrite publisher content.

Deployment: upload/extract the full ZIP contents to the Cloudflare Pages project root, replacing the matching old files. Keep locale-fix.js in the same root folder as index.html, script.js, and rewards.js. The new version query string on the script avoids a stale cached locale file.

Language use: changing the language applies immediately to the interface. Press SAVE SETTINGS on the Settings page to keep the selection on this device.
