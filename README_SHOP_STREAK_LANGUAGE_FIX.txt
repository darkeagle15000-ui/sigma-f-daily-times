SIGMA F DAILY TIMES — REWARDS, SHOP LANGUAGE & STREAK FLAME FIX
Build date: 2026-12-09

Changes in this package
1. The Sigma Rewards, Rewards Shop, Day Streak, and Sigma Coins pages now have English as their default page copy. The Indonesian option remains available through Settings.
2. Dynamic text is localized too: mission cards, achievements, item descriptions, purchase/equip buttons, inventory status, streak status, leaderboard states, and balance status.
3. Rewards localization refreshes when Settings are applied, including settings restored after Google sign-in/cloud sync.
4. The streak is now a persistent visual indicator rather than a notification. A flame appears on Home and the Streak page, flickers/glows while the current streak is active, and becomes muted when the streak is inactive. Its state is based on the existing streak counter.
5. The Home streak counter and dedicated Streak page use correct singular/plural day labels in English.
6. Space Grotesk is applied to Rewards, Shop, and Streak page headings. DM Sans remains the main body font.

Deploy
- Extract the ZIP.
- Upload the complete contents to the same Cloudflare Pages project, replacing the previous website files.
- Keep worker.js and its GNews secret configured in Cloudflare Workers; this package does not change API secrets or Worker settings.
- Once the new deployment is live, open Settings and choose English again, then reload the site. The files include new cache-busting version tags.

Important
- The flame is lit when the current streak is greater than zero. Completing a qualifying daily reading or crossword activity updates it. Merely opening or refreshing the page does not increase the streak.
- If the streak is zero, the flame is shown as waiting/unlit until a qualifying activity is completed.
- Sigma Coins remain virtual and do not represent money.

Validation performed
- `node --check` passed for script.js, rewards.js, and locale-fix.js.
- Static HTML copy in Rewards, Streak, Coins, and Shop was inspected.
- Shop and founder cosmetic item-description translation keys were checked.
- ZIP integrity was checked.
- Live browser rendering and Firebase cloud behavior were not fully verified here.
